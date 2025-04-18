const mongoose = require('mongoose');

const {
  hideTimestampsPlugin,
  softDeleteWithIndexesPlugin,
} = require('./plugins');

const {Schema} = mongoose;

const userAccessLevelSchema = {
  create: {
    type: Schema.Types.Mixed,
    default: false,
  },
  view: {
    type: Schema.Types.Mixed, // true | false | [ObjectId]
    default: false,

    // true    => can view all users
    // [IDs]   => can view only specific users
    // false   => cannot view any user
  },
  update: {
    type: Schema.Types.Mixed,
    default: false,
  },
  remove: {
    type: Schema.Types.Mixed,
    default: false,
  },
};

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
    levels: {
      users: userAccessLevelSchema,

      // You can add more modules/resources here
      // e.g. companies: companyAccessLevelSchema,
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
