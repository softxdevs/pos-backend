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
  omittedFieldsToInclude: [''], //Pass key name you want to include in response like createdAt for sorting
  extraFieldsToOmit: [''], //Pass Key name you want to remove from the response
};

router.post(
  '/',
  validatorMiddleware(entitiesSchema.validateCreateEntityBody),
  catchAsync(
    GeneralController.create({model: EntitiesModel, key: singularKey, options})
  )
);
router.get(
  '/',
  catchAsync(
    GeneralController.findAll({model: EntitiesModel, key: pluralKey, options})
  )
);
router.delete(
  '/:id',
  validatorMiddleware(entitiesSchema.validateEntityIdParams, 'params'),
  catchAsync(
    GeneralController.delete({model: EntitiesModel, key: singularKey, options})
  )
);
router.patch(
  '/:id',
  validatorMiddleware(entitiesSchema.validateEntityIdParams, 'params'),
  validatorMiddleware(entitiesSchema.validateUpdateEntityBody),
  catchAsync(
    GeneralController.updateById({
      model: EntitiesModel,
      key: singularKey,
      options,
    })
  )
);
module.exports = router;
