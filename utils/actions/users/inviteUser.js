const config = require('config');

const emailNotificationProcesses = require('../../email/processes');

module.exports = async ({user}) => {
  const domain = config.get('frontendURL');
  const url = `${domain}/auth/verify-user/${user.invitationToken}`; // this is the link to the frontend where the user will be redirected to verify their account
  await emailNotificationProcesses.inviteUser({user, url});
};
