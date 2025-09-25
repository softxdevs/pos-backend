const sendEmail = require('../send');

const {renderTemplate, getFromContentForSendingEmail} = require('../utils');

module.exports = async ({user, url}) => {
  const {email} = user;

  const htmlContent = renderTemplate({
    templateName: 'inviteUser', //template file name
    data: {url},
  });

  await sendEmail({
    to: email,
    subject: 'User Invitation',
    from: getFromContentForSendingEmail(),
    html: htmlContent,
  });
};
