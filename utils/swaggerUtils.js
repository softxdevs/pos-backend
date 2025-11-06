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
 * Builds the Swagger documentation object for a given endpoint.
 *
 * @param {Object} options - Options describing the endpoint.
 * @param {Array<string>} [options.tags] - Tags categorizing the endpoint.
 * @param {string} [options.summary] - A short summary for the endpoint.
 * @param {string} [options.description] - A detailed description for the endpoint.
 * @param {Object} [options.requestBody] - Contains requestBodyFields, required, schemaType, and contentType.
 * @param {Object} [options.responses] - Swagger responses definition.
 * @param {boolean} [options.isAuthorizedEndpoint=true] - Whether the endpoint requires authorization using the default security scheme.
 * @param {Array<Object>} [options.parameters=[]] - Additional Swagger parameters to include before the platform header.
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

  if (responses) doc.responses = responses;

  return doc;
};

module.exports = {
  createSwaggerDocs,
};
