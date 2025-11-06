const {createSwaggerDocs} = require('../../utils/swaggerUtils');

module.exports = {
  '/api/v1/entities': {
    get: createSwaggerDocs({
      tags: ['Entities'],
      summary: 'Get all entities',
      description:
        'Retrieves a list of all entities including soft-deleted ones',
      responses: {
        200: {
          description: 'Entities retrieved successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  statusCode: {type: 'integer', example: 200},
                  message: {
                    type: 'string',
                    example: 'Entities retrieved successfully',
                  },
                  body: {
                    type: 'object',
                    properties: {
                      entities: {
                        type: 'array',
                        items: {
                          type: 'object',
                          properties: {
                            _id: {
                              type: 'string',
                              example: '6718b50850537de87e6805e8',
                            },
                            title: {
                              type: 'string',
                              example: 'Sample Entity',
                            },
                            userId: {
                              type: 'string',
                              example: '6718b50850537de87e6805e7',
                            },
                            organizationId: {
                              type: 'string',
                              example: '6718b50850537de87e6805e6',
                            },
                            createdAt: {
                              type: 'string',
                              format: 'date-time',
                              example: '2023-10-31T08:52:39.018Z',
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
        404: {
          description: 'Not Found - No entities found',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  statusCode: {type: 'integer', example: 404},
                  message: {type: 'string', example: 'Not found'},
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

    post: createSwaggerDocs({
      tags: ['Entities'],
      summary: 'Create a new entity',
      description:
        'Creates a new entity and updates permissions for non-admin users',
      requestBody: {
        requestBodyFields: {
          title: {
            type: 'string',
            description: 'Title of the entity',
            example: 'New Entity',
          },
        },
        required: ['title'],
      },
      responses: {
        200: {
          description: 'Entity created successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  statusCode: {type: 'integer', example: 200},
                  message: {
                    type: 'string',
                    example: 'Entity created successfully',
                  },
                  body: {
                    type: 'object',
                    properties: {
                      entity: {
                        type: 'object',
                        properties: {
                          _id: {
                            type: 'string',
                            example: '6718b50850537de87e6805e8',
                          },
                          title: {
                            type: 'string',
                            example: 'New Entity',
                          },
                          userId: {
                            type: 'string',
                            example: '6718b50850537de87e6805e7',
                          },
                          organizationId: {
                            type: 'string',
                            example: '6718b50850537de87e6805e6',
                          },
                          createdAt: {
                            type: 'string',
                            format: 'date-time',
                            example: '2023-10-31T08:52:39.018Z',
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
                    example: 'Validation failed',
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

    patch: createSwaggerDocs({
      tags: ['Entities'],
      summary: 'Bulk update entities',
      description: 'Updates multiple entities at once by their IDs',
      requestBody: {
        requestBodyFields: {
          ids: {
            type: 'array',
            description: 'List of entity IDs to update',
            items: {type: 'string'},
            example: ['6718b50850537de87e6805e8', '6718b50950537de87e6805e9'],
          },
          data: {
            type: 'object',
            description: 'Fields to update for the selected entities',
            properties: {
              title: {
                type: 'string',
                description: 'Updated title for entities',
                example: 'Updated title for multiple entities.',
              },
            },
          },
        },
        required: ['ids', 'data'],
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
        requestBodyFields: {
          ids: {
            type: 'array',
            description: 'List of entity IDs to delete',
            items: {type: 'string'},
            example: ['6718b50850537de87e6805e8', '6718b50950537de87e6805e9'],
          },
        },
        required: ['ids'],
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
  '/api/v1/entities/{_id}': {
    patch: createSwaggerDocs({
      tags: ['Entities'],
      summary: 'Update entity by ID',
      description: 'Updates a single entity by its ID',
      parameters: [
        {
          in: 'path',
          name: '_id',
          required: true,
          schema: {type: 'string'},
          description: 'The unique ID of the entity to update',
        },
      ],
      requestBody: {
        requestBodyFields: {
          title: {
            type: 'string',
            description: 'Updated title for the entity',
            example: 'Updated Entity Title',
          },
        },
        required: ['title'],
      },
      responses: {
        200: {
          description: 'Entity updated successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  statusCode: {type: 'integer', example: 200},
                  message: {
                    type: 'string',
                    example: 'Entity updated successfully',
                  },
                  body: {
                    type: 'object',
                    properties: {
                      entity: {
                        type: 'object',
                        properties: {
                          _id: {
                            type: 'string',
                            example: '6718b50850537de87e6805e8',
                          },
                          title: {
                            type: 'string',
                            example: 'Updated Entity Title',
                          },
                          userId: {
                            type: 'string',
                            example: '6718b50850537de87e6805e7',
                          },
                          organizationId: {
                            type: 'string',
                            example: '6718b50850537de87e6805e6',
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
        },
        400: {
          description: 'Bad Request - Invalid ID or validation error',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  statusCode: {type: 'integer', example: 400},
                  message: {
                    type: 'string',
                    example: 'Validation failed',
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
        404: {
          description: 'Not Found - Entity not found',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  statusCode: {type: 'integer', example: 404},
                  message: {type: 'string', example: 'Entity not found'},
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
      summary: 'Delete entity by ID',
      description:
        'Permanently deletes a single entity by its ID (hard delete)',
      parameters: [
        {
          in: 'path',
          name: '_id',
          required: true,
          schema: {type: 'string'},
          description: 'The unique ID of the entity to delete',
        },
      ],
      responses: {
        200: {
          description: 'Entity deleted successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  statusCode: {type: 'integer', example: 200},
                  message: {
                    type: 'string',
                    example: 'Entity deleted successfully',
                  },
                  body: {
                    type: 'object',
                    properties: {
                      entity: {
                        type: 'object',
                        properties: {
                          _id: {
                            type: 'string',
                            example: '6718b50850537de87e6805e8',
                          },
                          title: {
                            type: 'string',
                            example: 'Deleted Entity',
                          },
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
          description: 'Bad Request - Invalid ID',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  statusCode: {type: 'integer', example: 400},
                  message: {
                    type: 'string',
                    example: 'Invalid entity ID',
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
        404: {
          description: 'Not Found - Entity not found',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  statusCode: {type: 'integer', example: 404},
                  message: {type: 'string', example: 'Entity not found'},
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
