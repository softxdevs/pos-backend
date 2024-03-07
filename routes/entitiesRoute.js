const express = require('express');
const {GeneralController} = require('../controllers');
const {catchAsync} = require('../utils');
const {validatorMiddleware} = require('../middleware');
const {entitiesSchema} = require('../schemas');
const {requestHandler} = require('../utils/requestHandlerUtils');
const EntitiesModel = require('../models/EntitiesModel');
const router = express.Router();

const addRelation = (req, res, next) => {
  req.body.user = req.jwtToken.user.id;
  next();
};

router.post(
  '/',
  validatorMiddleware(entitiesSchema.validateCreateEntityBody),
  addRelation, // Middleware to add relation to the request object i.e user , doctor etc if needed
  catchAsync(requestHandler(GeneralController.create, EntitiesModel, 'entity'))
);
router.get(
  '/',
  catchAsync(
    requestHandler(GeneralController.findAllByUserId, EntitiesModel, 'entities')
  )
);
router.delete(
  '/:id',
  validatorMiddleware(entitiesSchema.validateEntityIdParams, 'params'),
  catchAsync(requestHandler(GeneralController.delete, EntitiesModel, 'entity'))
);
router.patch(
  '/:id',
  validatorMiddleware(entitiesSchema.validateEntityIdParams, 'params'),
  validatorMiddleware(entitiesSchema.validateUpdateEntityBody),
  catchAsync(requestHandler(GeneralController.update, EntitiesModel, 'entity'))
);
module.exports = router;
