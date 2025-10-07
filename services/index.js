/**
 * Automatically loads and wraps all service modules in the `services` directory.
 *
 * - Reads all `.js` files (excluding index.js) in `services`.
 * - Imports each module and uses its class/function name (or file name) as the key.
 * - Wraps each service with `withServiceWrapper` for consistent behavior (e.g., error handling, logging).
 * - Exports an object containing all wrapped services for easy use.
 *
 * Example:
 * const { UserService } = require('./services');
 * UserService.someMethod(...);
 */

module.exports = require('../utils/wrappers/services/servicesWrapperApplier');
