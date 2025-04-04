const {MongosFactory} = require('../factories');
const UsersModel = require('../models/UsersModel');
const OrganizationsModel = require('../models/OrganizationsModel');
const {passwordsUtils} = require('../utils');
const {asyncTryCatch} = require('../utils/tryCatchUtils');
module.exports = class UsersServices {
  static async getUserByEmail({email, isPasswordRequired = false}) {
    const options = {
      fieldsInclusion: {include: !isPasswordRequired ? [] : ['password']},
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

  static async createUser({data, session}) {
    const {doc, error, success} = await MongosFactory.create({
      model: UsersModel,
      data,
      session,
    });

    return {success, user: doc, error};
  }
  static async inviteEmployee({data, organizationId}) {
    try {
      data.email = data.email.toLowerCase();
      data.organizationId = organizationId;
      let user = await UsersModel.create(data);

      user.generateInvitationToken();

      await user.save();

      user = await UsersModel.findById(user._id);

      return {success: true, user};
    } catch (err) {
      return {success: false, err};
    }
  }
  static async createUserOrganization({organizationData, session}) {
    const {doc, error, success} = await MongosFactory.create({
      model: OrganizationsModel,
      data: organizationData,
      session,
    });

    return {success, organization: doc, error};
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

    const {success, error, isDocumentUpdated, responseObj} =
      await MongosFactory.updateOne({
        model: UsersModel,
        query,
        data: update,
      });

    return {success, error, isDocumentUpdated, responseObj};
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
      isDocumentUpdated,
    } = await MongosFactory.findOneAndUpdate({
      model: UsersModel,
      query,
      data: update,
      session,
    });

    return {success, user, error, isDocumentUpdated};
  }

  static async removePermissions({mapKey}) {
    const query = {[mapKey]: {$exists: true}};
    const update = {$unset: {[mapKey]: 1}};

    const {success, error, areDocumentsUpdated, responseObj} =
      await MongosFactory.updateMany({
        model: UsersModel,
        query,
        data: update,
      });

    return {success, error, areDocumentsUpdated, responseObj};
  }

  static async verifyUser({decodedToken}) {
    const query = {_id: decodedToken._id};
    const update = {isVerified: true, $unset: {verificationToken: 1}};

    const {error, isDocumentUpdated, responseObj, success} =
      await MongosFactory.updateOne({
        model: UsersModel,
        query,
        data: update,
      });

    return {error, isDocumentUpdated, responseObj, success};
  }
};
