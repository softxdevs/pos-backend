const {transformData} = require('../utils/transformSchema');

module.exports.create = async ({model, data, session, options = {}}) => {
  let savedData;

  if (Array.isArray(data)) {
    savedData = await model.create(data, {session});
  } else {
    const doc = new model(data);
    savedData = await doc.save({session});
  }

  if (savedData) {
    savedData = transformData({doc: savedData, options});
  }

  return {success: !!savedData, doc: savedData};
};

module.exports.updateOne = async ({
  model,
  query = {},
  data,
  session,
  options = {},
}) => {
  const updateArgs = {new: true, session};
  let updatedDoc = await model.findOneAndUpdate(query, data, updateArgs);

  if (updatedDoc) {
    updatedDoc = transformData({doc: updatedDoc, options});
  }
  return {success: true, doc: updatedDoc};
};

module.exports.updateMany = async ({model, query = {}, data, session}) => {
  const updateArgs = {new: true, session};
  const updatedDocs = await model.updateMany(query, data, updateArgs);
  let docs = [];

  if (updatedDocs.length > 0) {
    docs = {data: updatedDocs};
  }

  return {success: true, docs};
};

module.exports.findOne = async ({model, query = {}, popOpts, options = {}}) => {
  let doc = await model.findOne(query).populate(popOpts || '');

  if (doc) {
    doc = transformData({doc, options});
  }
  return {success: true, doc};
};

module.exports.find = async ({model, query = {}, options = {}}) => {
  let docs = await model.find(query);

  if (docs?.length > 0) {
    docs = transformData({doc: docs, options});
  }

  return {success: true, docs};
};

module.exports.delete = async ({model, id, options = {}}) => {
  let deletedDoc = await model.findOneAndDelete({_id: id});

  if (deletedDoc) {
    deletedDoc = transformData({doc: deletedDoc, options});
  }

  return {success: true, doc: deletedDoc};
};
