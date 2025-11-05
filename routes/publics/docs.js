const {
  SWAGGER_PLATFORM_HEADER_REF,
} = require('../../constants/generalConstant');

module.exports = {
  '/api/v1/public/sample': {
    post: {
      tags: ['Public'],
      summary: 'Public sample endpoint',
      description:
        'A simple public sample endpoint with access middleware applied',
      parameters: [SWAGGER_PLATFORM_HEADER_REF],
      requestBody: {
        required: false,
      },
      responses: {
        200: {
          description: 'Successful public sample response',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  message: {
                    type: 'string',
                    example: 'Public Sample',
                  },
                },
              },
            },
          },
        },
        401: {
          description: 'Unauthorized - Access denied by middleware',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  statusCode: {
                    type: 'integer',
                    example: 401,
                  },
                  message: {
                    type: 'string',
                    example: 'Unauthorized',
                  },
                },
              },
            },
          },
        },
        500: {
          description: 'Internal Server Error - An unexpected error occurred',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  statusCode: {
                    type: 'integer',
                    example: 500,
                  },
                  message: {
                    type: 'string',
                    example: 'Internal server error',
                  },
                },
              },
            },
          },
        },
      },
    },
  },
};
