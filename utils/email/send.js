const config = require('config');
const {Resend} = require('resend');

const {
  getFromContentForSendingEmail,
  renderModularTemplate,
} = require('./utils');

const {logger} = require('../../middleware');

const resendAPIKey = config.get('resendAPIKey');
const resend = new Resend(resendAPIKey);

module.exports = async ({to, subject, templateConfig, attachments = []}) => {
  //  This will be uncommented in the case of having auto reminders to prevent wasting balances on unncessary emails
  //  Currently we don't send auto emails, so sending emails is necessary for testing and development purposes
  // if (config.get('env') !== config.get('envVariables.prod')) return;

  const html = renderModularTemplate(templateConfig);

  const msg = {to, from: getFromContentForSendingEmail(), subject, html};

  if (attachments.length > 0) {
    msg.attachments = attachments;
  }

  try {
    const response = await resend.emails.send(msg);

    if (response.error) {
      throw new Error(response.error.message || response.error.error);
    }
  } catch (error) {
    logger.error(error);
  }
};
