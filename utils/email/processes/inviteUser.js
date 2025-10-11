const sendEmail = require('../send');

module.exports = async ({user, url}) => {
  const {email} = user;

  const config = {
    templateName: 'inviteUser', // template file name in specific folder
    data: {},
    actionButton: {
      url: url,
      label: 'Accept Invitation',
    },
    title: 'User Invitation',
  };

  await sendEmail({
    to: email,
    subject: 'User Invitation',
    templateConfig: config,
  });
};
