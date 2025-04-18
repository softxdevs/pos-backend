const mongoose = require('mongoose');

const {
  hideTimestampsPlugin,
  softDeleteWithIndexesPlugin,
} = require('./plugins');

const {Schema} = mongoose;

const permissionsSchema = new Schema(
  {
    organizationId: {
      type: Schema.Types.ObjectId,
      ref: 'Organizations',
    },
    userId: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: 'Users',
    },
    deletedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    id: false,
    versionKey: false,
  }
);

permissionsSchema.plugin(softDeleteWithIndexesPlugin);
permissionsSchema.plugin(hideTimestampsPlugin);

module.exports = mongoose.model('Permissions', permissionsSchema);
