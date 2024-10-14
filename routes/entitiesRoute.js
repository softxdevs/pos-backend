const express = require('express');
const {GeneralController} = require('../controllers');
const {catchAsync} = require('../utils');
const {validatorMiddleware} = require('../middleware');
const {entitiesSchema} = require('../schemas');
const EntitiesModel = require('../models/EntitiesModel');
const router = express.Router();

const singularKey = 'entity';
const pluralKey = 'entity';

const options = {
  fieldsInclusion: {
    omit: [''], //Pass Key name you want to remove from the response
    include: [''], //Pass key name you want to include in response like createdAt for sorting
  },
  populateFields: '',
};

router.post(
  '/',
  validatorMiddleware(entitiesSchema.validateCreateEntityBody),
  catchAsync((req, res, next) => {
    return GeneralController.create({
      model: EntitiesModel,
      key: singularKey,
      data: req.body,
    })(req, res, next);
  })
);

router.get(
  '/',
  catchAsync(GeneralController.findAll({model: EntitiesModel, key: pluralKey}))
);

router.delete(
  '/:_id',
  validatorMiddleware(entitiesSchema.validateEntityIdParams, 'params'),
  catchAsync((req, res, next) => {
    GeneralController.deleteById({
      model: EntitiesModel,
      _id: req.params._id,
      key: singularKey,
    })(req, res, next);
  })
);

router.patch(
  '/:_id',
  validatorMiddleware(entitiesSchema.validateEntityIdParams, 'params'),
  validatorMiddleware(entitiesSchema.validateUpdateEntityBody),
  catchAsync((req, res, next) => {
    GeneralController.updateById({
      model: EntitiesModel,
      _id: req.params._id,
      key: singularKey,
      data: req.body,
    })(req, res, next);
  })
);

module.exports = router;
