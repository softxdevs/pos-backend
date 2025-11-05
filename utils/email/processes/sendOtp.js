const sendEmail = require('../send');

module.exports = async ({user, otp}) => {
  const {email, firstName, lastName} = user;
  const name = `${firstName} ${lastName}`;

  const config = {
    templateName: 'sendOtp', // template file name in specific folder
    data: {name, otp},
    title: 'One Time Password - OTP',
  };

  await sendEmail({
    to: email,
    subject: 'One Time Password - OTP',
    templateConfig: config,
  });
};
