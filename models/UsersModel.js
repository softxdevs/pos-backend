const mongoose = require('mongoose');

const {jwtUtils} = require('../utils');
const {generalConstant, usersConstants} = require('../constants');

const {
  softDeleteWithIndexesPlugin,
  hideTimestampsPlugin,
  lowercaseFieldsPlugin,
  hashPasswordPlugin,
} = require('./plugins');

const Schema = mongoose.Schema;

const usersSchema = new Schema(
  {
    firstName: {
      type: String,
    },
    lastName: {
      type: String,
    },
    email: {
      type: String,
      required: [true, 'User must have a email'],
      minlength: 4,
      maxlength: 255,
    },
    password: {
      type: String,
      minlength: 6,
      maxlength: 2048,
      select: false,
    },
    organizations: [
      {
        permissions: {type: Schema.Types.ObjectId, ref: 'Permissions'},
        organizationId: {
          type: Schema.Types.ObjectId,
          ref: 'Organizations',
        },
        role: {
          type: String,
          enum: usersConstants.SYSTEM_ROLES_VALUES,
        },
        isActive: {type: Boolean},
      },
    ],
    isVerified: {type: Boolean, default: false},
    verificationToken: {type: String},
    invitationToken: {type: String},
    loginResetToken: {type: String},
    deletedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    id: false,
    versionKey: false,
    toJSON: {virtuals: true},
    toObject: {virtuals: true},
  }
);

// Use the hide timestamps plugin
usersSchema.plugin(hideTimestampsPlugin);

// Use the soft delete plugin
usersSchema.plugin(softDeleteWithIndexesPlugin, {uniqueFields: ['email']});

// Use the lowercase fields plugin for email
usersSchema.plugin(lowercaseFieldsPlugin, {fields: ['email']});

// This plugin will hash the password before saving the user
usersSchema.plugin(hashPasswordPlugin);

usersSchema.virtual('currentActiveOrganization').get(function () {
  return this?.organizations?.find((org) => org.isActive) || null;
});

usersSchema.methods = {
  generateResetToken: function () {
    const payload = {email: this.email};
    const expiry = generalConstant.passwordResetTokenExpiry;
    const resetToken = jwtUtils.generateToken({payload, expiry});

    this.loginResetToken = resetToken;

    return resetToken;
  },
  generateVerificationToken: function () {
    const payload = {_id: this._id, email: this.email};
    const expiry = generalConstant.accountVerificationTokenExpiry;
    const verificationToken = jwtUtils.generateToken({payload, expiry});

    this.verificationToken = verificationToken;

    return verificationToken;
  },
  generateInvitationToken: function () {
    const payload = {_id: this._id, email: this.email};
    const expiry = generalConstant.userInvitationTokenExpiry;

    const invitationToken = jwtUtils.generateToken({
      payload,
      expiry,
    });

    this.invitationToken = invitationToken;

    return invitationToken;
  },
};

module.exports = mongoose.model('Users', usersSchema);
