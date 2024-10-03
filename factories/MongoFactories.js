const {transformData} = require('../utils/transformSchema');
const {asyncTryCatch} = require('../utils/tryCatchUtils');

module.exports.create = async ({model, data, session, options = {}}) => {
  let savedData = null;

  const {success, error} = await asyncTryCatch({
    fn: async () => {
      if (Array.isArray(data)) {
        savedData = await model.create(data, {session});
      } else {
        const doc = new model(data);
        savedData = await doc.save({session});
      }
    },
  });

  if (success && savedData) {
    savedData = transformData({doc: savedData, options});
  }

  return {success, doc: savedData, error};
};

module.exports.updateOne = async ({
  model,
  query = {},
  data,
  session,
  options = {},
}) => {
  const updateArgs = {new: true, session};

  let updatedDoc = null;

  const {success, error} = await asyncTryCatch({
    fn: async () => {
      updatedDoc = await model.findOneAndUpdate(query, data, updateArgs);
    },
  });

  if (success && updatedDoc) {
    updatedDoc = transformData({doc: updatedDoc, options});
  }
  return {success, doc: updatedDoc, error};
};

module.exports.updateMany = async ({model, query = {}, data, session}) => {
  const updateArgs = {new: true, session};

  const {success, error} = await asyncTryCatch({
    fn: async () => await model.updateMany(query, data, updateArgs),
  });

  return {success, error};
};

module.exports.findOne = async ({model, query = {}, popOpts, options = {}}) => {
  let doc = null;
  const {success, error} = await asyncTryCatch({
    fn: async () => {
      doc = await model.findOne(query).populate(popOpts || '');
    },
  });

  if (success && doc) {
    doc = transformData({doc, options});
  }

  return {success, doc, error};
};

module.exports.find = async ({model, query = {}, options = {}}) => {
  let docs = null;
  const {success, error} = await asyncTryCatch({
    fn: async () => {
      docs = await model.find(query);
    },
  });

  if (success && docs?.length > 0) {
    docs = transformData({doc: docs, options});
  }

  return {success, docs, error};
};

module.exports.delete = async ({model, id, options = {}}) => {
  let deletedDoc = null;
  const {success, error} = await asyncTryCatch({
    fn: async () => {
      deletedDoc = await model.findOneAndDelete({_id: id});
    },
  });

  if (success && deletedDoc) {
    deletedDoc = transformData({doc: deletedDoc, options});
  }

  return {success, doc: deletedDoc, error};
};
