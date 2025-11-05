const {createSwaggerDocs} = require('../../utils/swaggerUtils');

module.exports = {
  '/api/v1/entities': {
    patch: createSwaggerDocs({
      tags: ['Entities'],
      summary: 'Bulk update entities',
      description: 'Updates multiple entities at once by their IDs',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                ids: {
                  type: 'array',
                  description: 'List of entity IDs to update',
                  items: {type: 'string'},
                  example: [
                    '6718b50850537de87e6805e8',
                    '6718b50950537de87e6805e9',
                  ],
                },
                data: {
                  type: 'object',
                  description: 'Fields to update for the selected entities',
                  properties: {
                    description: {
                      type: 'string',
                      description: 'Updated description for entities',
                      example: 'Updated description for multiple entities.',
                    },
                  },
                },
              },
            },
          },
        },
      },
      responses: {
        200: {
          description: 'Entities updated successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  statusCode: {type: 'integer', example: 200},
                  message: {
                    type: 'string',
                    example: 'Entities updated successfully',
                  },
                  body: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        _id: {
                          type: 'string',
                          example: '6718b50850537de87e6805e8',
                        },
                        name: {type: 'string', example: 'Updated Entity'},
                        description: {
                          type: 'string',
                          example: 'Updated description',
                        },
                        updatedAt: {
                          type: 'string',
                          format: 'date-time',
                          example: '2023-10-31T08:52:39.018Z',
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        400: {
          description: 'Bad Request - Validation error',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  statusCode: {type: 'integer', example: 400},
                  message: {
                    type: 'string',
                    example: 'Validation failed for bulk update',
                  },
                },
              },
            },
          },
        },
        403: {
          description: 'Forbidden - User does not have access to this resource',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  statusCode: {type: 'integer', example: 403},
                  message: {type: 'string', example: 'Access denied'},
                },
              },
            },
          },
        },
        500: {
          description: 'Internal Server Error',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  statusCode: {type: 'integer', example: 500},
                  message: {type: 'string', example: 'Internal server error'},
                },
              },
            },
          },
        },
      },
    }),

    delete: createSwaggerDocs({
      tags: ['Entities'],
      summary: 'Bulk delete entities',
      description: 'Deletes multiple entities by their IDs',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                ids: {
                  type: 'array',
                  description: 'List of entity IDs to delete',
                  items: {type: 'string'},
                  example: [
                    '6718b50850537de87e6805e8',
                    '6718b50950537de87e6805e9',
                  ],
                },
              },
            },
          },
        },
      },
      responses: {
        200: {
          description: 'Entities deleted successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  statusCode: {type: 'integer', example: 200},
                  message: {
                    type: 'string',
                    example: 'Entities deleted successfully',
                  },
                  body: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        _id: {
                          type: 'string',
                          example: '6718b50850537de87e6805e8',
                        },
                        name: {type: 'string', example: 'Sample Entity'},
                      },
                    },
                  },
                },
              },
            },
          },
        },
        400: {
          description: 'Bad Request - Validation error',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  statusCode: {type: 'integer', example: 400},
                  message: {
                    type: 'string',
                    example: 'Validation failed for bulk delete',
                  },
                },
              },
            },
          },
        },
        403: {
          description: 'Forbidden - User does not have access to this resource',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  statusCode: {type: 'integer', example: 403},
                  message: {type: 'string', example: 'Access denied'},
                },
              },
            },
          },
        },
        500: {
          description: 'Internal Server Error',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  statusCode: {type: 'integer', example: 500},
                  message: {type: 'string', example: 'Internal server error'},
                },
              },
            },
          },
        },
      },
    }),
  },
};
