const {defaultLocale} = require('../../../constants/generalConstant');
const emailNotificationProcesses = require('../../email/processes');
const {generateUrl} = require('../../general');

module.exports = async ({user}) => {
  const verifyUrl = generateUrl({
    path: 'auth/verify',
    locale: defaultLocale,
    params: user.verificationToken,
  });
  await emailNotificationProcesses.verifyUser({user, verifyUrl});
};
