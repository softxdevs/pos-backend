/**
 * Custom ESLint Rule: enforce-route-order
 *
 * Ensures:
 * 1. Routes are grouped by HTTP method (GET, POST, PATCH, DELETE, etc.)
 * 2. Within each method group, static routes come BEFORE dynamic ones (/:param)
 *
 * Why?
 * - Express matches routes top-to-bottom
 * - Grouping by method improves readability and maintainability
 * - Static routes before dynamic prevents incorrect matching
 *
 * ✅ Correct:
 * router.get('/users', handler);
 * router.get('/:id', handler);
 * router.post('/users', handler);
 * router.post('/:id', handler);
 *
 * ❌ Incorrect:
 * router.get('/:id', handler);        // Dynamic before static
 * router.get('/users', handler);
 * router.post('/users', handler);
 * router.get('/settings', handler);   // GET after POST
 *
 * → Desol Int. internal rule
 */

module.exports = {
  meta: {
    type: 'problem',
    docs: {
      description:
        'Ensure routes are grouped by HTTP method and static routes come before dynamic ones → Desol Int. internal rule',
      recommended: false,
    },
    fixable: 'code',
    schema: [],
    messages: {
      dynamicBeforeStatic:
        'Dynamic route "{{method}} {{route}}" should be placed after static route "{{method}} {{staticRoute}}" (line {{staticLine}}). Static routes must come first within each method group. → Desol Int. internal rule',
      methodOutOfOrder:
        '{{method}} route "{{route}}" appears after {{lastMethod}} routes. Group all {{method}} routes together before {{lastMethod}} routes. Expected method order: {{expectedOrder}}. → Desol Int. internal rule',
    },
  },

  create(context) {
    const routerIdentifiers = new Set();
    const routeStacksByRouter = new Map();

    // Define standard HTTP method order
    const METHOD_ORDER = ['get', 'post', 'put', 'patch', 'delete', 'all'];

    const METHOD_ORDER_MAP = new Map(
      METHOD_ORDER.map((method, index) => [method, index])
    );

    function isExpressRouterDeclaration({node}) {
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
      if (!node.callee || !node.callee.object || !node.callee.property)
        return false;

      const routerName = node.callee.object.name;
      const method = node.callee.property.name;

      return (
        routerIdentifiers.has(routerName) &&
        METHOD_ORDER_MAP.has(method) &&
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
        const method = node.callee.property.name;
        const routePath = node.arguments[0].value;
        if (typeof routePath !== 'string') return;

        const stack = routeStacksByRouter.get(routerName);
        stack.push({
          node,
          method,
          methodOrder: METHOD_ORDER_MAP.get(method),
          route: routePath,
          isDynamic: isDynamicRoute({routePath}),
          line: node.loc.start.line,
        });
      },

      'Program:exit'() {
        for (const [, routeStack] of routeStacksByRouter) {
          if (routeStack.length === 0) continue;

          // Check 1: Validate HTTP method grouping
          let lastMethodOrder = -1;
          const seenMethods = new Set();

          for (let i = 0; i < routeStack.length; i++) {
            const current = routeStack[i];
            const currentMethodOrder = current.methodOrder;

            // If we've seen this method before and there was a different method after it
            if (
              seenMethods.has(current.method) &&
              currentMethodOrder < lastMethodOrder
            ) {
              // Find the last occurrence of the same method before this one
              let lastSameMethodIndex = -1;
              for (let j = i - 1; j >= 0; j--) {
                if (routeStack[j].method === current.method) {
                  lastSameMethodIndex = j;
                  break;
                }
              }

              if (lastSameMethodIndex !== -1) {
                // Find what method came after the last same method
                let methodBetween = null;
                for (let j = lastSameMethodIndex + 1; j < i; j++) {
                  if (routeStack[j].method !== current.method) {
                    methodBetween = routeStack[j].method.toUpperCase();
                    break;
                  }
                }

                context.report({
                  node: current.node,
                  messageId: 'methodOutOfOrder',
                  data: {
                    method: current.method.toUpperCase(),
                    route: current.route,
                    lastMethod: methodBetween || 'other',
                    expectedOrder: METHOD_ORDER.map((m) =>
                      m.toUpperCase()
                    ).join(' → '),
                  },
                });
              }
            }

            seenMethods.add(current.method);
            lastMethodOrder = Math.max(lastMethodOrder, currentMethodOrder);
          }

          // Check 2: Within each method group, validate static before dynamic
          const methodGroups = new Map();

          routeStack.forEach((route) => {
            if (!methodGroups.has(route.method)) {
              methodGroups.set(route.method, []);
            }
            methodGroups.get(route.method).push(route);
          });

          for (const [method, routes] of methodGroups) {
            for (let i = 0; i < routes.length; i++) {
              const current = routes[i];

              if (!current.isDynamic) continue;

              // Find the last static route after this dynamic one in the same method group
              let lastStaticAfter = null;
              for (let j = i + 1; j < routes.length; j++) {
                if (!routes[j].isDynamic) {
                  lastStaticAfter = routes[j];
                }
              }

              if (lastStaticAfter) {
                context.report({
                  node: current.node,
                  messageId: 'dynamicBeforeStatic',
                  data: {
                    method: method.toUpperCase(),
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
        }
      },
    };
  },
};
