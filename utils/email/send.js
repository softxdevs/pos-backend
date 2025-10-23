const emailQueue = require('./emailQueue');

const {
  getFromContentForSendingEmail,
  renderModularTemplate,
} = require('./utils');

const {logger} = require('../../middleware');

module.exports = async ({to, subject, templateConfig, attachments = []}) => {
  //  This will be uncommented in the case of having auto reminders to prevent wasting balances on unncessary emails
  //  Currently we don't send auto emails, so sending emails is necessary for testing and development purposes
  // if (config.get('env') !== config.get('envVariables.prod')) return;

  const html = renderModularTemplate(templateConfig);

  const emailData = {to, from: getFromContentForSendingEmail(), subject, html};

  if (attachments.length > 0) {
    emailData.attachments = attachments;
  }

  try {
    return await emailQueue.add({emailData});
  } catch (error) {
    logger.error(error);
  }
};
