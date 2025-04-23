const mongoose = require('mongoose');

const {
  softDeleteWithIndexesPlugin,
  hideTimestampsPlugin,
} = require('./plugins');

const {Schema} = mongoose;

const entitiesSchema = new Schema(
  {
    title: {
      type: String,
      required: [true, 'It must have a title'],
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

entitiesSchema.plugin(softDeleteWithIndexesPlugin);

entitiesSchema.plugin(hideTimestampsPlugin);

module.exports = mongoose.model('Entities', entitiesSchema);
