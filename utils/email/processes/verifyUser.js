const sendEmail = require('../send');

const {renderTemplate, getFromContentForSendingEmail} = require('../utils');

module.exports = async ({user, verifyUrl}) => {
  const {email, firstName, lastName} = user;
  const name = `${firstName} ${lastName}`;

  const htmlContent = renderTemplate({
    templateName: 'verifyUser', //template file name
    data: {name, verifyUrl},
  });

  await sendEmail({
    to: email,
    subject: 'User Verification',
    from: getFromContentForSendingEmail(),
    html: htmlContent,
  });
};
