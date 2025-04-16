const sendEmail = require('../send');

const {
  DEFAULT_EMAIL_ADDRESS,
  DEFAULT_EMAIL_NAME,
  SENDGRID_INVITE_EMPLOYEE_TEMPLATE_ID,
} = require('../../../constants/email');

module.exports = async ({employee, url}) => {
  const {email, firstName, lastName} = employee;
  const name = `${firstName} ${lastName}`;

  const to = {email, name};
  const from = {email: DEFAULT_EMAIL_ADDRESS, name: DEFAULT_EMAIL_NAME};
  const templateId = SENDGRID_INVITE_EMPLOYEE_TEMPLATE_ID;
  const dynamic_template_data = {name, url};

  await sendEmail({to, from, templateId, dynamic_template_data});
};
