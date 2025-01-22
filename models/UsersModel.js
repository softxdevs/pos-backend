const mongoose = require('mongoose');

const {jwtUtils, passwordsUtils} = require('../utils');
const {usersConstants, generalConstant} = require('../constants');
const {transformSchema} = require('../utils/mongoTransformUtils');
const softDeletePlugin = require('../plugins/softDeletePlugin');

const Schema = mongoose.Schema;

const levels = Object.values(usersConstants.ACCESS_LEVELS);

const permissionsSchema = {type: String, enum: levels, default: levels};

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
    organizationId: {
      type: Schema.Types.ObjectId,
      ref: 'Organizations',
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
usersSchema.plugin(softDeletePlugin);

// Add the unique index for the email field, excluding soft-deleted users
usersSchema.index(
  {email: 1},
  {
    unique: true,
    name: 'email_unique_index',
    partialFilterExpression: {deletedAt: {$eq: null}},
  }
);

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

module.exports = mongoose.model('Users', usersSchema);
