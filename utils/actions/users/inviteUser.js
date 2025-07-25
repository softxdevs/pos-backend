const {defaultLocale} = require('../../../constants/generalConstant');
const emailNotificationProcesses = require('../../email/processes');
const {generateUrl} = require('../../general');

module.exports = async ({user}) => {
  const url = generateUrl({
    path: 'auth/verify-user',
    locale: defaultLocale,
    params: user.invitationToken,
  });
  await emailNotificationProcesses.inviteUser({user, url});
};
