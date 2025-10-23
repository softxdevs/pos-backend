/**
 * Custom ESLint Rule: enforce-route-order
 *
 * Ensures static Express routes are defined BEFORE dynamic ones (/:param).
 *
 * Why?
 * Express matches routes top-to-bottom — if a dynamic route is defined
 * before a static one, e.g. `/:id` before `/language`, requests like `/language`
 * may be handled incorrectly.
 *
 * ✅ Example:
 * router.get('/language', handler);
 * router.get('/:id', handler);
 *
 * ❌ Incorrect:
 * router.get('/:id', handler);
 * router.get('/language', handler);
 *
 * → Desol Int. internal rule
 */

module.exports = {
  meta: {
    type: 'problem',
    docs: {
      description:
        'Ensure static Express routes are defined before dynamic ones (/:param) → Desol Int. internal rule',
      recommended: false,
    },

    fixable: 'code',
    schema: [],
    messages: {
      dynamicBeforeStatic:
        'Dynamic route "{{route}}" should be placed after static route "{{staticRoute}}" (line {{staticLine}}). Static routes must come first. → Desol Int. internal rule',
    },
  },

  create(context) {
    const routerIdentifiers = new Set();
    const routeStacksByRouter = new Map();

    function isExpressRouterDeclaration({node}) {
      // Matches: const router = express.Router()
      // or: const userRouter = express.Router()
      return (
        node.type === 'VariableDeclarator' &&
        node.init &&
        node.init.type === 'CallExpression' &&
        node.init.callee &&
        node.init.callee.object &&
        node.init.callee.object.name === 'express' &&
        node.init.callee.property &&
        node.init.callee.property.name === 'Router'
      );
    }

    function isExpressRoute({node}) {
      if (!node.callee || !node.callee.object) return false;

      const routerName = node.callee.object.name;

      return (
        routerIdentifiers.has(routerName) &&
        node.arguments &&
        node.arguments[0] &&
        node.arguments[0].type === 'Literal'
      );
    }

    function isDynamicRoute({routePath}) {
      return typeof routePath === 'string' && routePath.includes('/:');
    }

    return {
      VariableDeclarator(node) {
        if (isExpressRouterDeclaration({node}) && node.id && node.id.name) {
          const routerName = node.id.name;
          routerIdentifiers.add(routerName);
          routeStacksByRouter.set(routerName, []);
        }
      },

      CallExpression(node) {
        if (!isExpressRoute({node})) return;

        const routerName = node.callee.object.name;
        const routePath = node.arguments[0].value;
        if (typeof routePath !== 'string') return;

        const stack = routeStacksByRouter.get(routerName);
        stack.push({
          node,
          route: routePath,
          isDynamic: isDynamicRoute({routePath}),
          line: node.loc.start.line,
        });
      },

      'Program:exit'() {
        // Check each router's routes independently
        for (const [, routeStack] of routeStacksByRouter) {
          for (let i = 0; i < routeStack.length; i++) {
            const current = routeStack[i];

            if (!current.isDynamic) continue;

            // Find the last static route that comes after this dynamic route
            let lastStaticAfter = null;
            for (let j = i + 1; j < routeStack.length; j++) {
              if (!routeStack[j].isDynamic) {
                lastStaticAfter = routeStack[j];
              }
            }

            if (lastStaticAfter) {
              context.report({
                node: current.node,
                messageId: 'dynamicBeforeStatic',
                data: {
                  route: current.route,
                  staticRoute: lastStaticAfter.route,
                  staticLine: lastStaticAfter.line,
                },
                fix(fixer) {
                  const sourceCode = context.getSourceCode();
                  const currentText = sourceCode.getText(current.node.parent);

                  const removeRange = [
                    current.node.parent.range[0],
                    current.node.parent.range[1] + 1,
                  ];

                  const insertAfter = lastStaticAfter.node.parent;

                  return [
                    fixer.removeRange(removeRange),
                    fixer.insertTextAfterRange(
                      insertAfter.range,
                      '\n' + currentText
                    ),
                  ];
                },
              });
            }
          }
        }
      },
    };
  },
};
