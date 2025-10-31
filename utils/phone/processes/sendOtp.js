const config = require('config');

const sendSms = require('../send');

const {
  OTP_EXPIRE_TIME_IN_SECONDS,
} = require('../../../constants/generalConstant');
const {convertSecondsToMinutes} = require('../../general');

module.exports = async ({userName, userPhoneNo, otp}) => {
  const to = userPhoneNo;
  const from = config.get('twilioPhoneNumber');

  const body = `Hello ${userName}, your login OTP is >>> ${otp} <<<. It will expire in ${convertSecondsToMinutes({seconds: OTP_EXPIRE_TIME_IN_SECONDS})} minutes.`;

  await sendSms({to, from, body});
};
