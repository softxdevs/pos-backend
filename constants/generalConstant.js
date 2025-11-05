module.exports = {
  tokenExpirationTime: '1d', // 1 day
  cookieExpirationTime: 24 * 60 * 60 * 1000, // 1 day in milliseconds
  passwordResetTokenExpiry: '1h', // 1 hour
  accountVerificationTokenExpiry: '1h', // 1 hour
  userInvitationTokenExpiry: '1d',
  secretKeyLength: 64,
};

module.exports.QUEUE_RATE_LIMIT_DELAY = 1000; // 1 second delay between queue items processing

module.exports.EMAIL_RATE_LIMIT_DELAY = 1000; // 1 seconds delay between sending emails

module.exports.PLATFORMS = {
  web: {
    value: 'web',
  },
  mobile: {
    value: 'mobile',
  },
};

module.exports.SWAGGER_PLATFORM_HEADER_REF = {
  $ref: '#/components/parameters/platformHeader',
};

module.exports.SWAGGER_SECURITY_SCHEMES = [{cookieAuth: []}, {bearerAuth: []}];

module.exports.TOKEN_TYPES = {
  loginReset: {
    value: 'loginReset',
  },
  verification: {
    value: 'verification',
  },
  invitation: {
    value: 'invitation',
  },
};
module.exports.OTP_EXPIRE_TIME_IN_SECONDS = 300;
module.exports.OTP_EXPIRE_TIME_IN_MINUTES = 5;
module.exports.OTP_REGENERATE_TIME_IN_SECONDS = 30;
module.exports.QUEUE_RATE_LIMIT_DELAY = 1000; // 1 second delay between queue items processing
module.exports.EMAIL_RATE_LIMIT_DELAY = 1000; // 1 seconds delay between sending emails

module.exports.TIME_ZONES = {
  utc: {
    value: 'utc',
  },
};

module.exports.PLATFORMS = {
  web: {
    value: 'web',
  },
  mobile: {
    value: 'mobile',
  },
};

module.exports.SWAGGER_PLATFORM_HEADER_REF = {
  $ref: '#/components/parameters/platformHeader',
};

module.exports.SWAGGER_SECURITY_SCHEMES = [{cookieAuth: []}, {bearerAuth: []}];

module.exports.TOKEN_TYPES = {
  loginReset: {
    value: 'loginReset',
  },
  verification: {
    value: 'verification',
  },
  invitation: {
    value: 'invitation',
  },
};

module.exports.OTP_EXPIRE_TIME_IN_SECONDS = 300;
