const mongoose = require('mongoose');
const {transformSchema} = require('../utils/mongoTransformUtils');
const {accessConstants, usersConstants} = require('../constants');
const {Schema} = mongoose;

const levels = Object.values(accessConstants.ACCESS_LEVELS);

const permissionsSchema = new Schema(
  {
    organizations: [
      {
        _id: false,
        organizationId: {
          type: Schema.Types.ObjectId,
          ref: 'Organizations',
        },
        permissions: {type: [String], enum: levels, default: []},
        role: {
          type: String,
          enum: usersConstants.SYSTEM_ROLES_VALUES,
        },
        isActive: {type: Boolean},
      },
    ],
  },
  {
    timestamps: true,
    toObject: {virtuals: true, transform: transformSchema},
    toJSON: {virtuals: true, transform: transformSchema},
    id: false,
  }
);

permissionsSchema.virtual('current').get(function () {
  return this.organizations.find((org) => org.isActive);
});

module.exports = mongoose.model('Permissions', permissionsSchema);
