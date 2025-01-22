const mongoose = require('mongoose');
const {transformSchema} = require('../utils/mongoTransformUtils');
const softDeletePlugin = require('../plugins/softDeletePlugin');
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
    toObject: {virtuals: true, transform: transformSchema},
    toJSON: {virtuals: true, transform: transformSchema},
  }
);

organizationsSchema.plugin(softDeletePlugin);

module.exports = mongoose.model('Organizations', organizationsSchema);
