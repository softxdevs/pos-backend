const sendEmail = require('../send');

const {renderModularTemplate} = require('../utils');

module.exports = async ({user, resetUrl}) => {
  const {email, firstName, lastName} = user;
  const name = `${firstName} ${lastName}`;

  const htmlContent = renderModularTemplate({
    templateName: 'resetPassword', // template file name in specific folder
    data: {name},
    hasLink: true,
    link: {
      url: resetUrl,
      label: resetUrl,
    },
    title: 'Reset Password',
  });

  await sendEmail({
    to: email,
    subject: 'Reset Password',
    html: htmlContent,
  });
};
