const mongoose = require('mongoose');

const {jwtUtils, passwordsUtils} = require('../utils');
const {usersConstants, generalConstant} = require('../constants');
const {SYSTEM_ROLES_VALUES} = usersConstants;
const {
  softDeleteWithIndexesPlugin,
  populateFieldsPlugin,
  hideTimestampsPlugin,
} = require('./plugins');

const Schema = mongoose.Schema;

const usersSchema = new Schema(
  {
    firstName: {type: String, required: [true, 'User must have a first name']},
    lastName: {type: String, required: [true, 'User must have a last name']},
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
    systemRole: {
      type: String,
      enum: SYSTEM_ROLES_VALUES,
      required: true,
    },
    organizationId: {type: 'ObjectId', ref: 'Organizations'},
    permissions: {type: Schema.Types.ObjectId, ref: 'Permissions'},

    isVerified: {type: Boolean, default: false},
    verificationToken: {type: String},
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
  }
);

// Use the hide timestamps plugin
usersSchema.plugin(hideTimestampsPlugin);

// Use the soft delete plugin
usersSchema.plugin(softDeleteWithIndexesPlugin, {uniqueFields: ['email']});

// Use the populate fields plugin
usersSchema.plugin(populateFieldsPlugin, {fields: ['permissions']});

usersSchema.pre('save', async function (next) {
  // Only run this function if password was actually modified
  if (!this.isModified('password')) return next();

  // Hash the password
  this.password = await passwordsUtils.saltHashPassword({
    password: this.password,
  });
  next();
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
    const data = this;
    const invitationToken = jwtUtils.generateUserInvitationToken({
      data,
    });

    this.invitationToken = invitationToken;

    return invitationToken;
  },
};

module.exports = mongoose.model('Users', usersSchema);
