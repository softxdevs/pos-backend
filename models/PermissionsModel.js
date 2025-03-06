const mongoose = require('mongoose');
const {transformSchema} = require('../utils/mongoTransformUtils');
const {usersConstants} = require('../constants');
const {Schema} = mongoose;

const levels = Object.values(usersConstants.ACCESS_CONTROL_LIST);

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
          default: usersConstants.SYSTEM_ROLES.employee.value,
        },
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

module.exports = mongoose.model('Permissions', permissionsSchema);
