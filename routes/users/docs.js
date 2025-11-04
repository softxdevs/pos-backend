const {
  SWAGGER_SECURITY_SCHEMES,
  SWAGGER_PLATFORM_HEADER_REF,
} = require('../../constants/generalConstant');

module.exports = {
  '/api/v1/users/me': {
    get: {
      tags: ['Users'],
      summary: 'Get logged-in user info',
      description: 'Returns the information of the logged-in user',
      security: SWAGGER_SECURITY_SCHEMES,
      parameters: [SWAGGER_PLATFORM_HEADER_REF],
      responses: {
        200: {
          description: 'User information retrieved successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  statusCode: {
                    type: 'integer',
                    description: 'HTTP status code of the response',
                    example: 200,
                  },
                  message: {
                    type: 'string',
                    description:
                      'A message describing the result of the operation',
                    example: 'User info retrieved successfully',
                  },
                  body: {
                    type: 'object',
                    description: 'The main content of the response',
                    properties: {
                      user: {
                        type: 'object',
                        description: 'Details of the logged-in user',
                        properties: {
                          _id: {
                            type: 'string',
                            description: 'Unique identifier of the user',
                            example: '6718b50850537de87e6805e8',
                          },
                          firstName: {
                            type: 'string',
                            description: 'First name of the user',
                            example: 'Awais',
                          },
                          lastName: {
                            type: 'string',
                            description: 'Last name of the user',
                            example: 'Tahir',
                          },
                          email: {
                            type: 'string',
                            description: 'Email address of the user',
                            example: 'awais.tahir+1@desolint.com',
                          },
                          role: {
                            type: 'string',
                            description: 'Role of the user',
                            example: 'admin',
                          },
                          isVerified: {
                            type: 'boolean',
                            description:
                              "Indicates whether the user's email is verified",
                            example: true,
                          },
                          organizationId: {
                            type: 'string',
                            description:
                              "Unique identifier of the user's organization",
                            example: '6718b50850537de87e6805e8',
                          },
                        },
                      },
                      type: {
                        type: 'string',
                        description: 'Type of response',
                        example: 'USER_INFO_RETRIEVED_SUCCESSFULLY',
                      },
                    },
                  },
                },
              },
            },
          },
        },
        401: {
          description:
            'Unauthorized - Authentication is required or has failed',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  statusCode: {
                    type: 'integer',
                    description: 'HTTP status code of the response',
                    example: 401,
                  },
                  message: {
                    type: 'string',
                    description: 'Error message',
                    example: 'Unauthorized - Invalid or missing token',
                  },
                },
              },
            },
          },
        },
        403: {
          description:
            'Forbidden - The user does not have access to this resource',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  statusCode: {
                    type: 'integer',
                    description: 'HTTP status code of the response',
                    example: 403,
                  },
                  message: {
                    type: 'string',
                    description: 'Error message',
                    example: 'Forbidden - Access denied',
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
                    description: 'HTTP status code of the response',
                    example: 500,
                  },
                  message: {
                    type: 'string',
                    description: 'Error message',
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
  '/api/v1/users/login': {
    post: {
      tags: ['Users'],
      summary: 'Login user',
      description: 'Logs in a user with email and password',
      parameters: [SWAGGER_PLATFORM_HEADER_REF],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                token: {
                  type: 'string',
                  description: "User's login token",
                  example: 'yourtoken123',
                },
                emailOtp: {
                  type: 'string',
                  description: "User's email OTP",
                  example: '11111111',
                },
                phoneOtp: {
                  type: 'string',
                  description: "User's phone OTP",
                  example: '11111111',
                },
                email: {
                  type: 'string',
                  description: "User's email",
                  example: 'awais.tahir@desolint.com',
                },
                password: {
                  type: 'string',
                  description: "User's password",
                  example: 'yourpassword123',
                },
              },
              required: ['email', 'password'],
            },
          },
        },
      },
      responses: {
        200: {
          description: 'Successful login',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  statusCode: {
                    type: 'integer',
                    description: 'HTTP status code of the response',
                    example: 200,
                  },
                  message: {
                    type: 'string',
                    description:
                      'A message describing the result of the operation',
                    example: 'User logged in successfully',
                  },
                  body: {
                    type: 'object',
                    description: 'The main content of the response',
                    properties: {
                      user: {
                        type: 'object',
                        description: 'Details of the logged-in user',
                        properties: {
                          _id: {
                            type: 'string',
                            description: 'Unique identifier of the user',
                            example: '6718b50850537de87e6805e8',
                          },
                          firstName: {
                            type: 'string',
                            description: 'First name of the user',
                            example: 'Awais',
                          },
                          lastName: {
                            type: 'string',
                            description: 'Last name of the user',
                            example: 'Tahir',
                          },
                          email: {
                            type: 'string',
                            description: 'Email address of the user',
                            example: 'awais.tahir@desolint.com',
                          },
                          role: {
                            type: 'string',
                            description: 'Role of the user',
                            example: 'admin',
                          },
                          isVerified: {
                            type: 'boolean',
                            description:
                              "Indicates whether the user's email is verified",
                            example: true,
                          },
                        },
                      },
                      type: {
                        type: 'string',
                        description: 'Type of response',
                        example: 'USER_LOGGED_IN_SUCCESSFULLY',
                      },
                    },
                  },
                },
              },
            },
          },
        },
        400: {
          description: 'Bad Request - Invalid email or password format',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  statusCode: {
                    type: 'integer',
                    description: 'HTTP status code of the response',
                    example: 400,
                  },
                  message: {
                    type: 'string',
                    description: 'Error message',
                    example: 'Invalid email or password format',
                  },
                },
              },
            },
          },
        },
        401: {
          description: 'Unauthorized - Wrong email or password',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  statusCode: {
                    type: 'integer',
                    description: 'HTTP status code of the response',
                    example: 401,
                  },
                  message: {
                    type: 'string',
                    description: 'Error message',
                    example: 'Wrong email or password',
                  },
                },
              },
            },
          },
        },
        403: {
          description: 'Forbidden - User not verified',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  statusCode: {
                    type: 'integer',
                    description: 'HTTP status code of the response',
                    example: 403,
                  },
                  message: {
                    type: 'string',
                    description: 'Error message',
                    example: 'User is not verified',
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
                    description: 'HTTP status code of the response',
                    example: 500,
                  },
                  message: {
                    type: 'string',
                    description: 'Error message',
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
  '/api/v1/users/otp/regenerate/public': {
    post: {
      tags: ['Users'],
      summary: 'Regenerate OTP',
      description: 'Regenerates the OTP for the user',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                token: {
                  type: 'string',
                  description: "User's login token",
                  example: 'yourtoken123',
                },
              },
              required: ['token'],
            },
          },
        },
      },
      responses: {
        200: {
          description: 'OTP regenerated successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  message: {
                    type: 'string',
                    description:
                      'A message describing the result of the operation',
                    example: 'OTP regenerated successfully',
                  },
                  statusCode: {
                    type: 'integer',
                    description: 'HTTP status code of the response',
                    example: 200,
                  },
                  body: {
                    type: 'object',
                    description: 'The main content of the response',
                    properties: {
                      type: {
                        type: 'string',
                        description: 'Type of response',
                        example: 'OTP_RESENT_SUCCESSFULLY',
                      },
                    },
                  },
                },
              },
            },
          },
        },
        400: {
          description: 'Bad Request - Invalid or malformed token',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  statusCode: {
                    type: 'integer',
                    description: 'HTTP status code of the response',
                    example: 400,
                  },
                },
              },
            },
          },
        },
        403: {
          description: 'Forbidden - OTP regeneration attempted too soon',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  statusCode: {
                    type: 'integer',
                    description: 'HTTP status code of the response',
                    example: 403,
                  },
                  message: {
                    example: 'Please wait before requesting another OTP',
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
                    description: 'HTTP status code of the response',
                    example: 500,
                  },
                  message: {
                    type: 'string',
                    description: 'Error message',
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
  '/api/v1/users/otp/regenerate/private': {
    post: {
      tags: ['Users'],
      summary: 'Regenerate OTP',
      description: 'Regenerates the OTP for the user',
      security: SWAGGER_SECURITY_SCHEMES,
      parameters: [SWAGGER_PLATFORM_HEADER_REF],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                token: {
                  type: 'string',
                  description: "User's login token",
                  example: 'yourtoken123',
                },
              },
              required: ['token'],
            },
          },
        },
      },
      responses: {
        200: {
          description: 'OTP regenerated successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  message: {
                    type: 'string',
                    description:
                      'A message describing the result of the operation',
                    example: 'OTP regenerated successfully',
                  },
                  statusCode: {
                    type: 'integer',
                    description: 'HTTP status code of the response',
                    example: 200,
                  },
                  body: {
                    type: 'object',
                    description: 'The main content of the response',
                    properties: {
                      type: {
                        type: 'string',
                        description: 'Type of response',
                        example: 'OTP_RESENT_SUCCESSFULLY',
                      },
                    },
                  },
                },
              },
            },
          },
        },
        400: {
          description: 'Bad Request - Invalid or malformed token',
          content: {
            'application/json': {
              schema: {
                type: 'object',

                properties: {
                  statusCode: {
                    type: 'integer',
                    description: 'HTTP status code of the response',
                    example: 400,
                  },
                },
              },
            },
          },
        },
        401: {
          description: 'Unauthorized - User not logged in or invalid session',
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
                    example: 'User not logged in',
                  },
                },
              },
            },
          },
        },
        403: {
          description: 'Forbidden - OTP regeneration attempted too soon',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  statusCode: {
                    type: 'integer',
                    description: 'HTTP status code of the response',
                    example: 403,
                  },
                  message: {
                    example: 'Please wait before requesting another OTP',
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
                    description: 'HTTP status code of the response',
                    example: 500,
                  },
                  message: {
                    type: 'string',
                    description: 'Error message',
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
  '/api/v1/users/otp/regenerate/private': {
    post: {
      tags: ['Users'],
      summary: 'Regenerate OTP',
      description: 'Regenerates the OTP for the user',
      security: SWAGGER_SECURITY_SCHEMES,
      parameters: [SWAGGER_PLATFORM_HEADER_REF],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                token: {
                  type: 'string',
                  description: "User's login token",
                  example: 'yourtoken123',
                },
              },
              required: ['token'],
            },
          },
        },
      },
      responses: {
        200: {
          description: 'OTP regenerated successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  message: {
                    type: 'string',
                    description:
                      'A message describing the result of the operation',
                    example: 'OTP regenerated successfully',
                  },
                  statusCode: {
                    type: 'integer',
                    description: 'HTTP status code of the response',
                    example: 200,
                  },
                  body: {
                    type: 'object',
                    description: 'The main content of the response',
                    properties: {
                      type: {
                        type: 'string',
                        description: 'Type of response',
                        example: 'OTP_RESENT_SUCCESSFULLY',
                      },
                    },
                  },
                },
              },
            },
          },
        },
        400: {
          description: 'Bad Request - Invalid or malformed token',
          content: {
            'application/json': {
              schema: {
                type: 'object',

                properties: {
                  statusCode: {
                    type: 'integer',
                    description: 'HTTP status code of the response',
                    example: 400,
                  },
                },
              },
            },
          },
        },
        401: {
          description: 'Unauthorized - User not logged in or invalid session',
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
                    example: 'User not logged in',
                  },
                },
              },
            },
          },
        },
        403: {
          description: 'Forbidden - OTP regeneration attempted too soon',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  statusCode: {
                    type: 'integer',
                    description: 'HTTP status code of the response',
                    example: 403,
                  },
                  message: {
                    example: 'Please wait before requesting another OTP',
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
                    description: 'HTTP status code of the response',
                    example: 500,
                  },
                  message: {
                    type: 'string',
                    description: 'Error message',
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
  '/api/v1/users/signup': {
    post: {
      tags: ['Users'],
      summary: 'Registers a new user',
      description:
        'Registers a new user with first name, last name, email, and password',
      parameters: [SWAGGER_PLATFORM_HEADER_REF],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                firstName: {
                  type: 'string',
                  description: 'First name of the user',
                  example: 'Awais',
                },
                lastName: {
                  type: 'string',
                  description: 'Last name of the user',
                  example: 'Tahir',
                },
                email: {
                  type: 'string',
                  description: "User's email",
                  example: 'awais.tahir@desolint.com',
                },
                phoneNo: {
                  type: 'string',
                  description: "User's phone number",
                  example: '+15551234567',
                },
                password: {
                  type: 'string',
                  description: "User's password",
                  example: 'yourpassword123',
                },
              },
              required: [
                'firstName',
                'lastName',
                'email',
                'phoneNo',
                'password',
              ],
            },
          },
        },
      },
      responses: {
        201: {
          description: 'User registered successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  statusCode: {
                    type: 'integer',
                    example: 201,
                  },
                  message: {
                    type: 'string',
                    example: 'User registered successfully',
                  },
                },
              },
            },
          },
        },
        400: {
          description:
            'Bad Request - Validation failed or user already registered',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  statusCode: {
                    type: 'integer',
                    example: 400,
                  },
                  message: {
                    type: 'string',
                    example: 'User already registered with this email',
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
  '/api/v1/users/forgot-password': {
    post: {
      tags: ['Users'],
      summary: 'Requests a password reset link for the user',
      description: "Sends a reset token and URL to the user's email if found",
      parameters: [SWAGGER_PLATFORM_HEADER_REF],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                email: {
                  type: 'string',
                  description: 'Email of the user requesting the reset',
                  example: 'awais.tahir@desolint.com',
                },
              },
              required: ['email'],
            },
          },
        },
      },
      responses: {
        200: {
          description: 'Password reset link generated successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  statusCode: {
                    type: 'integer',
                    example: 200,
                  },
                  message: {
                    type: 'string',
                    example: 'Password reset link generated successfully',
                  },
                  body: {
                    type: 'object',
                    properties: {
                      type: {
                        type: 'string',
                        description: 'Password reset token',
                        example: 'RESET_PASSWORD_LINK_GENERATED_SUCCESSFULLY',
                      },
                    },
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
  '/api/v1/users/invite': {
    post: {
      tags: ['Users'],
      summary: 'Invite a new user',
      description:
        'Invite a new user by email and assign a role. If the email is already registered, it returns an error.',
      security: SWAGGER_SECURITY_SCHEMES,
      parameters: [SWAGGER_PLATFORM_HEADER_REF],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['email', 'role'],
              properties: {
                email: {
                  type: 'string',
                  description: 'Email of the user to invite',
                  example: 'user@example.com',
                },
                role: {
                  type: 'string',
                  description: 'Role to assign to the invited user',
                  example: 'employee',
                },
              },
            },
          },
        },
      },
      responses: {
        201: {
          description: 'User invited successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  statusCode: {
                    type: 'integer',
                    example: 201,
                  },
                  message: {
                    type: 'string',
                    example: 'User invited successfully',
                  },
                  body: {
                    type: 'object',
                    properties: {
                      type: {
                        type: 'string',
                        example: 'userInvitedSuccessfully',
                      },
                    },
                  },
                },
              },
            },
          },
        },
        409: {
          description: 'User is already registered',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  statusCode: {
                    type: 'integer',
                    example: 409,
                  },
                  message: {
                    type: 'string',
                    example: 'User is already registered',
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
  '/api/v1/users/logout': {
    post: {
      tags: ['Users'],
      summary: 'Logout user',
      description: 'Logs out the user by clearing the session or token',
      security: SWAGGER_SECURITY_SCHEMES,
      parameters: [SWAGGER_PLATFORM_HEADER_REF],
      responses: {
        200: {
          description: 'Successfully logged out',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  statusCode: {
                    type: 'integer',
                    example: 200,
                  },
                  message: {
                    type: 'string',
                    example: 'Successfully logged out',
                  },
                },
              },
            },
          },
        },
        401: {
          description: 'Unauthorized - User not logged in or invalid session',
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
                    example: 'User not logged in',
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
  '/api/v1/users': {
    get: {
      tags: ['Users'],
      summary: 'Get all users',
      description: 'Retrieves a list of all users',
      security: SWAGGER_SECURITY_SCHEMES,
      parameters: [SWAGGER_PLATFORM_HEADER_REF],
      responses: {
        200: {
          description: 'List of users retrieved successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  statusCode: {
                    type: 'integer',
                    example: 200,
                  },
                  data: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        _id: {
                          type: 'string',
                          description: 'User ID',
                          example: '65e8a7b63f9e2b001f6c4a5a',
                        },
                        firstName: {
                          type: 'string',
                          description: "User's first name",
                          example: 'John',
                        },
                        lastName: {
                          type: 'string',
                          description: "User's last name",
                          example: 'Doe',
                        },
                        email: {
                          type: 'string',
                          description: "User's email address",
                          example: 'john.doe@example.com',
                        },
                        currentRole: {
                          type: 'string',
                          description: "User's role",
                          example: 'admin',
                        },
                        isVerified: {
                          type: 'boolean',
                          description: 'Whether the user is verified',
                          example: true,
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        401: {
          description: 'Unauthorized - Authentication required',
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
                    example: 'Unauthorized access',
                  },
                },
              },
            },
          },
        },
        403: {
          description: 'Forbidden - User lacks necessary permissions',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  statusCode: {
                    type: 'integer',
                    example: 403,
                  },
                  message: {
                    type: 'string',
                    example: 'Access denied',
                  },
                },
              },
            },
          },
        },
        500: {
          description: 'Internal Server Error - Unexpected error occurred',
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
  '/api/v1/users/profile': {
    patch: {
      tags: ['Users'],
      summary: 'Update profile',
      description:
        'Allows a logged-in user to update their profile information. OTP verification required before saving changes.',
      security: SWAGGER_SECURITY_SCHEMES,
      parameters: [SWAGGER_PLATFORM_HEADER_REF],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                token: {
                  type: 'string',
                  description: 'Token for verifying OTP-based requests',
                  example: 'yourtoken123',
                },
                emailOtp: {
                  type: 'string',
                  description: 'OTP received on email (if required)',
                  example: '111111',
                },
                phoneOtp: {
                  type: 'string',
                  description: 'OTP received on phone (if required)',
                  example: '111111',
                },
                firstName: {
                  type: 'string',
                  description: "User's updated first name",
                  example: 'Awais',
                },
                lastName: {
                  type: 'string',
                  description: "User's updated last name",
                  example: 'Tahir',
                },
                email: {
                  type: 'string',
                  description: "User's updated email address",
                  example: 'awais.tahir@desolint.com',
                },
                phoneNo: {
                  type: 'string',
                  description: "User's updated phone number",
                  example: '+923001234567',
                },
              },
            },
          },
        },
      },
      responses: {
        200: {
          description: 'Profile updated successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  statusCode: {
                    type: 'integer',
                    description: 'HTTP status code of the response',
                    example: 200,
                  },
                  message: {
                    type: 'string',
                    description:
                      'A message describing the result of the operation',
                    example: 'Profile updated successfully',
                  },
                  body: {
                    type: 'object',
                    description: 'The main content of the response',
                    properties: {
                      type: {
                        type: 'string',
                        description: 'Type of response',
                        example: 'PROFILE_UPDATED_SUCCESSFULLY',
                      },
                    },
                  },
                },
              },
            },
          },
        },
        400: {
          description: 'Bad Request - Invalid input data',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  statusCode: {
                    type: 'integer',
                    example: 400,
                  },
                  message: {
                    type: 'string',
                    example: 'Invalid input data',
                  },
                },
              },
            },
          },
        },
        401: {
          description: 'Unauthorized - Invalid or missing token',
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
                    example: 'Unauthorized - Invalid or missing token',
                  },
                },
              },
            },
          },
        },
        403: {
          description: 'Forbidden - OTP verification required or not completed',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  statusCode: {
                    type: 'integer',
                    example: 403,
                  },
                  message: {
                    type: 'string',
                    example: 'OTP verification required',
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
  '/api/v1/users/language': {
    patch: {
      tags: ['Users'],
      summary: 'Update user language',
      description: 'Updates the language preference for the authenticated user',
      security: SWAGGER_SECURITY_SCHEMES,
      parameters: [SWAGGER_PLATFORM_HEADER_REF],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                language: {
                  type: 'string',
                  description:
                    "Language code for the user's preferred language",
                  example: 'en',
                },
              },
            },
          },
        },
      },
      responses: {
        200: {
          description: 'Language updated successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  statusCode: {
                    type: 'integer',
                    example: 200,
                  },
                  message: {
                    type: 'string',
                    example: 'Language updated successfully',
                  },
                  body: {
                    type: 'object',
                    properties: {
                      user: {
                        type: 'object',
                        properties: {
                          _id: {
                            type: 'string',
                            example: '687e2ed39bed636f04602a20',
                          },
                          firstName: {
                            type: 'string',
                            example: 'Ahmad',
                          },
                          lastName: {
                            type: 'string',
                            example: 'Zahid',
                          },
                          email: {
                            type: 'string',
                            example: 'ahmadzahid2256@gmail.com',
                          },
                          isVerified: {
                            type: 'boolean',
                            example: true,
                          },
                          deletedAt: {
                            type: 'string',
                            nullable: true,
                            example: null,
                          },
                          verificationToken: {
                            type: 'string',
                            example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
                          },
                          language: {
                            type: 'string',
                            example: 'en',
                          },
                          organizationId: {
                            type: 'string',
                            nullable: true,
                            example: null,
                          },
                        },
                      },
                      type: {
                        type: 'string',
                        example: 'LANGUAGE_UPDATED_SUCCESSFULLY',
                      },
                    },
                  },
                },
              },
            },
          },
        },
        400: {
          description: 'Bad Request - Language is required or invalid request',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  statusCode: {
                    type: 'integer',
                    example: 400,
                  },
                  message: {
                    type: 'string',
                    example: 'Language is required',
                  },
                  error: {
                    type: 'object',
                    properties: {
                      type: {
                        type: 'string',
                        example: 'BAD_REQUEST',
                      },
                    },
                  },
                },
              },
            },
          },
        },
        401: {
          description: 'Unauthorized - User not authenticated',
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
                    example: 'Unauthorized access',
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
  '/api/v1/users/verify/refresh': {
    post: {
      tags: ['Users'],
      summary: 'Request new verification email',
      description: 'Requests a new email verification token for the user',
      parameters: [SWAGGER_PLATFORM_HEADER_REF],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                email: {
                  type: 'string',
                  description:
                    'Email of the user requesting a new verification token',
                  example: 'awais.tahir@desolint.com',
                },
              },
            },
          },
        },
      },
      responses: {
        200: {
          description: 'Verification email sent successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  statusCode: {
                    type: 'integer',
                    example: 200,
                  },
                  message: {
                    type: 'string',
                    example: 'Verification email resent successfully',
                  },
                },
              },
            },
          },
        },
        400: {
          description: 'Bad Request - Invalid request or user already verified',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  statusCode: {
                    type: 'integer',
                    example: 400,
                  },
                  message: {
                    type: 'string',
                    example: 'Invalid request or user is already verified',
                  },
                },
              },
            },
          },
        },
        404: {
          description: 'User not found',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  statusCode: {
                    type: 'integer',
                    example: 404,
                  },
                  message: {
                    type: 'string',
                    example: 'User not found',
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
  '/api/v1/users/verify/{token}': {
    post: {
      tags: ['Users'],
      summary: 'Verify invited user',
      description:
        'Verifies an invited user using the invitation token, sets their password, first name, and last name.',
      parameters: [
        {
          in: 'path',
          name: 'token',
          required: true,
          schema: {
            type: 'string',
          },
          description: 'Invitation token provided to the user',
        },
        SWAGGER_PLATFORM_HEADER_REF,
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                password: {
                  type: 'string',
                  description: 'Password for the new user account',
                  example: 'StrongP@ssw0rd!',
                },
                firstName: {
                  type: 'string',
                  description: 'First name of the user',
                  example: 'New',
                },
                lastName: {
                  type: 'string',
                  description: 'Last name of the user',
                  example: 'User',
                },
              },
            },
          },
        },
      },
      responses: {
        200: {
          description: 'User verified successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  statusCode: {
                    type: 'integer',
                    example: 200,
                  },
                  message: {
                    type: 'string',
                    example: 'User verified successfully',
                  },
                  body: {
                    type: 'object',
                    properties: {
                      type: {
                        type: 'string',
                        example: 'userVerifiedSuccessfully',
                      },
                    },
                  },
                },
              },
            },
          },
        },
        404: {
          description: 'Invitation token not found or already used',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  statusCode: {
                    type: 'integer',
                    example: 404,
                  },
                  message: {
                    type: 'string',
                    example: 'User is already registered',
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
  '/api/v1/users/verify/new/{token}': {
    post: {
      tags: ['Users'],
      summary: 'Verify user email',
      description: "Verifies a user's email with a verification token",
      parameters: [
        {
          in: 'path',
          name: 'token',
          required: true,
          schema: {
            type: 'string',
          },
          description: 'Verification token for email verification',
        },
        SWAGGER_PLATFORM_HEADER_REF,
      ],
      responses: {
        200: {
          description: 'User verified successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  statusCode: {
                    type: 'integer',
                    example: 200,
                  },
                  message: {
                    type: 'string',
                    example: 'User verified successfully',
                  },
                },
              },
            },
          },
        },
        400: {
          description: 'Bad Request - Invalid or expired token',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  statusCode: {
                    type: 'integer',
                    example: 400,
                  },
                  message: {
                    type: 'string',
                    example: 'Invalid or expired verification token',
                  },
                },
              },
            },
          },
        },
        409: {
          description: 'Conflict - User already verified',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  statusCode: {
                    type: 'integer',
                    example: 409,
                  },
                  message: {
                    type: 'string',
                    example: 'User is already verified',
                  },
                },
              },
            },
          },
        },
        404: {
          description: 'User not found',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  statusCode: {
                    type: 'integer',
                    example: 404,
                  },
                  message: {
                    type: 'string',
                    example: 'User not found',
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
  '/api/v1/users/reset/{token}': {
    patch: {
      tags: ['Users'],
      summary: 'Reset user password',
      description: "Resets the user's password using a reset token",
      parameters: [
        {
          in: 'path',
          name: 'token',
          required: true,
          schema: {
            type: 'string',
          },
          description: 'Password reset token',
        },
        SWAGGER_PLATFORM_HEADER_REF,
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                password: {
                  type: 'string',
                  description: 'New password for the user',
                  example: 'newpassword123',
                },
              },
            },
          },
        },
      },
      responses: {
        200: {
          description: 'Password reset successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  statusCode: {
                    type: 'integer',
                    example: 200,
                  },
                  message: {
                    type: 'string',
                    example: 'Password reset successfully',
                  },
                },
              },
            },
          },
        },
        400: {
          description: 'Bad Request - Invalid token or password format',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  statusCode: {
                    type: 'integer',
                    example: 400,
                  },
                  message: {
                    type: 'string',
                    example: 'Invalid reset token',
                  },
                },
              },
            },
          },
        },
        404: {
          description: 'User not found',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  statusCode: {
                    type: 'integer',
                    example: 404,
                  },
                  message: {
                    type: 'string',
                    example: 'User not found for this reset token',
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
  '/api/v1/users/{id}': {
    delete: {
      tags: ['Users'],
      summary: 'Delete a user',
      description: 'Deletes a user by their ID. Requires authentication.',
      security: SWAGGER_SECURITY_SCHEMES,
      parameters: [
        {
          in: 'path',
          name: 'id',
          required: true,
          schema: {type: 'string'},
          description: 'The unique ID of the user to be deleted',
        },
        SWAGGER_PLATFORM_HEADER_REF,
      ],
      responses: {
        200: {
          description: 'User deleted successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  statusCode: {type: 'integer', example: 200},
                  message: {
                    type: 'string',
                    example: 'User deleted successfully',
                  },
                },
              },
            },
          },
        },
        400: {
          description: 'Bad Request - Invalid or missing user ID',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  statusCode: {type: 'integer', example: 400},
                  message: {
                    type: 'string',
                    example: 'Invalid or missing user ID',
                  },
                },
              },
            },
          },
        },
        401: {
          description: 'Unauthorized - User not authenticated',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  statusCode: {type: 'integer', example: 401},
                  message: {type: 'string', example: 'Unauthorized access'},
                },
              },
            },
          },
        },
        404: {
          description: 'User not found',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  statusCode: {type: 'integer', example: 404},
                  message: {type: 'string', example: 'User not found'},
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
                  statusCode: {type: 'integer', example: 500},
                  message: {type: 'string', example: 'Internal server error'},
                },
              },
            },
          },
        },
      },
    },

    patch: {
      tags: ['Users'],
      summary: 'Update user by ID',
      description:
        "Updates a user's information by their ID. Requires authentication.",
      security: [{cookieAuth: []}],
      parameters: [
        {
          in: 'path',
          name: 'id',
          required: true,
          schema: {type: 'string'},
          description: 'The unique ID of the user to be updated',
        },
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                firstName: {
                  type: 'string',
                  example: 'UpdatedFirstName',
                },
                lastName: {
                  type: 'string',
                  example: 'UpdatedLastName',
                },
                email: {
                  type: 'string',
                  example: 'updated.email@example.com',
                },
                role: {
                  type: 'string',
                  example: 'manager',
                },
              },
            },
          },
        },
      },
      responses: {
        200: {
          description: 'User updated successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  statusCode: {type: 'integer', example: 200},
                  message: {
                    type: 'string',
                    example: 'User updated successfully',
                  },
                },
              },
            },
          },
        },
        400: {
          description: 'Bad Request - Invalid or missing user data',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  statusCode: {type: 'integer', example: 400},
                  message: {type: 'string', example: 'Invalid user data'},
                },
              },
            },
          },
        },
        401: {
          description: 'Unauthorized - User not authenticated',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  statusCode: {type: 'integer', example: 401},
                  message: {type: 'string', example: 'Unauthorized access'},
                },
              },
            },
          },
        },
        404: {
          description: 'User not found',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  statusCode: {type: 'integer', example: 404},
                  message: {type: 'string', example: 'User not found'},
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
                  statusCode: {type: 'integer', example: 500},
                  message: {type: 'string', example: 'Internal server error'},
                },
              },
            },
          },
        },
      },
    },
  },
};
