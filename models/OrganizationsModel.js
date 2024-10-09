const mongoose = require('mongoose');
const {transformSchema} = require('../utils/transformSchema');
const {Schema} = mongoose;

const organizationsSchema = new Schema(
  {
    organizationName: {
      type: String,
      required: true,
    },
    creatorId: {
        type: String,
        required: true,
      },
  },
  {
    timestamps: true,
    toObject: {virtuals: true, transform: transformSchema},
    toJSON: {virtuals: true, transform: transformSchema},
  }
);

module.exports = mongoose.model('Organizations', organizationsSchema);