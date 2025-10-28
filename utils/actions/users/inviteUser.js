const emailNotificationProcesses = require('../../email/processes');
const {generateUrl} = require('../../general');

module.exports = async ({user, locale, token}) => {
  const url = generateUrl({
    path: 'auth/verify-user',
    locale,
    params: token,
  });
  await emailNotificationProcesses.inviteUser({user, url});
};
