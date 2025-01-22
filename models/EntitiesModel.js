const mongoose = require('mongoose');
const {transformSchema} = require('../utils/mongoTransformUtils');
const softDeletePlugin = require('../plugins/softDeletePlugin');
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
    toObject: {virtuals: true, transform: transformSchema},
    toJSON: {virtuals: true, transform: transformSchema},
    id: false,
  }
);

entitiesSchema.plugin(softDeletePlugin);

module.exports = mongoose.model('Entities', entitiesSchema);
