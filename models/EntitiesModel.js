const mongoose = require('mongoose');
const {Schema} = mongoose;

const entitiesSchema = new Schema(
  {
    title: {
      type: String,
      required: [true, 'It must have a title'],
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: 'Users',
      required: true,
    },
  },
  {timestamps: true, toObject: {virtuals: true}, toJSON: {virtuals: true}}
);

module.exports = mongoose.model('Entities', entitiesSchema);
