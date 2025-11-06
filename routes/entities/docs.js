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
          message: {
            description: 'A message describing the result of the operation',
            example: 'Entities retrieved successfully',
          },
          body: {
            description: 'The main content of the response',
            type: 'object',
            properties: {
              entities: {
                type: 'array',
                description: 'List of entities',
                items: {
                  type: 'object',
                  properties: {
                    _id: {
                      type: 'string',
                      description: 'Unique identifier of the entity',
                      example: '6718b50850537de87e6805e8',
                    },
                    title: {
                      type: 'string',
                      description: 'Title of the entity',
                      example: 'Sample Entity',
                    },
                    userId: {
                      type: 'string',
                      description: 'User ID who created the entity',
                      example: '6718b50850537de87e6805e7',
                    },
                    organizationId: {
                      type: 'string',
                      description: 'Organization ID of the entity',
                      example: '6718b50850537de87e6805e6',
                    },
                  },
                },
              },
              type: {
                type: 'string',
                description: 'Type of response',
                example: 'dataRetrievedSuccessfully',
              },
            },
          },
        },
        403: {
          description: 'Forbidden - User does not have access to this resource',
          message: {
            description: 'Error message',
            example: 'Access denied',
          },
        },
        404: {
          description: 'Not Found - No entities found',
          message: {
            description: 'Error message',
            example: 'Not found',
          },
        },
        500: {
          description: 'Internal Server Error',
          message: {
            description: 'Error message',
            example: 'Internal server error',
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
          message: {
            description: 'A message describing the result of the operation',
            example: 'Entity created successfully',
          },
          body: {
            description: 'The main content of the response',
            type: 'object',
            properties: {
              entity: {
                type: 'object',
                description: 'Details of the created entity',
                properties: {
                  _id: {
                    type: 'string',
                    description: 'Unique identifier of the entity',
                    example: '6718b50850537de87e6805e8',
                  },
                  title: {
                    type: 'string',
                    description: 'Title of the entity',
                    example: 'New Entity',
                  },
                  userId: {
                    type: 'string',
                    description: 'User ID who created the entity',
                    example: '6718b50850537de87e6805e7',
                  },
                  organizationId: {
                    type: 'string',
                    description: 'Organization ID of the entity',
                    example: '6718b50850537de87e6805e6',
                  },
                },
              },
              type: {
                type: 'string',
                description: 'Type of response',
                example: 'dataSavedSuccessfully',
              },
            },
          },
        },
        400: {
          description: 'Bad Request - Validation error',
          message: {
            description: 'Error message',
            example: 'Validation failed',
          },
        },
        403: {
          description: 'Forbidden - User does not have access to this resource',
          message: {
            description: 'Error message',
            example: 'Access denied',
          },
        },
        500: {
          description: 'Internal Server Error',
          message: {
            description: 'Error message',
            example: 'Internal server error',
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
          message: {
            description: 'A message describing the result of the operation',
            example: 'Entities updated successfully',
          },
          body: {
            description: 'The main content of the response',
            type: 'object',
            properties: {
              entities: {
                type: 'array',
                description: 'List of updated entities',
                items: {
                  type: 'object',
                  description: 'Updated entity details',
                  properties: {
                    _id: {
                      type: 'string',
                      description: 'Unique identifier of the entity',
                      example: '6718b50850537de87e6805e8',
                    },
                    title: {
                      type: 'string',
                      description: 'Title of the entity',
                      example: 'Updated Entity',
                    },
                    userId: {
                      type: 'string',
                      description: 'User ID who created the entity',
                      example: '6718b50850537de87e6805e7',
                    },
                    organizationId: {
                      type: 'string',
                      description: 'Organization ID of the entity',
                      example: '6718b50850537de87e6805e6',
                    },
                  },
                },
              },
              type: {
                type: 'string',
                description: 'Type of response',
                example: 'dataUpdatedSuccessfully',
              },
            },
          },
        },
        400: {
          description: 'Bad Request - Validation error',
          message: {
            description: 'Error message',
            example: 'Validation failed for bulk update',
          },
        },
        403: {
          description: 'Forbidden - User does not have access to this resource',
          message: {
            description: 'Error message',
            example: 'Access denied',
          },
        },
        500: {
          description: 'Internal Server Error',
          message: {
            description: 'Error message',
            example: 'Internal server error',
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
          message: {
            description: 'A message describing the result of the operation',
            example: 'Entities deleted successfully',
          },
          body: {
            description: 'The main content of the response',
            type: 'object',
            properties: {
              entities: {
                type: 'array',
                description: 'List of deleted entities',
                items: {
                  type: 'object',
                  description: 'Deleted entity details',
                  properties: {
                    _id: {
                      type: 'string',
                      description: 'Unique identifier of the entity',
                      example: '6718b50850537de87e6805e8',
                    },
                    title: {
                      type: 'string',
                      description: 'Title of the entity',
                      example: 'Sample Entity',
                    },
                    userId: {
                      type: 'string',
                      description: 'User ID who created the entity',
                      example: '6718b50850537de87e6805e7',
                    },
                    organizationId: {
                      type: 'string',
                      description: 'Organization ID of the entity',
                      example: '6718b50850537de87e6805e6',
                    },
                  },
                },
              },
              type: {
                type: 'string',
                description: 'Type of response',
                example: 'dataDeletedSuccessfully',
              },
            },
          },
        },
        400: {
          description: 'Bad Request - Validation error',
          message: {
            description: 'Error message',
            example: 'Validation failed for bulk delete',
          },
        },
        403: {
          description: 'Forbidden - User does not have access to this resource',
          message: {
            description: 'Error message',
            example: 'Access denied',
          },
        },
        500: {
          description: 'Internal Server Error',
          message: {
            description: 'Error message',
            example: 'Internal server error',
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
          message: {
            description: 'A message describing the result of the operation',
            example: 'Entity updated successfully',
          },
          body: {
            description: 'The main content of the response',
            type: 'object',
            properties: {
              entity: {
                type: 'object',
                description: 'Details of the updated entity',
                properties: {
                  _id: {
                    type: 'string',
                    description: 'Unique identifier of the entity',
                    example: '6718b50850537de87e6805e8',
                  },
                  title: {
                    type: 'string',
                    description: 'Updated title of the entity',
                    example: 'Updated Entity Title',
                  },
                  userId: {
                    type: 'string',
                    description: 'User ID who created the entity',
                    example: '6718b50850537de87e6805e7',
                  },
                  organizationId: {
                    type: 'string',
                    description: 'Organization ID of the entity',
                    example: '6718b50850537de87e6805e6',
                  },
                },
              },
              type: {
                type: 'string',
                description: 'Type of response',
                example: 'dataUpdatedSuccessfully',
              },
            },
          },
        },
        400: {
          description: 'Bad Request - Invalid ID or validation error',
          message: {
            description: 'Error message',
            example: 'Validation failed',
          },
        },
        403: {
          description: 'Forbidden - User does not have access to this resource',
          message: {
            description: 'Error message',
            example: 'Access denied',
          },
        },
        404: {
          description: 'Not Found - Entity not found',
          message: {
            description: 'Error message',
            example: 'Entity not found',
          },
        },
        500: {
          description: 'Internal Server Error',
          message: {
            description: 'Error message',
            example: 'Internal server error',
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
          message: {
            description: 'A message describing the result of the operation',
            example: 'Entity deleted successfully',
          },
          body: {
            description: 'The main content of the response',
            type: 'object',
            properties: {
              entity: {
                type: 'object',
                description: 'Details of the deleted entity',
                properties: {
                  _id: {
                    type: 'string',
                    description: 'Unique identifier of the entity',
                    example: '6718b50850537de87e6805e8',
                  },
                  title: {
                    type: 'string',
                    description: 'Title of the deleted entity',
                    example: 'Deleted Entity',
                  },
                  userId: {
                    type: 'string',
                    description: 'User ID who created the entity',
                    example: '6718b50850537de87e6805e7',
                  },
                  organizationId: {
                    type: 'string',
                    description: 'Organization ID of the entity',
                    example: '6718b50850537de87e6805e6',
                  },
                },
              },
              type: {
                type: 'string',
                description: 'Type of response',
                example: 'dataDeletedSuccessfully',
              },
            },
          },
        },
        400: {
          description: 'Bad Request - Invalid ID',
          message: {
            description: 'Error message',
            example: 'Invalid entity ID',
          },
        },
        403: {
          description: 'Forbidden - User does not have access to this resource',
          message: {
            description: 'Error message',
            example: 'Access denied',
          },
        },
        404: {
          description: 'Not Found - Entity not found',
          message: {
            description: 'Error message',
            example: 'Entity not found',
          },
        },
        500: {
          description: 'Internal Server Error',
          message: {
            description: 'Error message',
            example: 'Internal server error',
          },
        },
      },
    }),
  },
};
