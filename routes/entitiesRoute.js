const express = require('express');
const {GeneralController} = require('../controllers');
const {catchAsync} = require('../utils');
const {validatorMiddleware} = require('../middleware');
const {entitiesSchema} = require('../schemas');
const EntitiesModel = require('../models/EntitiesModel');
const router = express.Router();

router.post(
  '/',
  validatorMiddleware(entitiesSchema.validateCreateEntityBody),
  catchAsync(GeneralController.create(EntitiesModel, 'entity'))
);
router.get(
  '/',
  catchAsync(GeneralController.findAll(EntitiesModel, 'entities'))
);
router.delete(
  '/:id',
  validatorMiddleware(entitiesSchema.validateEntityIdParams, 'params'),
  catchAsync(GeneralController.delete(EntitiesModel, 'entity'))
);
router.patch(
  '/:id',
  validatorMiddleware(entitiesSchema.validateEntityIdParams, 'params'),
  validatorMiddleware(entitiesSchema.validateUpdateEntityBody),
  catchAsync(GeneralController.update(EntitiesModel, 'entity'))
);
module.exports = router;
