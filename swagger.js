const fs = require('fs');
const path = require('path');

const swaggerConstants = require('./constants/swaggerConstants');
const {getTokenHeaderName} = require('./utils/getTokenHeaderUtils');

function loadSwaggerDocs() {
  const routesDir = path.join(__dirname, 'routes');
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
      },
    },
    security: [
      {
        cookieAuth: [],
      },
    ],
    paths,
  };
}

module.exports = loadSwaggerDocs;
