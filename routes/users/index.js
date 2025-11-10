const express = require('express');

const {
  accessConstants: {SYSTEM_ENTITIES},
} = require('../../constants');
const {UsersController, GeneralController} = require('../../controllers');

const {
  validatorMiddleware,
  authMiddleware,
  aclAccessMiddleware,
  otpFlowMiddleware,
} = require('../../middleware');
const {UsersModel} = require('../../models');
const {usersSchema} = require('../../schemas');
const {catchAsync} = require('../../utils');
const {dynamicRoutesMiddlewareChecker} = require('../../utils/expressUtils');

const router = express.Router();

router.get(
  '/',
  authMiddleware,
  aclAccessMiddleware({
    entityToCheck: SYSTEM_ENTITIES.users.value,
    permissionKey: 'view',
  }),
  catchAsync((req, res, next) =>
    GeneralController.findAll({
      model: UsersModel,
      key: 'Users',
    })(req, res, next)
  )
);
router.get(
  '/me',
  authMiddleware,
  catchAsync(UsersController.getLoggedInUserInformation)
);

router.post(
  '/login',
  validatorMiddleware({
    validateFunction: usersSchema.validateLoginRequest,
    reqProperty: 'body',
  }),
  catchAsync(UsersController.loginUser),
  otpFlowMiddleware
);

router.post(
  '/otp/regenerate/public',
  validatorMiddleware({
    validateFunction: usersSchema.validateRegenerateOtpRequest,
    reqProperty: 'body',
  }),
  catchAsync(UsersController.regenerateOtp)
);

router.post(
  '/otp/regenerate/private',
  authMiddleware,
  validatorMiddleware({
    validateFunction: usersSchema.validateRegenerateOtpRequest,
    reqProperty: 'body',
  }),
  catchAsync(UsersController.regenerateOtp)
);

router.post(
  '/signup',
  validatorMiddleware({
    validateFunction: usersSchema.validateCreateRequest,
    reqProperty: 'body',
  }),
  catchAsync(UsersController.createUser)
);

router.post(
  '/forgot-password',
  validatorMiddleware({
    validateFunction: usersSchema.validateEmail,
    reqProperty: 'body',
  }),
  catchAsync(UsersController.forgetPassword)
);

router.post(
  '/invite',
  authMiddleware,
  validatorMiddleware({
    validateFunction: usersSchema.validateInviteUserRequest,
    reqProperty: 'body',
  }),
  aclAccessMiddleware({
    entityToCheck: SYSTEM_ENTITIES.users.value,
    permissionKey: 'inviteUser',
  }),
  catchAsync(UsersController.inviteUser)
);

router.post('/logout', catchAsync(UsersController.logout));

router.post(
  '/verify/refresh',
  validatorMiddleware({
    validateFunction: usersSchema.validateEmail,
    reqProperty: 'body',
  }),
  catchAsync(UsersController.regenerateVerifyToken)
);

router.post(
  '/verify/:token',
  dynamicRoutesMiddlewareChecker(
    validatorMiddleware({
      validateFunction: usersSchema.validateVerifyInvitedUserRequest,
      reqProperty: 'body',
    })
  ),
  dynamicRoutesMiddlewareChecker(catchAsync(UsersController.verifyInvitedUser))
);

router.post(
  '/verify/new/:token',
  dynamicRoutesMiddlewareChecker(catchAsync(UsersController.verifyUser))
);

router.patch(
  '/profile',
  authMiddleware,
  validatorMiddleware({
    validateFunction: usersSchema.validateProfileUpdateRequest,
    reqProperty: 'body',
  }),
  otpFlowMiddleware,
  catchAsync(UsersController.updateProfile)
);

router.patch(
  '/language',
  authMiddleware,
  validatorMiddleware({
    validateFunction: usersSchema.validateLanguage,
    reqProperty: 'body',
  }),
  catchAsync(UsersController.updateUserLanguage)
);

router.patch(
  '/:_id',
  dynamicRoutesMiddlewareChecker(authMiddleware),
  dynamicRoutesMiddlewareChecker(
    validatorMiddleware({
      validateFunction: usersSchema.validateUserIdParams,
      reqProperty: 'params',
    })
  ),
  dynamicRoutesMiddlewareChecker(
    aclAccessMiddleware({
      entityToCheck: SYSTEM_ENTITIES.users.value,
      permissionKey: 'update',
    })
  ),
  dynamicRoutesMiddlewareChecker(
    validatorMiddleware({
      validateFunction: usersSchema.validateUpdateUserRequest,
      reqProperty: 'body',
    })
  ),
  dynamicRoutesMiddlewareChecker(
    catchAsync((req, res, next) =>
      GeneralController.updateById({
        model: UsersModel,
        _id: req.params._id,
        key: 'User',
        data: req.body,
      })(req, res, next)
    )
  )
);

router.patch(
  '/reset/:token',
  dynamicRoutesMiddlewareChecker(
    validatorMiddleware({
      validateFunction: usersSchema.validateResetPasswordRequest,
      reqProperty: 'body',
    })
  ),
  dynamicRoutesMiddlewareChecker(catchAsync(UsersController.resetPassword))
);

router.delete(
  '/:_id',
  dynamicRoutesMiddlewareChecker(authMiddleware),
  dynamicRoutesMiddlewareChecker(
    validatorMiddleware({
      validateFunction: usersSchema.validateUserIdParams,
      reqProperty: 'params',
    })
  ),
  dynamicRoutesMiddlewareChecker(
    aclAccessMiddleware({
      entityToCheck: SYSTEM_ENTITIES.users.value,
      permissionKey: 'remove',
    })
  ),
  dynamicRoutesMiddlewareChecker(catchAsync(UsersController.deleteUser))
);

module.exports = router;
