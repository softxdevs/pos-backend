const {
  SWAGGER_SECURITY_SCHEMES,
  SWAGGER_PLATFORM_HEADER_REF,
} = require('../constants/generalConstant');

/**
 * Builds the Swagger documentation object for a given endpoint.
 *
 * @param {Object} options - Options describing the endpoint.
 * @param {Array<string>} [options.tags] - Tags categorizing the endpoint.
 * @param {string} [options.summary] - A short summary for the endpoint.
 * @param {string} [options.description] - A detailed description for the endpoint.
 * @param {Object} [options.requestBody] - Swagger requestBody definition.
 * @param {Object} [options.responses] - Swagger responses definition.
 * @param {boolean} [options.isAuthorizedEndpoint=true] - Whether the endpoint requires authorization using the default security scheme.
 * @param {Array<Object>} [options.parameters=[]] - Additional Swagger parameters to include before the platform header.
 * @param {Array<Object>} [options.securitySchemes=[]] - Custom security schemes to override the default ones if `isAuthorizedEndpoint` is false.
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
  securitySchemes = [],
}) => {
  const doc = {
    parameters: [...parameters, SWAGGER_PLATFORM_HEADER_REF],
  };
  if (tags) doc.tags = tags;

  if (summary) doc.summary = summary;

  if (description) doc.description = description;

  if (isAuthorizedEndpoint) doc.security = SWAGGER_SECURITY_SCHEMES;
  else if (securitySchemes.length > 0) doc.security = securitySchemes;

  if (requestBody) doc.requestBody = requestBody;

  if (responses) doc.responses = responses;

  return doc;
};

module.exports = {
  createSwaggerDocs,
};
