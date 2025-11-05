const fs = require('fs');
const path = require('path');

const config = require('config');

const {
  PLATFORMS,
  SWAGGER_SECURITY_SCHEMES,
} = require('./constants/generalConstant');
const swaggerConstants = require('./constants/swaggerConstants');
const {getValuesFromObj} = require('./utils');
const {getTokenHeaderName} = require('./utils/getTokenHeaderUtils');

const platformHeader = config.get('platformHeader');

function loadSwaggerDocs() {
  const routesDir = path.join(__dirname, 'routes');
  const platformsList = getValuesFromObj({obj: PLATFORMS, key: 'value'});
  let paths = {};

  fs.readdirSync(routesDir).forEach((folder) => {
    const docPath = path.join(routesDir, folder, 'docs.js');
    if (fs.existsSync(docPath)) {
      const doc = require(docPath);
      paths = {...paths, ...doc};
    }
  });

  return {
    openapi: swaggerConstants.openapiVersion,
    info: {
      title: swaggerConstants.projectTitle,
      version: swaggerConstants.projectVersion,
      description: swaggerConstants.projectDescription,
    },
    components: {
      securitySchemes: {
        cookieAuth: {
          type: 'apiKey',
          in: 'cookie',
          name: getTokenHeaderName(),
        },
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Enter your JWT token',
        },
      },
      parameters: {
        platformHeader: {
          name: platformHeader,
          in: 'header',
          description: "Platform type (e.g., 'web', 'mobile')",
          required: false,
          schema: {
            type: 'string',
            enum: platformsList,
            default: PLATFORMS.web.value,
          },
        },
      },
    },
    security: SWAGGER_SECURITY_SCHEMES,
    paths,
  };
}

module.exports = loadSwaggerDocs;
