const Yup = require('yup');

const {usersConstants} = require('../constants');
const {validatorUtils} = require('../utils');
const {commonSchema} = require('./commonSchema');

const commonFieldsSchema = commonSchema();

// 🧩 Common reusable fields
const nameFieldsSchema = {
  firstName: commonFieldsSchema.name({fieldName: 'First Name'}),
  lastName: commonFieldsSchema.name({fieldName: 'Last Name'}),
};

// 🧾 Create User
module.exports.validateCreateRequest = ({data: user}) => {
  const userSchema = Yup.object().shape({
    email: commonFieldsSchema.email().required('Email is required'),
    phoneNo: commonFieldsSchema.phoneNo().required('Phone number is required'),
    password: commonFieldsSchema
      .passwordWithValidation()
      .required('Password is required'),
    firstName: nameFieldsSchema.firstName.required('First Name is required'),
    lastName: nameFieldsSchema.lastName.required('Last Name is required'),
  });

  return validatorUtils.validate({schema: userSchema, data: user});
};

// 🔐 Login
module.exports.validateLoginRequest = ({data: user}) => {
  const loginSchema = Yup.object().shape({
    email: commonFieldsSchema.email().required('Email is required'),
    password: commonFieldsSchema
      .passwordWithOutValidation()
      .required('Password is required'),
    token: Yup.string(),
    emailOtp: Yup.string().length(8, 'OTP must be exactly 8 characters'),
    phoneOtp: Yup.string().length(8, 'OTP must be exactly 8 characters'),
  });

  return validatorUtils.validate({schema: loginSchema, data: user});
};

module.exports.validateRegenerateOtpRequest = ({data: user}) => {
  const otpRegenerateSchema = Yup.object().shape({
    token: Yup.string().required('Token is required'),
  });

  return validatorUtils.validate({schema: otpRegenerateSchema, data: user});
};

// 📧 Send Reset Link
module.exports.validateEmail = ({data}) => {
  const emailSchema = Yup.object().shape({
    email: commonFieldsSchema.email().required('Email is required'),
  });

  return validatorUtils.validate({schema: emailSchema, data});
};

// 🔁 Reset Password
module.exports.validateResetPasswordRequest = ({data}) => {
  const resetSchema = Yup.object().shape({
    password: commonFieldsSchema
      .passwordWithValidation()
      .required('Password is required'),
  });

  return validatorUtils.validate({schema: resetSchema, data});
};

// 🆔 Validate User ID
module.exports.validateUserIdParams = ({data}) => {
  const idSchema = Yup.object().shape({
    _id: validatorUtils.mongooseIdValidate({name: 'User'}),
  });

  return validatorUtils.validate({schema: idSchema, data});
};

// ✉️ Invite User
module.exports.validateInviteUserRequest = ({data}) => {
  const inviteSchema = Yup.object().shape({
    email: commonFieldsSchema.email().required('Email is required'),
    role: commonFieldsSchema
      .singleSelect({
        options: usersConstants.SYSTEM_ROLES_VALUES,
        fieldName: 'Role',
      })
      .required(),
  });

  return validatorUtils.validate({schema: inviteSchema, data});
};

// ✅ Verify Invited User
module.exports.validateVerifyInvitedUserRequest = ({data}) => {
  const verifySchema = Yup.object().shape({
    password: commonFieldsSchema
      .passwordWithValidation()
      .required('Password is required'),
    firstName: nameFieldsSchema.firstName.required('First Name is required'),
    lastName: nameFieldsSchema.lastName.required('Last Name is required'),
  });

  return validatorUtils.validate({schema: verifySchema, data});
};

// ✏️ Update User
module.exports.validateUpdateUserRequest = ({data}) => {
  const updateSchema = Yup.object().shape({
    firstName: nameFieldsSchema.firstName.required('First Name is required'),
    lastName: nameFieldsSchema.lastName.required('Last Name is required'),
  });

  return validatorUtils.validate({schema: updateSchema, data});
};

// 🌐 Update Language
module.exports.validateLanguage = ({data}) => {
  const languageSchema = Yup.object().shape({
    language: commonFieldsSchema
      .singleSelect({
        options: usersConstants.LANGUAGES_VALUES,
        fieldName: 'Language',
      })
      .required(),
  });

  return validatorUtils.validate({schema: languageSchema, data});
};

//Profile update
module.exports.validateProfileUpdateRequest = ({data: user}) => {
  const profileUpdateSchema = Yup.object().shape({
    firstName: nameFieldsSchema.firstName,
    lastName: nameFieldsSchema.lastName,
    email: commonFieldsSchema.email(),
    phoneNo: commonFieldsSchema.phoneNo(),
    currentPassword: Yup.string().nullable(),
    newPassword: Yup.string()
      .nullable()
      .when('currentPassword', {
        is: (val) => !!val, // If currentPassword is provided
        then: (schema) =>
          schema
            .required('New password is required')
            .min(
              8,
              'Must contain at least 8 characters and at least 1 uppercase letter'
            )
            .matches(
              /[A-Z]/,
              'Must contain at least 8 characters and at least 1 uppercase letter'
            )
            .notOneOf(
              [Yup.ref('currentPassword')],
              'New password must be different from current password'
            ),
        otherwise: (schema) => schema.notRequired().nullable(),
      }),
    token: Yup.string(),
    emailOtp: Yup.string().length(8, 'OTP must be exactly 8 characters'),
    phoneOtp: Yup.string().length(8, 'OTP must be exactly 8 characters'),
  });

  return validatorUtils.validate({schema: profileUpdateSchema, data: user});
};
