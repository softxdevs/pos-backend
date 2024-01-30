const express = require('express');
const {catchAsync} = require('../utils');
const userModel = require('../models/UsersModel');
const {GeneralController} = require('../controllers');
const {requestHandler} = require('../utils/requestHandlerUtils');

const router = express.Router();

router.post(
  '/',
  catchAsync(requestHandler(GeneralController.create, userModel))
);

router.get(
  '/',
  catchAsync(requestHandler(GeneralController.findAll, userModel))
);

router.patch(
  '/:id',
  catchAsync(requestHandler(GeneralController.update, userModel))
);

router.delete(
  '/:id',
  catchAsync(requestHandler(GeneralController.delete, userModel))
);

module.exports = router;
