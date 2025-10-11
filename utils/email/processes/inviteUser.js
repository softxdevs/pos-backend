const sendEmail = require('../send');

module.exports = async ({user, url}) => {
  const {email} = user;

  const config = {
    templateName: 'inviteUser', // template file name in specific folder
    data: {},
    hasLink: true,
    link: {
      url: url,
      label: url,
    },
    title: 'User Invitation',
  };

  await sendEmail({
    to: email,
    subject: 'User Invitation',
    templateConfig: config,
  });
};
