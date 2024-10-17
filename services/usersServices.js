const {MongosFactory} = require('../factories');
const UsersModel = require('../models/UsersModel');
const OrganizationsModel = require('../models/OrganizationsModel');
const mongoose = require('mongoose');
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

  static async getUserById({_id}) {
    const query = {_id};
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

  static async createUser({ data }) {
    const session = await mongoose.startSession();
    session.startTransaction();

    const userResult = await MongosFactory.create({
      model: UsersModel,
      data,
      session,
    });

    if (!userResult.success) {
      await session.abortTransaction();
      session.endSession();
      return { success: false, error: userResult.error };
    }
    const newUser = userResult.doc;

    newUser.generateVerificationToken();
    const tokenResult = await MongosFactory.updateOne({
      model: UsersModel,
      query: { _id: newUser._id },
      data: newUser,
      session,
    });

    if (!tokenResult.success) {
      await session.abortTransaction();
      session.endSession();
      return { success: false, error: tokenResult.error };
    }

    const organizationData = {
      organizationName: `${data.firstName}'s Organization`,
      creatorId: newUser._id,
    };
    const orgResult = await MongosFactory.create({
      model: OrganizationsModel,
      data: organizationData,
      session,
    });

    if (!orgResult.success) {
      await session.abortTransaction();
      session.endSession();
      return { success: false, error: orgResult.error };
    }
    const organization = orgResult.doc;

    const linkResult = await MongosFactory.updateOne({
      model: UsersModel,
      query: { _id: newUser._id },
      data: { organizationId: organization._id },
      session,
    });

    if (!linkResult.success) {
      await session.abortTransaction();
      session.endSession();
      return { success: false, error: linkResult.error };
    }

    await session.commitTransaction();
    session.endSession();
    return { success: true, user: newUser };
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
    const query = {_id: decodedToken._id};
    const update = {isVerified: true, $unset: {verificationToken: 1}};

    const {success, error} = await MongosFactory.updateOne({
      model: UsersModel,
      query,
      data: update,
    });

    return {success, error};
  }
};
