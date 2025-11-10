module.exports = {
  projectTitle: 'Backend Boilerplate',
  projectDescription: 'A boilerplate for backend development',
  projectVersion: '1.0.0',
  openapiVersion: '3.0.0',
  apiPrefix: '/api/v1/',
  SWAGGER_PLATFORM_HEADER_REF: {
    $ref: '#/components/parameters/platformHeader',
  },
  SWAGGER_SECURITY_SCHEMES: [{cookieAuth: []}, {bearerAuth: []}],
};
