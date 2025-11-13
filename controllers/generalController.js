const {
  GeneralResponsesFactories,
  GeneralErrorsFactories,
} = require('../factories');
const {GeneralServices} = require('../services');
const {createOptions, isDocumentDuplicationError} = require('../utils');

module.exports = class GeneralController {
  static create({model, key, data, options}) {
    return async (req, res, next) => {
      const {doc, error} = await GeneralServices.create({
        model,
        data,
        options,
      })({req});

      if (isDocumentDuplicationError({error})) {
        throw GeneralErrorsFactories.duplicateRecordErr({error});
      }

      if (error) throw error;

      if (doc) {
        return GeneralResponsesFactories.dataSavedSuccessfully({
          data: doc,
          key,
        });
      }
    };
  }

  static find({model, query, key, options}) {
    // Method for finding all documents without a login user
    return async (req, res, next) => {
      const {success, docs, error} = await GeneralServices.find({
        model,
        query,
        options: createOptions({
          originalOptions: options,
        }),
      })({req});
      if (!success) throw error;
      if (docs) {
        return GeneralResponsesFactories.dataRetrievedSuccessfully({
          data: docs,
          key,
        });
      } else {
        throw GeneralErrorsFactories.notFoundErr();
      }
    };
  }

  static findAll({model, key, options}) {
    return async (req, res, next) => {
      const {success, docs, error} = await GeneralServices.find({
        model,
        options: createOptions({
          originalOptions: options,
        }),
      })({req});
      if (!success) throw error;
      if (docs) {
        return GeneralResponsesFactories.dataRetrievedSuccessfully({
          data: docs,
          key,
        });
      } else {
        throw GeneralErrorsFactories.notFoundErr();
      }
    };
  }
  static findAllByUserId({model, _id, key, options}) {
    // Method for finding all documents with a login user
    return async (req, res, next) => {
      const {success, docs, error} = await GeneralServices.findAllByUserId({
        model,
        _id,
        options: createOptions({
          originalOptions: options,
        }),
      })({req});
      if (!success) throw error;
      if (docs) {
        return GeneralResponsesFactories.dataRetrievedSuccessfully({
          data: docs,
          key,
        });
      } else {
        throw GeneralErrorsFactories.notFoundErr();
      }
    };
  }

  static updateById({model, _id, key, data, options}) {
    return async (req, res, next) => {
      const {doc, error} = await GeneralServices.findByIdAndUpdate({
        model,
        _id,
        data,
        options: createOptions({
          originalOptions: options,
        }),
      })({req});

      if (isDocumentDuplicationError({error})) {
        throw GeneralErrorsFactories.duplicateRecordErr({error});
      }

      if (error) throw error;

      if (!doc) {
        throw GeneralErrorsFactories.notFoundErr();
      }

      return GeneralResponsesFactories.dataUpdatedSuccessfully({
        data: doc,
        key,
      });
    };
  }

  static delete({model, query, key, options}) {
    return async (req, res, next) => {
      const {success, doc, error} = await GeneralServices.findOneAndDelete({
        model,
        query,
        options: createOptions({
          originalOptions: options,
        }),
      })({req});
      if (!success) throw error;

      if (!doc) {
        throw GeneralErrorsFactories.notFoundErr();
      } else {
        return GeneralResponsesFactories.dataDeletedSuccessfully({
          data: doc,
          key,
        });
      }
    };
  }

  static deleteById({model, _id, key, options}) {
    return async (req, res, next) => {
      const {success, doc, error} = await GeneralServices.findByIdAndDelete({
        model,
        _id,
        options: createOptions({
          originalOptions: options,
        }),
      })({req});
      if (!success) throw error;

      if (!doc) {
        throw GeneralErrorsFactories.notFoundErr();
      } else {
        return GeneralResponsesFactories.dataDeletedSuccessfully({
          data: doc,
          key,
        });
      }
    };
  }
};
