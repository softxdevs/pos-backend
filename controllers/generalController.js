const {GeneralResponsesFactory, GeneralErrorsFactory} = require('../factories');
const {GeneralServices} = require('../services');

module.exports = class GeneralController {
  static async create(req, res, next, model, key) {
    const data = req.body;
    const {doc, error} = await GeneralServices.create({
      data,
      model,
    });

    if (doc) {
      return next(
        GeneralResponsesFactory.dataSavedSuccessfully({data: doc, key})
      );
    }
    if (error) throw error;
  }

  static async findAll(req, res, next, model, key) {
    // Method for finding all documents without a login user
    const {docs, error} = await GeneralServices.findAll({model});
    if (error) throw error;
    if (docs) {
      return next(
        GeneralResponsesFactory.dataRetrievedSuccessfully({data: docs, key})
      );
    } else {
      return next(GeneralErrorsFactory.notFoundErr());
    }
  }
  static async findAllByUserId(req, res, next, model, key) {
    // Method for finding all documents with a login user
    const {docs, error} = await GeneralServices.findAllByUserId({
      model,
      user: req.jwtToken.user.id,
    });
    if (error) throw error;
    if (docs) {
      return next(
        GeneralResponsesFactory.dataRetrievedSuccessfully({data: docs, key})
      );
    } else {
      return next(GeneralErrorsFactory.notFoundErr());
    }
  }

  static async update(req, res, next, model, key) {
    const {id} = req.params;
    const data = req.body;
    const {doc, error} = await GeneralServices.update({
      id,
      model,
      data,
    });
    if (error) throw error;
    if (!doc) {
      return next(GeneralErrorsFactory.notFoundErr());
    } else {
      return next(
        GeneralResponsesFactory.dataUpdatedSuccessfully({data: doc, key})
      );
    }
  }

  static async delete(req, res, next, model, key) {
    const {id} = req.params;
    const {doc, error} = await GeneralServices.delete({
      id,
      model,
    });
    if (error) throw error;

    if (!doc) {
      return next(GeneralErrorsFactory.notFoundErr());
    } else {
      return next(
        GeneralResponsesFactory.dataDeletedSuccessfully({data: doc, key})
      );
    }
  }
};
