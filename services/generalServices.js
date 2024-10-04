const {MongosFactory} = require('../factories');

module.exports = class GeneralServices {
  static async create({data, model, session, options}) {
    try {
      const {doc, success} = await MongosFactory.create({
        model,
        data,
        session,
        options,
      });
      return {success, doc};
    } catch (error) {
      return {success: false, error};
    }
  }

  static async findAll({model, query, options}) {
    // Method for finding all documents without a login user
    try {
      const {docs, success} = await MongosFactory.find({model, query, options});
      return {success, docs};
    } catch (error) {
      return {success: false, error};
    }
  }
  static async findAllByUserId({user, model, options}) {
    // Method for finding all documents associated with a login user
    try {
      let query = {user};
      const {docs, success} = await MongosFactory.find({model, query, options});
      return {success, docs};
    } catch (error) {
      return {success: false, error};
    }
  }
  static async findOne({query, model, options}) {
    // query can be for example {_id: id} , {status: "active"}
    try {
      const {doc, success} = await MongosFactory.findOne({
        model,
        query,
        options,
      });
      return {success, doc};
    } catch (error) {
      return {success: false, error};
    }
  }

  static async updateById({query, model, data, options, session}) {
    try {
      const {doc, success} = await MongosFactory.updateOne({
        model,
        query,
        data,
        options,
        session,
      });
      return {success, doc};
    } catch (error) {
      return {success: false, error};
    }
  }

  static async delete({id, model, options}) {
    try {
      const {doc, success} = await MongosFactory.delete({model, id, options});
      return {success, doc};
    } catch (error) {
      return {success: false, error};
    }
  }
};
