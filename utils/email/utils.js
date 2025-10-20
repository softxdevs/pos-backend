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
const loadAndCompileTemplate = ({templateName, subFolder = ''}) => {
  // Build path from templateName and optional subFolder
  const pathSegments = [__dirname, './', 'templates'];
  if (subFolder) {
    pathSegments.push(subFolder);
  }
  pathSegments.push(`${templateName}.hbs`);
  const fullPath = path.join(...pathSegments);

  const templateSource = fs.readFileSync(fullPath, 'utf8');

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
  const specificCompiled = loadAndCompileTemplate({
    templateName,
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

  const bodyCompiled = loadAndCompileTemplate({
    templateName: bodyTemplateName,
    subFolder: 'components',
  });

  // Render body template
  const bodyContent = bodyCompiled({
    content: specificContent,
    link: actionButton, // Keep as 'link' for backward compatibility with body templates
    linkStyle: emailStyles.link,
  });

  // Load main container template
  const mainContainerCompiled = loadAndCompileTemplate({
    templateName: 'mainContainer',
    subFolder: 'components',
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
