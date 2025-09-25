const fs = require('fs');
const path = require('path');

const config = require('config');
const handlebars = require('handlebars');

const defaultEmailAddress = config.get('defaultEmailAddress');
const defaultEmailName = config.get('defaultEmailName');

module.exports.renderTemplate = ({templateName, data = {}}) => {
  const filePath = path.join(
    __dirname,
    './',
    'templates',
    `${templateName}.hbs`
  );
  const templateSource = fs.readFileSync(filePath, 'utf8');
  const compiled = handlebars.compile(templateSource);

  return compiled(data);
};

module.exports.getFromContentForSendingEmail = () =>
  `${defaultEmailName} <${defaultEmailAddress}>`;
