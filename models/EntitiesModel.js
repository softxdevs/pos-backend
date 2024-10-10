const mongoose = require('mongoose');
const {transformSchema} = require('../utils/mongoTransformUtils');
const {Schema} = mongoose;

const entitiesSchema = new Schema(
  {
    title: {
      type: String,
      required: [true, 'It must have a title'],
    },
  },
  {
    timestamps: true,
    toObject: {virtuals: true, transform: transformSchema},
    toJSON: {virtuals: true, transform: transformSchema},
  }
);

module.exports = mongoose.model('Entities', entitiesSchema);
