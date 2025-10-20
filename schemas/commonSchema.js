const Yup = require('yup');

const commonSchema = () => ({
  // 📧 Email
  email: ({fieldName = 'Email'} = {}) =>
    Yup.string()
      .email(`${fieldName} must be a valid email`)
      .required(`${fieldName} is required`)
      .transform((value) => value?.toLowerCase())
      .test('email', `${fieldName} is not valid`, (value) =>
        /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(value)
      ),

  // 🔑 Password
  password: () =>
    Yup.string()
      .required('Password is required')
      .max(64, 'Password must not exceed 64 characters')
      .matches(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()[\]{}\-_+=~`|:;"'<>,.?/\\]).{12,}$/,
        'Password must be at least 12 characters long and include uppercase, lowercase, number, and special character.'
      ),

  // 🧑 Name fields
  name: ({fieldName = 'Name', limit = 255} = {}) =>
    Yup.string()
      .min(1, `${fieldName} must have at least 1 character`)
      .max(limit, `${fieldName} must not exceed ${limit} characters`)
      .required(`${fieldName} is required`),

  // ✍️ General text field
  text: ({fieldName = 'Text', limit = 255} = {}) =>
    Yup.string().max(limit, `${fieldName} must not exceed ${limit} characters`),

  // 🔢 Number field
  number: ({type = 'integer', fieldName = 'Value'} = {}) => {
    let schema = Yup.number()
      .typeError(`${fieldName} must be a number`)
      .required(`${fieldName} is required`);
    if (type === 'integer')
      schema = schema.integer(`${fieldName} must be an integer`);

    return schema;
  },

  // 🔘 Single select
  singleSelect: ({options = [], fieldName = 'Value'} = {}) =>
    Yup.mixed()
      .oneOf(options, `${fieldName} must be a valid option`)
      .required(`${fieldName} is required`),

  // 🟦 Multi select
  multiSelect: ({options = [], fieldName = 'Values'} = {}) =>
    Yup.array()
      .of(Yup.mixed().oneOf(options, `${fieldName} must be a valid option`))
      .required(`${fieldName} is required`),
});

module.exports = {commonSchema};
