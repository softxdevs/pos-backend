const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');
const swaggerConstants = require('./constants/swaggerConstants');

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
          bearerAuth: {
            type: 'http',
            scheme: 'bearer',
            bearerFormat: 'JWT', // Optional, used for documentation
          },
        },
    },
  },
  apis: ['./routes/*.js'],
};

const specs = swaggerJsdoc(options);

module.exports = (app) => {
  app.use(`${swaggerConstants.apiPrefix}api-docs`, swaggerUi.serve, swaggerUi.setup(specs));  
};