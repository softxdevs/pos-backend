const {MongosFactory} = require('../factories');

module.exports = class GeneralServices {
  static async create({model, data, options, session, extra}) {
    return await MongosFactory.create({
      model,
      data,
      session,
      options,
    })({extra});
  }

  static async find({model, query, options, extra}) {
    return await MongosFactory.find({
      model,
      query,
      options,
    })({extra});
  }

  static async findOne({model, query, options, extra}) {
    // query can be for example {_id} , {status: "active"}
    return await MongosFactory.findOne({
      model,
      query,
      options,
    })({extra});
  }

  static async updateOne({model, query, data, options, session, extra}) {
    return await MongosFactory.updateOne({
      model,
      query,
      data,
      options,
      session,
    })({extra});
  }
  static async updateMany({model, query, data, options, session, extra}) {
    return await MongosFactory.updateMany({
      model,
      query,
      data,
      options,
      session,
    })({extra});
  }

  static async findAllByUserId({model, _id, options, extra}) {
    // Method for finding all documents associated with a login user
    let query = {user: _id};

    return await MongosFactory.find({
      model,
      query,
      options,
    })({extra});
  }

  static async findOneAndUpdate({model, query, data, options, session, extra}) {
    // query can be for example {_id} , {status: "active"}
    return await MongosFactory.findOneAndUpdate({
      model,
      query,
      data,
      options,
      session,
    })({extra});
  }

  static async findByIdAndUpdate({model, _id, data, options, session, extra}) {
    return await MongosFactory.findByIdAndUpdate({
      model,
      _id,
      data,
      options,
      session,
    })({extra});
  }

  static async findAllAndUpdate({model, query, data, options, session, extra}) {
    return await MongosFactory.findAllAndUpdate({
      model,
      query,
      data,
      options,
      session,
    })({extra});
  }

  static async findOneAndDelete({model, query, options, session, extra}) {
    // query can be for example {_id} , {status: "active
    return await MongosFactory.findOneAndDelete({
      model,
      query,
      options,
      session,
    })({extra});
  }

  static async findByIdAndDelete({model, _id, options, session, extra}) {
    return await MongosFactory.findByIdAndDelete({
      model,
      _id,
      options,
      session,
    })({extra});
  }

  static async findAllAndDelete({model, query, options, session, extra}) {
    return await MongosFactory.findAllAndDelete({
      model,
      query,
      options,
      session,
    })({extra});
  }

  static async aggregate({model, pipeline, options, extra}) {
    return await MongosFactory.aggregate({
      model,
      pipeline,
      options,
    })({extra});
  }
  static async countDocuments({model, query, options, extra}) {
    return await MongosFactory.countDocuments({
      model,
      query,
      options,
    })({extra});
  }
};
