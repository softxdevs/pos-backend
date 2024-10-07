const {MongosFactory} = require('../factories');
const UsersModel = require('../models/UsersModel');

const {passwordsUtils} = require('../utils');
const {asyncTryCatch, tryCatch} = require('../utils/tryCatchUtils');

module.exports = class UsersServices {
  static async getUserByEmail({email, isPasswordRequired = false}) {
    const options = {
      omittedFieldsToInclude: !isPasswordRequired ? [] : ['password'],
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
    });

    return {success, user, error};
  }

  static async getUserById({id}) {
    const query = {_id: id};
    const {
      success,
      doc: user,
      error,
    } = await MongosFactory.findOne({
      model: UsersModel,
      query,
    });

    return {success, user, error};
  }

  static async createUser({data}) {
    data.email = data.email.toLowerCase();
    // remove password encryption from here because we have to define password encryption in user model pre save middleware
    const {
      success,
      response: user,
      error,
    } = await asyncTryCatch(async () => await UsersModel.create(data)); // can't use mongooseFactory here because we need the user to generate the verification token for them.

    user.generateVerificationToken();
    await user.save();

    return {success, user, error};
  }

  static async verifyUserPassword({inputPassword, dbPassword}) {
    const {success, response, error} = await asyncTryCatch(
      async () => await passwordsUtils.verify({inputPassword, dbPassword})
    );
    return {success, isPasswordVerified: response, error};
  }

  static async resetPassword({resetArgs: {email, newPassword, token}}) {
    const {response: password} = await asyncTryCatch(async () =>
      passwordsUtils.saltHashPassword({password: newPassword})
    );

    const query = {email, loginResetToken: token};
    const update = {password, $unset: {loginResetToken: 1}};

    const {
      success,
      doc: user,
      error,
    } = await MongosFactory.updateOne({
      model: UsersModel,
      query,
      data: update,
    });

    return {success, user, error};
  }

  static async setPermissions({userId, permissions}, session) {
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
    } = await MongosFactory.updateOne({
      model: UsersModel,
      query,
      data: update,
      session,
    });

    return {success, user, error};
  }

  static async removePermissions({mapKey}) {
    const query = {[mapKey]: {$exists: true}};
    const update = {$unset: {[mapKey]: 1}};

    const {success, error} = await MongosFactory.updateMany({
      model: UsersModel,
      query,
      data: update,
    });

    return {success, error};
  }

  static async verifyUser({decodedToken}) {
    const query = {_id: decodedToken.id};
    const update = {isVerified: true, $unset: {verificationToken: 1}};

    const {success, error} = await MongosFactory.updateOne({
      model: UsersModel,
      query,
      data: update,
    });

    return {success, error};
  }
};
