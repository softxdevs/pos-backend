const logger = require('../../middleware/loggerMiddleware');

const softDeleteWithIndexesPlugin = (schema, options = {}) => {
  const defaultPreHooks = [
    'find',
    'findOne',
    'findById',
    'findOneAndUpdate',
    'findByIdAndUpdate',
    'updateOne',
    'updateMany',
    'findOneAndDelete',
    'findByIdAndDelete',
    'findOneAndReplace',
    'deleteOne',
    'deleteMany',
    'countDocuments',
    'replaceOne',
  ];

  const {preHooks = defaultPreHooks, unique = []} = options;

  // Apply `deletedAt` filter to standard query operations
  schema.pre(preHooks, function (next) {
    const includeDeleted = Boolean(this.options?.includeDeleted);

    if (!includeDeleted) this.where({deletedAt: {$eq: null}});
    next();
  });

  // Apply `deletedAt` filter to aggregation operations
  schema.pre('aggregate', function (next) {
    const includeDeleted = Boolean(this.options?.includeDeleted);

    // Add `deletedAt` filter if not already present in the aggregation
    if (!includeDeleted)
      this.pipeline().unshift({$match: {deletedAt: {$eq: null}}});

    next();
  });

  if (Array.isArray(unique) && unique.length > 0) {
    unique.forEach((config, index) => {
      const {fields = [], scopedTo = []} = config;

      // Validate
      if (!Array.isArray(fields) || fields.length === 0) {
        logger.warn(
          `[SoftDeletePlugin] Skipped invalid unique config at index ${index}: missing 'fields' array`
        );

        return;
      }

      // Merge and deduplicate
      const allFields = Array.from(new Set([...fields, ...scopedTo]));

      const indexObj = allFields.reduce((acc, field) => {
        acc[field] = 1;

        return acc;
      }, {});

      const indexName = `${allFields.join('_')}_unique_index`;

      // Create unique index with soft-delete filter
      schema.index(indexObj, {
        unique: true,
        name: indexName,
        partialFilterExpression: {deletedAt: {$eq: null}},
      });
    });
  }
};

module.exports = softDeleteWithIndexesPlugin;
