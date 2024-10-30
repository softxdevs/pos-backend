const express = require('express');
const {UsersController} = require('../controllers');
const {validatorMiddleware, authMiddleware} = require('../middleware');
const {catchAsync} = require('../utils');
const {usersSchema} = require('../schemas');

const router = express.Router();

/**
 * @swagger
 * /api/v1/users/me:
 *   get:
 *     tags:
 *       - Users
 *     description: Returns the information of the logged-in user
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: User information retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode:
 *                   type: integer
 *                   description: HTTP status code of the response
 *                   example: 200
 *                 message:
 *                   type: string
 *                   description: A message describing the result of the operation
 *                   example: "User info retrieved successfully"
 *                 body:
 *                   type: object
 *                   description: The main content of the response
 *                   properties:
 *                     user:
 *                       type: object
 *                       description: Details of the logged-in user
 *                       properties:
 *                         _id:
 *                           type: string
 *                           description: Unique identifier of the user
 *                           example: "6718b50850537de87e6805e8"
 *                         firstName:
 *                           type: string
 *                           description: First name of the user
 *                           example: "Awais"
 *                         lastName:
 *                           type: string
 *                           description: Last name of the user
 *                           example: "Tahir"
 *                         email:
 *                           type: string
 *                           description: Email address of the user
 *                           example: "awais.tahir+1@desolint.com"
 *                         role:
 *                           type: string
 *                           description: Role of the user
 *                           example: "admin"
 *                         isVerified:
 *                           type: boolean
 *                           description: Indicates whether the user's email is verified
 *                           example: true
 *                         organizationId:
 *                           type: string
 *                           description: Unique identifier of the user's organization
 *                           example: "6718b50850537de87e6805e8"
 *                     type:
 *                       type: string
 *                       description: Type of response
 *                       example: "USER_INFO_RETRIEVED_SUCCESSFULLY"
 */
router.get(
  '/me',
  authMiddleware,
  catchAsync(UsersController.getLoggedInUserInformation)
);

router.post(
  '/login',
  validatorMiddleware(usersSchema.validateLoginRequest),
  catchAsync(UsersController.loginUser)
);

router.post(
  '/signup',
  validatorMiddleware(usersSchema.validateCreateRequest),
  catchAsync(UsersController.createUser)
);

router.post(
  '/forgot-password',
  validatorMiddleware(usersSchema.validateEmail),
  catchAsync(UsersController.forgetPassword)
);

router.patch(
  '/reset/:token',
  validatorMiddleware(usersSchema.validateResetPasswordRequest),
  catchAsync(UsersController.resetPassword)
);

router.post('/logout', catchAsync(UsersController.logout));

router.post('/verify/new/:token', catchAsync(UsersController.verifyUser));

router.post(
  '/verify/refresh',
  validatorMiddleware(usersSchema.validateEmail),
  catchAsync(UsersController.regenerateVerifyToken)
);

module.exports = router;
