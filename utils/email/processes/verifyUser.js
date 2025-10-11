const sendEmail = require('../send');

module.exports = async ({user, verifyUrl}) => {
  const {email, firstName, lastName} = user;
  const name = `${firstName} ${lastName}`;

  const config = {
    templateName: 'verifyUser', // template file name in specific folder
    data: {name},
    hasLink: true,
    link: {
      url: verifyUrl,
      label: verifyUrl,
    },
    title: 'User Verification',
  };

  await sendEmail({
    to: email,
    subject: 'User Verification',
    templateConfig: config,
  });
};
