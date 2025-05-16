const {passwordsUtils} = require('../../utils');

module.exports = function hashPasswordPlugin(schema) {
  schema.pre('save', async function (next) {
    if (!this.isModified('password') || !this.password) return next();

    try {
      this.password = await passwordsUtils.saltHashPassword({
        password: this.password,
      });
      next();
    } catch (err) {
      next(err);
    }
  });
};
