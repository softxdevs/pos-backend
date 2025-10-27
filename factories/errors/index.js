const AppError = require('./app');
const AuthErrorsFactories = require('./auth');
const GeneralErrorsFactories = require('./general');

const UsersErrorsFactories = require('../errors/users');

module.exports = {
  AppError,
  GeneralErrorsFactories,
  UsersErrorsFactories,
  AuthErrorsFactories,
};
