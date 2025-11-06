const {
  SWAGGER_SECURITY_SCHEMES,
  SWAGGER_PLATFORM_HEADER_REF,
  DEFAULT_CONTENT_TYPE,
  DEFAULT_SCHEMA_TYPE,
} = require('../constants/generalConstant');

/**
 * Builds a Swagger-compatible requestBody object.
 *
 * @param {Object} requestBody - Object containing requestBodyFields and required fields.
 * @param {Object} requestBody.requestBodyFields - Field definitions.
 * @param {Array<string>} [requestBody.required=[]] - List of required field names.
 * @param {string} [requestBody.schemaType='object'] - Schema type (e.g. 'object', 'array').
 * @param {string} [requestBody.contentType='application/json'] - Content type of the request.
 * @returns {Object} Swagger requestBody object.
 *
 * @example
 * buildRequestBody({
 *   requestBody: {
 *     requestBodyFields: {
 *       email: { type: 'string', example: 'user@example.com' },
 *       password: { type: 'string', example: '123456' },
 *     },
 *     required: ['email', 'password'],
 *     contentType: 'application/json',
 *     schemaType: 'object',
 *   },
 * });
 */
const buildRequestBody = ({requestBody}) => {
  const {
    requestBodyFields,
    required = [],
    schemaType = DEFAULT_SCHEMA_TYPE,
    contentType = DEFAULT_CONTENT_TYPE,
  } = requestBody;

  return {
    required: true,
    content: {
      [contentType]: {
        schema: {
          type: schemaType,
          properties: requestBodyFields,
          ...(required.length > 0 ? {required} : {}),
        },
      },
    },
  };
};

/**
 * Builds Swagger-compatible response definitions for API documentation.
 *
 * @param {Object} params - The parameters object.
 * @param {Object} params.responses - Response definitions keyed by HTTP status code.
 * Each response entry describes what the API returns for that status.
 *
 * @param {string} [params.contentType='application/json'] - The content type for all responses (default: application/json).
 *
 * @returns {Object} Swagger-compatible `responses` object suitable for inclusion in API docs.
 *
 * @example
 * buildResponses({
 *   responses: {
 *     200: {
 *       description: 'Successful operation',
 *       statusCode: { description: 'HTTP status code'},
 *       message: { description: 'Success message', example: 'User created successfully' },
 *       body: {
 *         description: 'Main response body',
 *         type: 'object',
 *         properties: {
 *           id: { type: 'string', example: '123abc' },
 *           name: { type: 'string', example: 'John Doe' },
 *         },
 *       },
 *     },
 *     400: {
 *       description: 'Bad Request',
 *       statusCode: { description: 'HTTP status code'},
 *       message: { description: 'Error message', example: 'Invalid input' },
 *     },
 *   },
 * });
 */
const buildResponses = ({responses}) => {
  const {contentType = DEFAULT_CONTENT_TYPE} = responses;

  const built = {};

  for (const [statusCode, responseDefinition] of Object.entries(responses)) {
    const {
      description,
      message,
      body,
      statusCode: statusField,
    } = responseDefinition;

    const properties = {
      statusCode: {
        type: 'integer',
        description: statusField?.description || 'HTTP status code',
        example: statusCode,
      },

      ...(message && {
        message: {
          type: 'string',
          description: message.description || 'Response message',
          example: message.example,
        },
      }),
      ...(body && {
        body: {
          type: body.type || DEFAULT_SCHEMA_TYPE,
          description: body.description || 'Response body',
          ...(body.properties ? {properties: body.properties} : {}),
        },
      }),
    };

    built[statusCode] = {
      description: description || '',
      content: {
        [contentType]: {
          schema: {
            type: 'object',
            properties,
          },
        },
      },
    };
  }

  return built;
};

/**
 * Builds the Swagger documentation object for a given endpoint.
 *
 * @param {Object} options - Options describing the endpoint.
 * @param {Array<string>} [options.tags] - Tags categorizing the endpoint.
 * @param {string} [options.summary] - A short summary for the endpoint.
 * @param {string} [options.description] - A detailed description for the endpoint.
 * @param {Object} [options.requestBody] - Contains requestBodyFields, required, schemaType, and contentType.
 * @param {Object} [options.responses] - Simple responses definition (converted internally to Swagger format).
 * @param {boolean} [options.isAuthorizedEndpoint=true] - Whether the endpoint requires authorization.
 * @param {Array<Object>} [options.parameters=[]] - Additional Swagger parameters.
 * @returns {Object} Swagger schema definition for the HTTP method.
 */
const createSwaggerDocs = ({
  tags,
  summary,
  description,
  requestBody,
  responses,
  isAuthorizedEndpoint = true,
  parameters = [],
}) => {
  const doc = {
    parameters: [...parameters, SWAGGER_PLATFORM_HEADER_REF],
  };
  if (tags) doc.tags = tags;

  if (summary) doc.summary = summary;

  if (description) doc.description = description;

  // 🔐 Handle authorization/security
  if (isAuthorizedEndpoint) doc.security = SWAGGER_SECURITY_SCHEMES;

  // 🧩 Handle requestBody if provided
  if (requestBody) doc.requestBody = buildRequestBody({requestBody});

  // 💡 Use buildResponses automatically
  if (responses) doc.responses = buildResponses({responses});

  return doc;
};

module.exports = {
  createSwaggerDocs,
};
