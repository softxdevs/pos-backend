const {GeneralResponsesFactory} = require('../factories');
const {GeneralServices} = require('../services');

module.exports = class GeneralController {
  static async create(req, res, next, model) {
    const data = req.body;
    const {success, doc, error} = await GeneralServices.create({
      data,
      model,
    });
    if (success) {
      return next(GeneralResponsesFactory.dataSavedSuccessfully({data: doc}));
    }
    if (error) throw error;
  }

  static async findAll(req, res, next, model) {
    const {success, docs, error} = await GeneralServices.findAll({model});
    if (success) {
      return next(GeneralResponsesFactory.getDataSuccessfully({data: docs}));
    }
    if (error) throw error;
  }

  static async update(req, res, next, model) {
    const {id} = req.params;
    const data = req.body;
    const {success, doc, error} = await GeneralServices.update({
      id,
      model,
      data,
    });
    if (success) {
      return next(GeneralResponsesFactory.dataUpdatedSuccessfully({data: doc}));
    }
    if (error) throw error;
  }

  static async delete(req, res, next, model) {
    const {id} = req.params;
    const {success, doc, error} = await GeneralServices.delete({
      id,
      model,
    });
    if (success) {
      return next(GeneralResponsesFactory.dataDeletedSuccessfully({data: doc}));
    }
    if (error) throw error;
  }
};
