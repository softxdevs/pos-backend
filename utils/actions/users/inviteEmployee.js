const config = require('config');
const emailNotificationProcesses = require('../../email/processes');

module.exports = async ({user}) => {
  const domain = config.get('frontendURL');
  const url = `${domain}/auth/register/${user.invitationToken}`;
  await emailNotificationProcesses.inviteEmployee({user, url});
};
