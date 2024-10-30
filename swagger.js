const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');
const swaggerConstants = require('./constants/swaggerConstants');
const config = require('config');

const options = {
  definition: {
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
          name: config.get('tokenVariable'),
        },
      },
    },
    security: [
      {
        cookieAuth: [],
      },
    ],
  },
  apis: ['./routes/*.js'],
};

const specs = swaggerJsdoc(options);

module.exports = (app) => {
  app.use(`${swaggerConstants.apiPrefix}api-docs`, swaggerUi.serve, swaggerUi.setup(specs));
};