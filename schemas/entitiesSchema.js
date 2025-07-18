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

const validateUpdateManyEntitiesBody = ({data: entities}) => {
  const schema = Yup.object().shape({
    ids: Yup.array()
      .of(validatorUtils.mongooseIdValidate('Entity'))
      .min(1, 'At least one ID must be provided')
      .required(),
    data: Yup.object()
      .shape({
        ...commonEntitySchema,
      })
      .required(),
  });

  return validatorUtils.validate(schema, entities);
};

const validateDeleteManyEntitiesBody = ({data: entities}) => {
  const schema = Yup.object().shape({
    ids: Yup.array()
      .of(validatorUtils.mongooseIdValidate('Entity'))
      .min(1, 'At least one ID must be provided')
      .required(),
  });

  return validatorUtils.validate(schema, entities);
};

module.exports = {
  validateCreateEntityBody,
  validateEntityIdParams,
  validateUpdateEntityBody,
  validateUpdateManyEntitiesBody,
  validateDeleteManyEntitiesBody,
};
