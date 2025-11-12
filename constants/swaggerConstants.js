const PROJECT_TITLE = 'Backend Boilerplate';
const PROJECT_DESCRIPTION = 'A boilerplate for backend development';
const PROJECT_VERSION = '1.0.0';
const OPENAPI_VERSION = '3.0.0';
const API_PREFIX = '/api/v1/';
const JSON_CONTENT_TYPE = 'application/json';
const OBJECT_SCHEMA_TYPE = 'object';

const SWAGGER_PLATFORM_HEADER_REF = {
  $ref: '#/components/parameters/platformHeader',
};

const SWAGGER_SECURITY_SCHEMES = [{cookieAuth: []}, {bearerAuth: []}];

module.exports = {
  PROJECT_TITLE,
  PROJECT_DESCRIPTION,
  PROJECT_VERSION,
  OPENAPI_VERSION,
  API_PREFIX,
  JSON_CONTENT_TYPE,
  OBJECT_SCHEMA_TYPE,
  SWAGGER_PLATFORM_HEADER_REF,
  SWAGGER_SECURITY_SCHEMES,
};
