const Yup = require('yup');
const {validatorUtils} = require('../utils');

const commonEntitySchema = {
  title: Yup.string().required(),
};

const validateCreateEntityBody = ({data: entity}) => {
  const schema = Yup.object().shape({
    ...commonEntitySchema,
  });

  return validatorUtils.validate(schema, entity);
};

const validateUpdateEntityBody = ({data: entity}) => {
  const schema = Yup.object().shape({
    ...commonEntitySchema,
  });

  return validatorUtils.validate(schema, entity);
};

const validateEntityIdParams = ({data: entity}) => {
  const schema = Yup.object().shape({
    _id: validatorUtils.mongooseIdValidate('Entity'),
  });

  return validatorUtils.validate(schema, entity);
};

module.exports = {
  validateCreateEntityBody,
  validateEntityIdParams,
  validateUpdateEntityBody,
};
