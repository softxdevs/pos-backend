const {defaultLocale} = require('../../../constants/generalConstant');
const emailNotificationProcesses = require('../../email/processes');
const {generateUrl} = require('../../general');

module.exports = async ({user, resetToken}) => {
  const resetUrl = generateUrl({
    path: 'auth/reset',
    locale: defaultLocale,
    params: resetToken,
  });
  await emailNotificationProcesses.resetPassword({user, resetUrl});

  return resetUrl;
};
