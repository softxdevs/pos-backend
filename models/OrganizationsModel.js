const mongoose = require('mongoose');
const {transformSchema} = require('../utils/mongoTransformUtils');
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
  },
  {
    timestamps: true,
    toObject: {virtuals: true, transform: transformSchema},
    toJSON: {virtuals: true, transform: transformSchema},
  }
);

module.exports = mongoose.model('Organizations', organizationsSchema);