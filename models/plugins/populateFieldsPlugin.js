const populateFieldsPlugin = (schema, options = {}) => {
  const {fields = [], preHook = /^find/} = options;

  schema.pre(preHook, function (next) {
    if (fields.length > 0) {
      fields.forEach((field) => this.populate(field));
    }
    next();
  });

  schema.pre('aggregate', function (next) {
    if (fields.length > 0) {
      fields.forEach((field) => {
        const path = schema.path(field);
        if (path?.options?.ref) {
          const from = path.options.ref.toLowerCase();

          this.pipeline().unshift({
            $lookup: {
              from,
              localField: field,
              foreignField: '_id',
              as: field,
            },
          });
        }
      });
    }
    next();
  });
};

module.exports = populateFieldsPlugin;
