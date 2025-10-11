const fs = require('fs');
const path = require('path');

const config = require('config');
const handlebars = require('handlebars');

const emailStyles = require('./templates/styles');

const defaultEmailAddress = config.get('defaultEmailAddress');
const defaultEmailName = config.get('defaultEmailName');

// Cache the style mapping to avoid recreating it on every render
const styleMapping = Object.keys(emailStyles).reduce((styleObj, key) => {
  styleObj[`${key}Style`] = emailStyles[key];

  return styleObj;
}, {});

// Utility function to load and compile handlebars templates
const loadAndCompileTemplate = ({templatePath}) => {
  const templateSource = fs.readFileSync(templatePath, 'utf8');

  return handlebars.compile(templateSource);
};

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
  actionButton = null,
  title = '',
}) => {
  // Load the specific template content
  const specificTemplatePath = path.join(
    __dirname,
    './',
    'templates',
    `${templateName}.hbs`
  );

  const specificCompiled = loadAndCompileTemplate({
    templatePath: specificTemplatePath,
  });

  // Automatically include all styles from emailStyles
  // This spreads all styles (h1Style, h2Style, h3Style, h4Style, etc.) automatically
  const specificContent = specificCompiled({
    ...data,
    ...styleMapping,
    actionButton,
  });

  // Choose body template based on actionButton
  const bodyTemplateName = actionButton ? 'bodyWithLink' : 'bodyWithoutLink';

  const bodyTemplatePath = path.join(
    __dirname,
    './',
    'templates',
    'components',
    `${bodyTemplateName}.hbs`
  );

  const bodyCompiled = loadAndCompileTemplate({
    templatePath: bodyTemplatePath,
  });

  // Render body template
  const bodyContent = bodyCompiled({
    content: specificContent,
    link: actionButton, // Keep as 'link' for backward compatibility with body templates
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

  const mainContainerCompiled = loadAndCompileTemplate({
    templatePath: mainContainerPath,
  });

  // Render final email
  return mainContainerCompiled({
    title: title || 'Email',
    content: bodyContent,
    containerStyle: emailStyles.container,
  });
};

module.exports.getFromContentForSendingEmail = () =>
  `${defaultEmailName} <${defaultEmailAddress}>`;
