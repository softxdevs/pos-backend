const mongoose = require('mongoose');

const {jwtUtils, passwordsUtils} = require('../utils');
const {usersConstants, generalConstant} = require('../constants');
const {transformSchema} = require('../utils/mongoTransformUtils');
const softDeleteWithIndexesPlugin = require('./plugins/softDeleteWithIndexesPlugin');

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
      required: [true, 'User must have a password'],
      minlength: 6,
      maxlength: 2048,
    },
    organizations: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Organizations',
      },
    ],
    role: {
      type: String,
      enum: usersConstants.SYSTEM_ROLES_VALUES,
    },
    language: {
      type: String,
      enum: ['en', 'ar'], // Add more languages as needed: 'fr', 'es', 'de', etc.
      default: 'en', // Default language for new users and when field is missing
    },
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
    toObject: {virtuals: true, transform: transformSchema},
    toJSON: {virtuals: true, transform: transformSchema},
    id: false,
  }
);

// Use the soft delete plugin
usersSchema.plugin(softDeleteWithIndexesPlugin, {uniqueFields: ['email']});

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
};

usersSchema.virtual('organizationId').get(function () {
  return this.organizations?.[0] || null;
});

module.exports = mongoose.model('Users', usersSchema);
