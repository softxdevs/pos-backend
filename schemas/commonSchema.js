const Yup = require('yup');

const commonSchema = () => ({
  // 📧 Email
  email: ({fieldName = 'Email'} = {}) =>
    Yup.string()
      .trim()
      .email(`${fieldName} must be a valid email`)
      .transform((value) => value?.toLowerCase())
      .matches(
        /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
        `${fieldName} is not valid`
      ),

  phoneNo: ({fieldName = 'Phone number'} = {}) =>
    Yup.string()
      .trim()
      .matches(
        /^\+?[1-9]\d{1,14}$/,
        `${fieldName} must be a valid phone number in E.164 format (e.g., +1234567890)`
      )
      .min(10, `${fieldName} must be at least 10 characters`)
      .max(15, `${fieldName} must not exceed 15 characters`),

  // 🔑 Password With Validation . This is only used for user creation (sign up) and update (change) password
  passwordWithValidation: () =>
    Yup.string()
      .trim()
      .matches(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()[\]{}\-_+=~`|:;"'<>,.?/\\])/,
        'Password must include at least one uppercase letter, one lowercase letter, one number, and one special character.'
      )
      .min(8, 'Password must be at least 8 characters long')
      .max(64, 'Password must not exceed 64 characters'),

  // 🔐 Password Without Validation . This is used for login where we don't need to validate the password complexity
  passwordWithOutValidation: () => Yup.string().trim(),

  // 🧑 Name fields
  name: ({fieldName = 'Name', limit = 20} = {}) =>
    Yup.string()
      .trim()
      .min(1, `${fieldName} must have at least 1 character`)
      .max(limit, `${fieldName} must not exceed ${limit} characters`),

  // ✍️ General text field
  text: ({fieldName = 'Text', limit = 255} = {}) =>
    Yup.string()
      .trim()
      .min(1, `${fieldName} must have at least 1 character`)
      .max(limit, `${fieldName} must not exceed ${limit} characters`),

  // 🔢 Number field
  number: ({type = 'integer', fieldName = 'Value'} = {}) => {
    let schema = Yup.number().typeError(`${fieldName} must be a number`);
    if (type === 'integer')
      schema = schema.integer(`${fieldName} must be an integer`);

    return schema;
  },

  // 🔘 Single select
  singleSelect: ({options = [], fieldName = 'Value'} = {}) =>
    Yup.mixed().oneOf(options, `${fieldName} must be a valid option`),

  // 🟦 Multi select
  multiSelect: ({options = [], fieldName = 'Values'} = {}) =>
    Yup.array()
      .typeError(`${fieldName} must be an array`)
      .min(1, `${fieldName} must have at least 1 selected option`)
      .of(Yup.mixed().oneOf(options, `${fieldName} must be a valid option`)),
});

module.exports = {commonSchema};
