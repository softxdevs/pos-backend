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
    // Track routes in order of appearance
    const routeStack = [];

    function isExpressRoute({node}) {
      return (
        node.callee &&
        node.callee.object &&
        node.callee.object.name === 'router' &&
        node.arguments &&
        node.arguments[0] &&
        node.arguments[0].type === 'Literal'
      );
    }

    function isDynamicRoute({routePath}) {
      return typeof routePath === 'string' && routePath.includes('/:');
    }

    return {
      CallExpression(node) {
        if (!isExpressRoute({node})) return;

        const routePath = node.arguments[0].value;
        if (typeof routePath !== 'string') return;

        routeStack.push({
          node,
          route: routePath,
          isDynamic: isDynamicRoute({routePath}),
          line: node.loc.start.line,
        });
      },

      'Program:exit'() {
        // For each dynamic route, find ALL static routes that come after it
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

          // If we found static routes after this dynamic one, report the error
          // pointing to the last static route (the correct position)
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

                // Remove the current route from its position
                const removeRange = [
                  current.node.parent.range[0],
                  current.node.parent.range[1] + 1, // Include the semicolon/newline
                ];

                // Find position after the last static route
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
      },
    };
  },
};
