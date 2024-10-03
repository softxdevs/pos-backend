const {transformData} = require('../utils/transformSchema');
const {asyncTryCatch} = require('../utils/tryCatchUtils');

module.exports.create = async ({model, data, session, options = {}}) => {
  const {success, output, error} = await asyncTryCatch({
    fn: async () => {
      if (Array.isArray(data)) {
        return await model.create(data, {session});
      } else {
        const doc = new model(data);
        return await doc.save({session});
      }
    },
  });

  let savedData = output;

  if (savedData) {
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

  const {success, output, error} = await asyncTryCatch({
    fn: async () => await model.findOneAndUpdate(query, data, updateArgs),
  });

  let updatedDoc = output;

  if (updatedDoc) {
    updatedDoc = transformData({doc: updatedDoc, options});
  }
  return {success, doc: updatedDoc, error};
};

module.exports.updateMany = async ({model, query = {}, data, session}) => {
  const updateArgs = {new: true, session};

  const {
    success,
    output: updatedDocs,
    error,
  } = await asyncTryCatch({
    fn: async () => await model.updateMany(query, data, updateArgs),
  });

  let docs = [];

  if (updatedDocs?.length > 0) {
    docs = {data: updatedDocs};
  }

  return {success, docs, error};
};

module.exports.findOne = async ({model, query = {}, popOpts, options = {}}) => {
  const {success, output, error} = await asyncTryCatch({
    fn: async () => await model.findOne(query).populate(popOpts || ''),
  });

  let doc = output;

  if (doc) {
    doc = transformData({doc, options});
  }

  return {success, doc, error};
};

module.exports.find = async ({model, query = {}, options = {}}) => {
  const {success, output, error} = await asyncTryCatch({
    fn: async () => await model.find(query),
  });

  let docs = output;

  if (docs?.length > 0) {
    docs = transformData({doc: docs, options});
  }

  return {success, docs, error};
};

module.exports.delete = async ({model, id, options = {}}) => {
  const {success, output, error} = await asyncTryCatch({
    fn: async () => await model.findOneAndDelete({_id: id}),
  });

  let deletedDoc = output;

  if (deletedDoc) {
    deletedDoc = transformData({doc: deletedDoc, options});
  }

  return {success, doc: deletedDoc, error};
};
