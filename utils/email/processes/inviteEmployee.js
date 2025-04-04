const sendEmail = require('../send');
const {
  defaultEmailName,
  defaultEmailAddress,
  sendGridInviteManagerTemplateId,
} = require('../../../constants/email');

module.exports = async ({user, url}) => {
  const {email, firstName, lastName} = user;
  const name = `${firstName} ${lastName}`;

  const to = {email, name};
  const from = {email: defaultEmailAddress, name: defaultEmailName};
  const templateId = sendGridInviteManagerTemplateId;
  const dynamic_template_data = {name, url};

  await sendEmail({to, from, templateId, dynamic_template_data});
};
