const fs = require('fs');
const path = require('path');

const config = require('config');
const handlebars = require('handlebars');

const emailStyles = require('./templates/styles');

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

// New modular template system
module.exports.renderModularTemplate = ({
  templateName,
  data = {},
  hasLink = false,
  link = null,
  title = '',
}) => {
  // Load the specific template content
  const specificTemplatePath = path.join(
    __dirname,
    './',
    'templates',
    `${templateName}.hbs`
  );
  const specificTemplateSource = fs.readFileSync(specificTemplatePath, 'utf8');
  const specificCompiled = handlebars.compile(specificTemplateSource);

  // Render specific content with styles
  const specificContent = specificCompiled({
    ...data,
    h1Style: emailStyles.h1,
    h2Style: emailStyles.h2,
    h3Style: emailStyles.h3,
    p1Style: emailStyles.p1,
    p2Style: emailStyles.p2,
    linkStyle: emailStyles.link,
    buttonStyle: emailStyles.button,
    warningStyle: emailStyles.warning,
    successStyle: emailStyles.success,
    errorStyle: emailStyles.error,
  });

  // Choose body template based on hasLink
  const bodyTemplateName = hasLink ? 'bodyWithLink' : 'bodyWithoutLink';

  const bodyTemplatePath = path.join(
    __dirname,
    './',
    'templates',
    'components',
    `${bodyTemplateName}.hbs`
  );
  const bodyTemplateSource = fs.readFileSync(bodyTemplatePath, 'utf8');
  const bodyCompiled = handlebars.compile(bodyTemplateSource);

  // Render body template
  const bodyContent = bodyCompiled({
    content: specificContent,
    link: link,
    linkStyle: emailStyles.link,
  });

  // Load main container template
  const mainContainerPath = path.join(
    __dirname,
    './',
    'templates',
    'components',
    'mainContainer.hbs'
  );
  const mainContainerSource = fs.readFileSync(mainContainerPath, 'utf8');
  const mainContainerCompiled = handlebars.compile(mainContainerSource);

  // Render final email
  return mainContainerCompiled({
    title: title || 'Email',
    content: bodyContent,
    containerStyle: emailStyles.container,
  });
};

module.exports.getFromContentForSendingEmail = () =>
  `${defaultEmailName} <${defaultEmailAddress}>`;
