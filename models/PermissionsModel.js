const mongoose = require('mongoose');
const {transformSchema} = require('../utils/mongoTransformUtils');
const {usersConstants} = require('../constants');
const softDeleteWithIndexesPlugin = require('./plugins/softDeleteWithIndexesPlugin');

const {Schema} = mongoose;

const permissionsSchema = new Schema(
  {
    organizations: [
      {
        _id: false,
        organizationId: {
          type: Schema.Types.ObjectId,
          ref: 'Organizations',
        },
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
    toObject: {virtuals: true, transform: transformSchema},
    toJSON: {virtuals: true, transform: transformSchema},
    id: false,
  }
);

permissionsSchema.plugin(softDeleteWithIndexesPlugin);

permissionsSchema.virtual('current').get(function () {
  return this.organizations.find((org) => org.isActive);
});

module.exports = mongoose.model('Permissions', permissionsSchema);
