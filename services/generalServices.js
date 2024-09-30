const {MongosFactory} = require('../factories');

module.exports = class GeneralServices {
  static async create({data, model, options}) {
    let session = null;
    try {
      const {doc, success} = await MongosFactory.create(
        model,
        data,
        session,
        options
      );
      return {success, doc};
    } catch (error) {
      return {success: false, error};
    }
  }

  static async findAll({model, options}) {
    // Method for finding all documents without a login user
    try {
      let query = {};
      const {docs, success} = await MongosFactory.find(model, query, options);
      return {success, docs};
    } catch (error) {
      return {success: false, error};
    }
  }
  static async findAllByUserId({user, model}) {
    // Method for finding all documents associated with a login user
    try {
      let query = {user};
      const {docs, success} = await MongosFactory.find(model, query);
      return {success, docs};
    } catch (error) {
      return {success: false, error};
    }
  }
  static async findOne({query, model}) {
    // query can be for example {_id: id} , {status: "active"}
    try {
      const {doc, success} = await MongosFactory.findOne(model, query);
      return {success, doc};
    } catch (error) {
      return {success: false, error};
    }
  }

  static async update({id, model, data, options = {}}) {
    let session = null;
    try {
      let query = {_id: id};
      const {doc, success} = await MongosFactory.updateOne(
        model,
        query,
        data,
        session,
        options
      );
      return {success, doc};
    } catch (error) {
      return {success: false, error};
    }
  }

  static async delete({id, model, options}) {
    try {
      const {doc, success} = await MongosFactory.delete(model, id, options);
      return {success, doc};
    } catch (error) {
      return {success: false, error};
    }
  }
};
