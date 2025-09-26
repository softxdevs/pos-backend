const sendEmail = require('../send');

const {renderModularTemplate} = require('../utils');

module.exports = async ({user, url}) => {
  const {email} = user;

  const htmlContent = renderModularTemplate({
    templateName: 'inviteUser', // template file name in specific folder
    data: {},
    hasLink: true,
    link: {
      url: url,
      label: url,
    },
    title: 'User Invitation',
  });

  await sendEmail({
    to: email,
    subject: 'User Invitation',
    html: htmlContent,
  });
};
