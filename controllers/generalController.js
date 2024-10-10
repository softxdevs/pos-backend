const {GeneralResponsesFactory, GeneralErrorsFactory} = require('../factories');
const {GeneralServices} = require('../services');

module.exports = class GeneralController {
  static create({model, key, data, options}) {
    return async (req, res, next) => {
      const {success, doc, error} = await GeneralServices.create({
        data,
        model,
        options,
      });
      if (doc) {
        next(GeneralResponsesFactory.dataSavedSuccessfully({data: doc, key}));
      }
      if (!success) throw error;
    };
  }

  static find({model, key, query, options}) {
    // Method for finding all documents without a login user
    return async (req, res, next) => {
      const {success, docs, error} = await GeneralServices.find({
        model,
        options,
        query,
      });
      if (!success) throw error;
      if (docs) {
        next(
          GeneralResponsesFactory.dataRetrievedSuccessfully({data: docs, key})
        );
      } else {
        next(GeneralErrorsFactory.notFoundErr());
      }
    };
  }

  static findAll({model, key, options}) {
    return async (req, res, next) => {
      const {success, docs, error} = await GeneralServices.findAll({
        model,
        options,
      });
      if (!success) throw error;
      if (docs) {
        next(
          GeneralResponsesFactory.dataRetrievedSuccessfully({data: docs, key})
        );
      } else {
        next(GeneralErrorsFactory.notFoundErr());
      }
    };
  }
  static findAllByUserId({model, id, key, options}) {
    // Method for finding all documents with a login user
    return async (req, res, next) => {
      const {success, docs, error} = await GeneralServices.findAllByUserId({
        model,
        id,
        options,
      });
      if (!success) throw error;
      if (docs) {
        next(
          GeneralResponsesFactory.dataRetrievedSuccessfully({data: docs, key})
        );
      } else {
        next(GeneralErrorsFactory.notFoundErr());
      }
    };
  }

  static updateById({model, key, id, data, options}) {
    return async (req, res, next) => {
      const {success, doc, error} = await GeneralServices.updateById({
        id,
        model,
        data,
        options,
      });
      if (!success) throw error;
      if (!doc) {
        next(GeneralErrorsFactory.notFoundErr());
      } else {
        next(GeneralResponsesFactory.dataUpdatedSuccessfully({data: doc, key}));
      }
    };
  }

  static delete({model, query, key, options}) {
    return async (req, res, next) => {
      const {success, doc, error} = await GeneralServices.delete({
        query,
        model,
        options,
      });
      if (!success) throw error;

      if (!doc) {
        next(GeneralErrorsFactory.notFoundErr());
      } else {
        next(GeneralResponsesFactory.dataDeletedSuccessfully({data: doc, key}));
      }
    };
  }

  static deleteById({model, id, key, options}) {
    return async (req, res, next) => {
      const {success, doc, error} = await GeneralServices.deleteById({
        id,
        model,
        options,
      });
      if (!success) throw error;

      if (!doc) {
        next(GeneralErrorsFactory.notFoundErr());
      } else {
        next(GeneralResponsesFactory.dataDeletedSuccessfully({data: doc, key}));
      }
    };
  }
};
