const mongoose = require('mongoose');
const {accessConstants, usersConstants} = require('../constants');
const {
  hideTimestampsPlugin,
  softDeleteWithIndexesPlugin,
} = require('./plugins');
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
        deletedAt: {
          type: Date,
          default: null,
        },
      },
    ],
  },
  {
    timestamps: true,
    id: false,
    versionKey: false,
    toJSON: {virtuals: true},
    toObject: {virtuals: true},
  }
);

permissionsSchema.plugin(softDeleteWithIndexesPlugin);
permissionsSchema.plugin(hideTimestampsPlugin);

permissionsSchema.virtual('current').get(function () {
  return this.organizations.find((org) => org.isActive);
});

module.exports = mongoose.model('Permissions', permissionsSchema);
