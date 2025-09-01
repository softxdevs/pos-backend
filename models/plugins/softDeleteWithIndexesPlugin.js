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

  const {preHooks = defaultPreHooks, uniqueFields} = options;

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

  //Create unique index only if uniqueFields provided
  if (uniqueFields?.length > 0) {
    const indexesObj = {};

    uniqueFields.forEach((field) => {
      indexesObj[field] = 1;
    });

    schema.index(indexesObj, {
      unique: true,
      partialFilterExpression: {deletedAt: {$eq: null}},
      name: `${uniqueFields.join('_')}_unique_with_softdelete`,
    });
  }
};

module.exports = softDeleteWithIndexesPlugin;
