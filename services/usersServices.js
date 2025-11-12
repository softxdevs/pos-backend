const {secretKeyLength} = require('../constants/generalConstant');
const {MongosFactory} = require('../factories');
const OrganizationsModel = require('../models/OrganizationsModel');
const UsersModel = require('../models/UsersModel');
const {passwordsUtils, generateRandomString} = require('../utils');
const {asyncTryCatch} = require('../utils/tryCatchUtils');

module.exports = class UsersServices {
  static async getUserByEmail({email, optionsInclude, extra}) {
    const options = {
      fieldsInclusion: {include: optionsInclude},
    };
    const query = {email: email.toLowerCase()};

    const {
      success,
      doc: user,
      error,
    } = await MongosFactory.findOne({
      model: UsersModel,
      query,
      options,
    })({extra});

    return {success, user, error};
  }

  static async getUserById({_id, options, extra}) {
    const query = {_id};

    const {
      success,
      doc: user,
      error,
    } = await MongosFactory.findOne({
      model: UsersModel,
      query,
      options,
    })({extra});

    return {success, user, error};
  }

  static async createUser({data, session, optionsInclude, extra}) {
    const options = {
      fieldsInclusion: {include: optionsInclude},
    };

    const {doc, error, success} = await MongosFactory.create({
      model: UsersModel,
      data,
      session,
      options,
    })({extra});

    return {success, user: doc, error};
  }

  static async createUserOrganization({organizationData, session, extra}) {
    const {doc, error, success} = await MongosFactory.create({
      model: OrganizationsModel,
      data: organizationData,
      session,
    })({extra});

    return {success, organization: doc, error};
  }

  static async verifyUserPassword({inputPassword, dbPassword, extra}) {
    const {success, response, error} = await asyncTryCatch({
      fn: async () => await passwordsUtils.verify({inputPassword, dbPassword}),
    });

    return {success, isPasswordVerified: response, error};
  }

  static async resetPassword({resetArgs: {_id, newPassword}, extra}) {
    const query = {_id};

    const update = {
      $set: {
        password: newPassword,
        'secretKeys.auth': generateRandomString({length: secretKeyLength}),
      },
      $unset: {
        'secretKeys.loginReset': 1,
        'secretKeys.otp': 1,
      },
    };

    const {success, error, isDocumentUpdated, responseObj} =
      await MongosFactory.updateOne({
        model: UsersModel,
        query,
        data: update,
      })({extra});

    return {success, error, isDocumentUpdated, responseObj};
  }

  static async setPermissions({
    permissionArgs: {userId, permissions},
    session,
    extra,
  }) {
    const query = {_id: userId};
    const update = {};

    const addPermission = ({entityType, entityId, accessLevelsToSet}) => {
      update[`${entityType}.${entityId}`] = accessLevelsToSet;
    };

    if (Array.isArray(permissions)) permissions.forEach(addPermission);
    else addPermission(permissions);

    const {
      success,
      doc: user,
      error,
      isDocumentUpdated,
    } = await MongosFactory.findOneAndUpdate({
      model: UsersModel,
      query,
      data: update,
      session,
    })({extra});

    return {success, user, error, isDocumentUpdated};
  }

  static async removePermissions({mapKey, extra}) {
    const query = {[mapKey]: {$exists: true}};
    const update = {$unset: {[mapKey]: 1}};

    const {success, error, areDocumentsUpdated, responseObj} =
      await MongosFactory.updateMany({
        model: UsersModel,
        query,
        data: update,
      })({extra});

    return {success, error, areDocumentsUpdated, responseObj};
  }

  static async verifyUser({_id, extra}) {
    const query = {_id: _id};
    const update = {isVerified: true, $unset: {'secretKeys.verification': 1}};

    const {error, isDocumentUpdated, responseObj, success} =
      await MongosFactory.updateOne({
        model: UsersModel,
        query,
        data: update,
      })({extra});

    return {error, isDocumentUpdated, responseObj, success};
  }

  static async updateUserLanguage({updateArgs: {userId, language}, extra}) {
    const query = {_id: userId};
    const update = {language};

    const {success, error} = await MongosFactory.updateOne({
      model: UsersModel,
      query,
      data: update,
    })({extra});

    return {success, error};
  }
};
