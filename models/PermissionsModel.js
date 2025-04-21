const mongoose = require('mongoose');

const {
  hideTimestampsPlugin,
  softDeleteWithIndexesPlugin,
} = require('./plugins');

const {Schema} = mongoose;

const userAccessLevelSchema = {
  view: {
    type: [String],
    default: [],

    // [ALL]    => can view all users
    // [ids1,ids2]   => can view only the users with these ids
    // [SELF]    => can only view his own user, but not others
    // [NONE]   => cannot view any user
  },
  update: {
    type: [String],
    default: [],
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
