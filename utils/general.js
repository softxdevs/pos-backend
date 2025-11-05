const crypto = require('crypto');

const config = require('config');
const mongoose = require('mongoose');

const {errorsConstants} = require('../constants');
const {DEFAULT_LANGUAGE} = require('../constants/usersConstants');
const AppError = require('../factories/errors/app');

module.exports.isEnvProd =
  config.get('env') === config.get('envVariables.prod');

module.exports.isEnvDev = config.get('env') === config.get('envVariables.dev');

module.exports.corsOrigins = this.isEnvProd
  ? config.get('allowedOrigins').split(',')
  : true;

module.exports.createOptions = ({
  extraQueries = null,
  originalOptions = {},
}) => {
  return {
    ...originalOptions,
    extraQueries,
  };
};

const isValidObjectId = ({id}) => {
  return typeof id === 'string' && mongoose.Types.ObjectId.isValid(id);
};

module.exports.convertMongoIdsInQuery = ({query = {}}) => {
  const newQuery = {};

  for (const key in query) {
    const value = query[key];

    if (Array.isArray(value?.$in)) {
      newQuery[key] = {
        $in: value.$in.map((v) =>
          isValidObjectId({id: v})
            ? mongoose.Types.ObjectId.createFromHexString(v)
            : v
        ),
      };
    } else if (isValidObjectId({id: value})) {
      newQuery[key] = mongoose.Types.ObjectId.createFromHexString(value);
    } else {
      newQuery[key] = value;
    }
  }

  return newQuery;
};

module.exports.checkErrorType = ({error}) => {
  const isAppError = error instanceof AppError;
  const isError = error instanceof Error;

  return {isAppError, isError};
};

module.exports.generateUrl = ({
  path = '',
  locale = DEFAULT_LANGUAGE,
  params = '',
}) => {
  const domain = config.get('frontendURL');
  const segments = [domain, locale, path, params].filter(Boolean);
  const url = segments.join('/');

  return url;
};

module.exports.getLocaleFromCookie = ({req}) => {
  return (
    req?.jwtToken?.user?.language ||
    req?.cookies?.[config.get('locale')] ||
    DEFAULT_LANGUAGE
  );
};

module.exports.isDocumentDuplicationError = ({error}) => {
  return error?.code === errorsConstants.MONGODB_DUPLICATION_ERROR_CODE;
};

module.exports.sleep = async ({time}) => {
  // eslint-disable-next-line local-rules/enforce-single-object-param
  return new Promise((resolve) => setTimeout(resolve, time));
};

exports.generateRandomString = ({length = 8} = {}) => {
  const chars =
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';

  return Array.from(crypto.randomBytes(length))
    .map((byte) => chars[byte % chars.length])
    .join('');
};

/**
 * Extracts specific property values from an object of objects.
 *
 * @param {Object} params
 * @param {Object} params.obj - The source object.
 * @param {string} [params.key='value'] - The key to extract from each inner object.
 *
 * @returns {any[]} An array of extracted values.
 *
 * @example
 * const USER_ROLES = {
 *   admin: { value: 'admin', access: { dashboard: true } },
 *   user: { value: 'user', access: { dashboard: false } },
 * };
 *
 * getValuesFromObj({ obj: USER_ROLES });
 * // => ['admin', 'user']
 *
 * getValuesFromObj({ obj: USER_ROLES, key: 'access' });
 * // => [{ dashboard: true }, { dashboard: false }]
 */
module.exports.getValuesFromObj = ({obj = {}, key = 'value'}) => {
  return Object.values(obj).map((item) => item?.[key]);
};

module.exports.convertSecondsToMinutes = ({seconds}) => {
  return Math.floor(seconds / 60);
};

/**
 * Extracts specific property values from an object of objects.
 *
 * @param {Object} params
 * @param {Object} params.obj - The source object.
 * @param {string} [params.key='value'] - The key to extract from each inner object.
 *
 * @returns {any[]} An array of extracted values.
 *
 * @example
 * const USER_ROLES = {
 *   admin: { value: 'admin', access: { dashboard: true } },
 *   user: { value: 'user', access: { dashboard: false } },
 * };
 *
 * getValuesFromObj({ obj: USER_ROLES });
 * // => ['admin', 'user']
 *
 * getValuesFromObj({ obj: USER_ROLES, key: 'access' });
 * // => [{ dashboard: true }, { dashboard: false }]
 */
module.exports.getValuesFromObj = ({obj = {}, key = 'value'}) => {
  return Object.values(obj).map((item) => item?.[key]);
};
