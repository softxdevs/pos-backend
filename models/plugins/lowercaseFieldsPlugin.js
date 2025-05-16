module.exports = function lowercaseFieldsPlugin(schema, options = {}) {
  const fields = options.fields || [];

  schema.pre('save', function (next) {
    fields.forEach((field) => {
      if (this.isModified(field) && this[field]) {
        this[field] = this[field].toLowerCase();
      }
    });
    next();
  });
};
