const {createSwaggerDocs} = require('../../utils/swaggerUtils');

module.exports = {
  '/api/v1/users/me': {
    get: createSwaggerDocs({
      tags: ['Users'],
      summary: 'Get logged-in user info',
      description: 'Returns the information of the logged-in user',
      responses: {
        200: {
          description: 'User information retrieved successfully',
          message: {
            description: 'A message describing the result of the operation',
            example: 'User info retrieved successfully',
          },
          body: {
            description: 'The main content of the response',
            type: 'object',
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
                    example: 'John',
                  },
                  lastName: {
                    type: 'string',
                    description: 'Last name of the user',
                    example: 'doe',
                  },
                  email: {
                    type: 'string',
                    description: 'Email address of the user',
                    example: 'john.doe@example.com',
                  },

                  currentActiveOrganization: {
                    type: 'object',
                    description:
                      "Details of the user's current active organization",
                    properties: {
                      permissions: {
                        type: 'string',
                        description:
                          "Permissions of the user's active organization",
                        example: '6718b50850537de87e6805e8',
                      },
                      organizationId: {
                        type: 'string',
                        description:
                          "Unique identifier of the user's organization",
                        example: '6718b50850537de87e6805e8',
                      },
                      role: {
                        type: 'string',
                        description: 'Role of the user',
                        example: 'admin',
                      },
                      isActive: {
                        type: 'boolean',
                        description:
                          'Indicates whether the organization is active for the user',
                        example: true,
                      },
                    },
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
        401: {
          description:
            'Unauthorized - Authentication is required or has failed',
          message: {
            description: 'Error message',
            example: 'Unauthorized - Invalid or missing token',
          },
        },
        403: {
          description:
            'Forbidden - The user does not have access to this resource',
          message: {
            description: 'Error message',
            example: 'Forbidden - Access denied',
          },
        },
        500: {
          description: 'Internal Server Error - An unexpected error occurred',
          message: {
            description: 'Error message',
            example: 'Internal server error',
          },
        },
      },
    }),
  },
  '/api/v1/users/login': {
    post: createSwaggerDocs({
      tags: ['Users'],
      summary: 'Login user',
      description: 'Logs in a user with email and password',
      isAuthorizedEndpoint: false,
      requestBody: {
        requestBodyFields: {
          email: {
            type: 'string',
            description: "User's email",
            example: 'john.doe@example.com',
          },
          password: {
            type: 'string',
            description: "User's password",
            example: 'yourpassword123',
          },
        },
        required: ['email', 'password'],
      },

      responses: {
        200: {
          description: 'Successful login',
          message: {
            description: 'A message describing the result of the operation',
            example: 'User logged in successfully',
          },
          body: {
            description: 'The main content of the response',
            type: 'object',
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
                    example: 'John',
                  },
                  lastName: {
                    type: 'string',
                    description: 'Last name of the user',
                    example: 'doe',
                  },
                  email: {
                    type: 'string',
                    description: 'Email address of the user',
                    example: 'john.doe@example.com',
                  },
                  currentActiveOrganization: {
                    type: 'object',
                    description:
                      "Details of the user's current active organization",
                    properties: {
                      permissions: {
                        type: 'string',
                        description:
                          "Permissions of the user's active organization",
                        example: '6718b50850537de87e6805e8',
                      },
                      organizationId: {
                        type: 'string',
                        description:
                          "Unique identifier of the user's organization",
                        example: '6718b50850537de87e6805e8',
                      },
                      role: {
                        type: 'string',
                        description: 'Role of the user',
                        example: 'admin',
                      },
                      isActive: {
                        type: 'boolean',
                        description:
                          'Indicates whether the organization is active for the user',
                        example: true,
                      },
                    },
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

        400: {
          description: 'Bad Request - Invalid email or password format',
          message: {
            description: 'Error message',
            example: 'Invalid email or password format',
          },
        },

        401: {
          description: 'Unauthorized - Wrong email or password',
          message: {
            description: 'Error message',
            example: 'Wrong email or password',
          },
        },

        403: {
          description: 'Forbidden - User not verified',
          message: {
            description: 'Error message',
            example: 'User is not verified',
          },
        },

        500: {
          description: 'Internal Server Error - An unexpected error occurred',
          message: {
            description: 'Error message',
            example: 'Internal server error',
          },
        },
      },
    }),
  },

  '/api/v1/users/signup': {
    post: createSwaggerDocs({
      tags: ['Users'],
      summary: 'Register a new user',
      description: 'Registers a new user with name, email, and password.',
      isAuthorizedEndpoint: false,
      requestBody: {
        requestBodyFields: {
          firstName: {type: 'string', example: 'John'},
          lastName: {type: 'string', example: 'Doe'},
          email: {type: 'string', example: 'john.doe@example.com'},
          password: {type: 'string', example: 'StrongP@ssw0rd!'},
        },
        required: ['firstName', 'lastName', 'email', 'password'],
      },
      responses: {
        201: {
          description: 'User registered successfully',
          message: {
            description: 'Success message',
            example: 'User registered successfully',
          },
        },
        400: {
          description:
            'Bad Request - Validation failed or user already registered',
          message: {
            description: 'Error message',
            example: 'User already registered with this email',
          },
        },
        500: {
          description: 'Internal Server Error - An unexpected error occurred',
          message: {
            description: 'Error message',
            example: 'Internal server error',
          },
        },
      },
    }),
  },

  '/api/v1/users/forgot-password': {
    post: createSwaggerDocs({
      tags: ['Users'],
      summary: 'Requests a password reset link for the user',
      description: "Sends a reset token and URL to the user's email if found",
      isAuthorizedEndpoint: false,
      requestBody: {
        requestBodyFields: {
          email: {
            type: 'string',
            description: 'Email of the user requesting the reset',
            example: 'john.doe@example.com',
          },
        },
        required: ['email'],
      },
      responses: {
        200: {
          description: 'Password reset link generated successfully',
          message: {
            description: 'Success message',
            example: 'Password reset link generated successfully',
          },
          body: {
            description: 'Response body',
            type: 'object',
            properties: {
              type: {
                type: 'string',
                description: 'Type of response',
                example: 'RESET_PASSWORD_LINK_GENERATED_SUCCESSFULLY',
              },
            },
          },
        },
        500: {
          description: 'Internal Server Error - An unexpected error occurred',
          message: {
            description: 'Error message',
            example: 'Internal server error',
          },
        },
      },
    }),
  },
  '/api/v1/users/invite': {
    post: createSwaggerDocs({
      tags: ['Users'],
      summary: 'Invite a new user',
      description:
        'Invite a new user by email and assign a role. If the email is already registered, it returns an error.',
      requestBody: {
        requestBodyFields: {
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
        required: ['email', 'role'],
      },
      responses: {
        201: {
          description: 'User invited successfully',
          message: {
            description: 'Success message',
            example: 'User invited successfully',
          },
          body: {
            description: 'Response body',
            type: 'object',
            properties: {
              type: {
                type: 'string',
                example: 'USER_INVITED_SUCCESSFULLY',
              },
            },
          },
        },
        409: {
          description: 'User is already registered',
          message: {
            description: 'Error message',
            example: 'User is already registered',
          },
        },
        500: {
          description: 'Internal Server Error - An unexpected error occurred',
          message: {
            description: 'Error message',
            example: 'Internal server error',
          },
        },
      },
    }),
  },
  '/api/v1/users/logout': {
    post: createSwaggerDocs({
      tags: ['Users'],
      summary: 'Logout user',
      description: 'Logs out the user by clearing the session or token',
      responses: {
        200: {
          description: 'Successfully logged out',
          message: {
            description: 'Success message',
            example: 'Successfully logged out',
          },
        },
        401: {
          description: 'Unauthorized - User not logged in or invalid session',
          message: {
            description: 'Error message',
            example: 'User not logged in',
          },
        },
        500: {
          description: 'Internal Server Error - An unexpected error occurred',
          message: {
            description: 'Error message',
            example: 'Internal server error',
          },
        },
      },
    }),
  },
  '/api/v1/users': {
    get: createSwaggerDocs({
      tags: ['Users'],
      summary: 'Get all users',
      description: 'Retrieves a list of all users',
      responses: {
        200: {
          description: 'List of users retrieved successfully',
          body: {
            description: 'Response body containing users data',
            type: 'object',
            properties: {
              Users: {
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
        401: {
          description: 'Unauthorized - Authentication required',
          message: {
            description: 'Error message',
            example: 'Unauthorized access',
          },
        },
        403: {
          description: 'Forbidden - User lacks necessary permissions',
          message: {
            description: 'Error message',
            example: 'Access denied',
          },
        },
        500: {
          description: 'Internal Server Error - Unexpected error occurred',
          message: {
            description: 'Error message',
            example: 'Internal server error',
          },
        },
      },
    }),
  },
  '/api/v1/users/language': {
    patch: createSwaggerDocs({
      tags: ['Users'],
      summary: 'Update user language',
      description: 'Updates the language preference for the authenticated user',
      requestBody: {
        requestBodyFields: {
          language: {
            type: 'string',
            description: "Language code for the user's preferred language",
            example: 'en',
          },
        },
        required: ['language'],
      },
      responses: {
        200: {
          description: 'Language updated successfully',
          message: {
            description: 'A message describing the result of the operation',
            example: 'Language updated successfully',
          },
          body: {
            description: 'The main content of the response',
            type: 'object',
            properties: {
              type: {
                type: 'string',
                description: 'Type of response',
                example: 'LANGUAGE_UPDATED_SUCCESSFULLY',
              },
            },
          },
        },
        400: {
          description: 'Bad Request - Language is required or invalid request',
          message: {
            description: 'Error message',
            example: 'Language is required',
          },
        },
        401: {
          description: 'Unauthorized - User not authenticated',
          message: {
            description: 'Error message',
            example: 'Unauthorized access',
          },
        },
        500: {
          description: 'Internal Server Error - An unexpected error occurred',
          message: {
            description: 'Error message',
            example: 'Internal server error',
          },
        },
      },
    }),
  },
  '/api/v1/users/verify/refresh': {
    post: createSwaggerDocs({
      tags: ['Users'],
      summary: 'Request new verification email',
      description: 'Requests a new email verification token for the user',
      isAuthorizedEndpoint: false,
      requestBody: {
        requestBodyFields: {
          email: {
            type: 'string',
            description:
              'Email of the user requesting a new verification token',
            example: 'john.doe@example.com',
          },
        },
        required: ['email'],
      },
      responses: {
        200: {
          description: 'Verification email sent successfully',
          message: {
            description: 'Success message',
            example: 'Verification email resent successfully',
          },
          body: {
            description: 'Response body',
            type: 'object',
            properties: {
              type: {
                type: 'string',
                description: 'Type of response',
                example: 'VERIFICATION_EMAIL_SENT_SUCCESSFULLY',
              },
            },
          },
        },
        400: {
          description: 'Bad Request - Invalid request or user already verified',
          message: {
            description: 'Error message',
            example: 'Invalid request or user is already verified',
          },
        },
        404: {
          description: 'User not found',
          message: {
            description: 'Error message',
            example: 'User not found',
          },
        },
        500: {
          description: 'Internal Server Error - An unexpected error occurred',
          message: {
            description: 'Error message',
            example: 'Internal server error',
          },
        },
      },
    }),
  },
  '/api/v1/users/verify/{token}': {
    post: createSwaggerDocs({
      tags: ['Users'],
      summary: 'Verify invited user',
      description:
        'Verifies an invited user using the invitation token, sets their password, first name, and last name.',
      isAuthorizedEndpoint: false,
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
      ],
      requestBody: {
        requestBodyFields: {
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
        required: ['password', 'firstName', 'lastName'],
      },
      responses: {
        200: {
          description: 'User verified successfully',
          message: {
            description: 'Success message',
            example: 'User verified successfully',
          },
          body: {
            description: 'Response body',
            type: 'object',
            properties: {
              type: {
                type: 'string',
                description: 'Type of response',
                example: 'USER_VERIFIED_SUCCESSFULLY',
              },
            },
          },
        },
        404: {
          description: 'Invitation token not found or already used',
          message: {
            description: 'Error message',
            example: 'User is already registered',
          },
        },
        500: {
          description: 'Internal Server Error - An unexpected error occurred',
          message: {
            description: 'Error message',
            example: 'Internal server error',
          },
        },
      },
    }),
  },
  '/api/v1/users/verify/new/{token}': {
    post: createSwaggerDocs({
      tags: ['Users'],
      summary: 'Verify user email',
      description: "Verifies a user's email with a verification token",
      isAuthorizedEndpoint: false,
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
      ],
      responses: {
        200: {
          description: 'User verified successfully',
          message: {
            description: 'Success message',
            example: 'User verified successfully',
          },
        },
        400: {
          description: 'Bad Request - Invalid or expired token',
          message: {
            description: 'Error message',
            example: 'Invalid or expired verification token',
          },
        },
        409: {
          description: 'Conflict - User already verified',
          message: {
            description: 'Error message',
            example: 'User is already verified',
          },
        },
        404: {
          description: 'User not found',
          message: {
            description: 'Error message',
            example: 'User not found',
          },
        },
        500: {
          description: 'Internal Server Error - An unexpected error occurred',
          message: {
            description: 'Error message',
            example: 'Internal server error',
          },
        },
      },
    }),
  },
  '/api/v1/users/reset/{token}': {
    patch: createSwaggerDocs({
      tags: ['Users'],
      summary: 'Reset user password',
      description: "Resets the user's password using a reset token",
      isAuthorizedEndpoint: false,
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
      ],
      requestBody: {
        requestBodyFields: {
          password: {
            type: 'string',
            description: 'New password for the user',
            example: 'newpassword123',
          },
        },
        required: ['password'],
      },
      responses: {
        200: {
          description: 'Password reset successfully',
          message: {
            description: 'Success message',
            example: 'Password reset successfully',
          },
        },
        400: {
          description: 'Bad Request - Invalid token or password format',
          message: {
            description: 'Error message',
            example: 'Invalid reset token',
          },
        },
        404: {
          description: 'User not found',
          message: {
            description: 'Error message',
            example: 'User not found for this reset token',
          },
        },
        500: {
          description: 'Internal Server Error - An unexpected error occurred',
          message: {
            description: 'Error message',
            example: 'Internal server error',
          },
        },
      },
    }),
  },
  '/api/v1/users/{id}': {
    delete: createSwaggerDocs({
      tags: ['Users'],
      summary: 'Delete a user',
      description: 'Deletes a user by their ID. Requires authentication.',
      parameters: [
        {
          in: 'path',
          name: 'id',
          required: true,
          schema: {type: 'string'},
          description: 'The unique ID of the user to be deleted',
        },
      ],
      responses: {
        200: {
          description: 'User deleted successfully',
          message: {
            description: 'Success message',
            example: 'User deleted successfully',
          },
          body: {
            description: 'The main content of the response',
            type: 'object',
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

                  email: {
                    type: 'string',
                    description: 'Email address of the user',
                    example: 'john.doe@example.com',
                  },
                  language: {
                    type: 'string',
                    description: "User's preferred language",
                    example: 'en',
                  },
                  isVerified: {
                    type: 'boolean',
                    description: 'Whether the user is verified',
                    example: true,
                  },
                },
              },
              type: {
                type: 'string',
                description: 'Type of response',
                example: 'DATA_DELETED_SUCCESSFULLY',
              },
            },
          },
        },
        400: {
          description: 'Bad Request - Invalid or missing user ID',
          message: {
            description: 'Error message',
            example: 'Invalid or missing user ID',
          },
        },
        401: {
          description: 'Unauthorized - User not authenticated',
          message: {
            description: 'Error message',
            example: 'Unauthorized access',
          },
        },
        404: {
          description: 'User not found',
          message: {
            description: 'Error message',
            example: 'User not found',
          },
        },
        500: {
          description: 'Internal Server Error - An unexpected error occurred',
          message: {
            description: 'Error message',
            example: 'Internal server error',
          },
        },
      },
    }),

    patch: createSwaggerDocs({
      tags: ['Users'],
      summary: 'Update user by ID',
      description:
        "Updates a user's information by their ID. Requires authentication.",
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
        requestBodyFields: {
          firstName: {
            type: 'string',
            example: 'UpdatedFirstName',
          },
          lastName: {
            type: 'string',
            example: 'UpdatedLastName',
          },
        },
        required: ['firstName', 'lastName'],
      },
      responses: {
        200: {
          description: 'User updated successfully',
          message: {
            description: 'Success message',
            example: 'User updated successfully',
          },
          body: {
            description: 'The main content of the response',
            type: 'object',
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
                    example: 'John',
                  },
                  lastName: {
                    type: 'string',
                    description: 'Last name of the user',
                    example: 'doe',
                  },
                  email: {
                    type: 'string',
                    description: 'Email address of the user',
                    example: 'john.doe@example.com',
                  },
                  language: {
                    type: 'string',
                    description: "User's preferred language",
                    example: 'en',
                  },
                  isVerified: {
                    type: 'boolean',
                    description: 'Whether the user is verified',
                    example: true,
                  },
                },
              },
              type: {
                type: 'string',
                description: 'Type of response',
                example: 'DATA_UPDATED_SUCCESSFULLY',
              },
            },
          },
        },
        400: {
          description: 'Bad Request - Invalid or missing user data',
          message: {
            description: 'Error message',
            example: 'Invalid user data',
          },
        },
        401: {
          description: 'Unauthorized - User not authenticated',
          message: {
            description: 'Error message',
            example: 'Unauthorized access',
          },
        },
        404: {
          description: 'User not found',
          message: {
            description: 'Error message',
            example: 'User not found',
          },
        },
        500: {
          description: 'Internal Server Error - An unexpected error occurred',
          message: {
            description: 'Error message',
            example: 'Internal server error',
          },
        },
      },
    }),
  },
};
