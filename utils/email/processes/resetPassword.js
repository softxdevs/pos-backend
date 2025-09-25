const sendEmail = require('../send');

const {renderTemplate, getFromContentForSendingEmail} = require('../utils');

module.exports = async ({user, resetUrl}) => {
  const {email, firstName, lastName} = user;
  const name = `${firstName} ${lastName}`;

  const htmlContent = renderTemplate({
    templateName: 'resetPassword', // template file name
    data: {name, resetUrl},
  });

  await sendEmail({
    to: email,
    subject: 'Reset Password',
    from: getFromContentForSendingEmail(),
    html: htmlContent,
  });
};
