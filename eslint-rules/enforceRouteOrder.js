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
    schema: [],
    messages: {
      dynamicBeforeStatic:
        'Dynamic route "{{route}}" is declared before static route "{{nextRoute}}". Static routes must come first. → Desol Int. internal rule',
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

    return {
      CallExpression(node) {
        if (!isExpressRoute({node})) return;

        const routePath = node.arguments[0].value;
        if (typeof routePath !== 'string') return;

        // Save the route
        routeStack.push({node, route: routePath});
      },

      'Program:exit'() {
        // Compare each route against those following it
        for (let i = 0; i < routeStack.length - 1; i++) {
          const current = routeStack[i];
          const next = routeStack[i + 1];

          const isCurrentDynamic = current.route.includes('/:');
          const isNextStatic = !next.route.includes('/:');

          if (isCurrentDynamic && isNextStatic) {
            context.report({
              node: current.node,
              messageId: 'dynamicBeforeStatic',
              data: {
                route: current.route,
                nextRoute: next.route,
              },
            });
          }
        }
      },
    };
  },
};
