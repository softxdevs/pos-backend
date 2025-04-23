const mongoose = require('mongoose');

const {
  hideTimestampsPlugin,
  softDeleteWithIndexesPlugin,
} = require('./plugins');

const {Schema} = mongoose;

const organizationsSchema = new Schema(
  {
    organizationName: {
      type: String,
      required: true,
    },
    creatorId: {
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

organizationsSchema.plugin(softDeleteWithIndexesPlugin);
organizationsSchema.plugin(hideTimestampsPlugin);

module.exports = mongoose.model('Organizations', organizationsSchema);
