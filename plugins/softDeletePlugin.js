const softDeletePlugin = (schema) => {
  // Apply `deletedAt` filter to standard query operations
  schema.pre(
    [
      'find',
      'findOne',
      'findOneAndUpdate',
      'update',
      'updateOne',
      'updateMany',
      'findOneAndDelete',
    ],
    function (next) {
      const includeDeleted = Boolean(this.options?.includeDeleted);

      if (this.getQuery && !this.getQuery().deletedAt && !includeDeleted) {
        this.where({deletedAt: {$eq: null}});
      }
      next();
    }
  );

  // Apply `deletedAt` filter to aggregation operations
  schema.pre('aggregate', function (next) {
    const pipeline = this.pipeline();
    const includeDeleted = Boolean(this.options?.includeDeleted);

    // Add `deletedAt` filter if not already present in the aggregation
    if (!includeDeleted && !pipeline.some((stage) => stage.$match?.deletedAt)) {
      this.pipeline().unshift({$match: {deletedAt: {$eq: null}}});
    }

    next();
  });

  // Apply `deletedAt` filter for count and similar operations
  schema.pre('count', function (next) {
    const includeDeleted = Boolean(this.options?.includeDeleted);

    if (this.getQuery && !this.getQuery().deletedAt && !includeDeleted) {
      this.where({deletedAt: {$eq: null}});
    }
    next();
  });

  schema.pre('countDocuments', function (next) {
    const includeDeleted = Boolean(this.options?.includeDeleted);

    if (this.getQuery && !this.getQuery().deletedAt && !includeDeleted) {
      this.where({deletedAt: {$eq: null}});
    }
    next();
  });
};

module.exports = softDeletePlugin;
