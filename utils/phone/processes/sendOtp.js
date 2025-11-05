const config = require('config');

const sendSms = require('../send');

const {
  OTP_EXPIRE_TIME_IN_MINUTES,
} = require('../../../constants/generalConstant');

module.exports = async ({userName, userPhoneNo, otp}) => {
  const to = userPhoneNo;
  const from = config.get('twilioPhoneNumber');

  const body = `Hello ${userName}, your login OTP is >>> ${otp} <<<. It will expire in ${OTP_EXPIRE_TIME_IN_MINUTES} minutes.`;

  await sendSms({to, from, body});
};
