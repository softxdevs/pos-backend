const {MongosFactory} = require('../factories');

module.exports = class GeneralServices {
  static async create({model, data, options, session}) {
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

  static async find({model, query, options}) {
    // Method for finding all documents without a login user
    try {
      const {docs, success} = await MongosFactory.find({model, query, options});
      return {success, docs};
    } catch (error) {
      return {success: false, error};
    }
  }
  static async findAllByUserId({model, id, options}) {
    // Method for finding all documents associated with a login user
    try {
      let query = {user: id};
      const {docs, success} = await MongosFactory.find({model, query, options});
      return {success, docs};
    } catch (error) {
      return {success: false, error};
    }
  }
  static async findOne({model, query, options}) {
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

  static async updateById({model, id, data, options, session}) {
    try {
      const {doc, success} = await MongosFactory.updateById({
        model,
        id,
        data,
        options,
        session,
      });
      return {success, doc};
    } catch (error) {
      return {success: false, error};
    }
  }

  static async delete({model, query, options}) {
    try {
      const {doc, success} = await MongosFactory.delete({
        model,
        query,
        options,
      });
      return {success, doc};
    } catch (error) {
      return {success: false, error};
    }
  }

  static async deleteById({model, id, options}) {
    try {
      const {doc, success} = await MongosFactory.deleteById({
        model,
        id,
        options,
      });
      return {success, doc};
    } catch (error) {
      return {success: false, error};
    }
  }
};
