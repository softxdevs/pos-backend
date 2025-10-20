const sendEmail = require('../send');

module.exports = async ({user, resetUrl}) => {
  const {email, firstName, lastName} = user;
  const name = `${firstName} ${lastName}`;

  const config = {
    templateName: 'resetPassword', // template file name in specific folder
    data: {name},
    actionButton: {
      url: resetUrl,
      label: 'Reset Password',
    },
    title: 'Reset Password',
  };

  await sendEmail({
    to: email,
    subject: 'Reset Password',
    templateConfig: config,
  });
};
