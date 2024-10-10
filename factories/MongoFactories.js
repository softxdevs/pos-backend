const {transformData} = require('../utils/mongoTransformUtils');
const {asyncTryCatch} = require('../utils/tryCatchUtils');

function cleanDataWithOptions({success, response, options = {}}) {
  const {omittedFieldsToInclude, extraFieldsToOmit} = options;
  if (
    success &&
    response &&
    (omittedFieldsToInclude?.length || extraFieldsToOmit?.length)
  ) {
    return transformData({doc: response, options});
  }
  return response;
}

module.exports.create = async ({model, data, session = null, options = {}}) => {
  let savedData = null;

  const {success, error, response} = await asyncTryCatch(async () => {
    if (Array.isArray(data)) {
      return await model.create(data, {session});
    } else {
      const doc = new model(data);
      return await doc.save({session});
    }
  });

  savedData = cleanDataWithOptions({success, response, options});
  return {success, doc: savedData, error};
};

module.exports.updateOne = async ({
  model,
  query = {},
  data,
  session = null,
  options = {},
  popOpts,
}) => {
  const updateArgs = {new: true, session};

  let updatedDoc = null;

  const {success, error, response} = await asyncTryCatch(
    async () =>
      await model
        .findOneAndUpdate(query, data, updateArgs)
        .populate(popOpts || '')
  );

  updatedDoc = cleanDataWithOptions({success, response, options});
  return {success, doc: updatedDoc, error};
};

module.exports.updateMany = async ({
  model,
  query = {},
  data,
  session = null,
}) => {
  const updateArgs = {new: true, session};

  const {success, error, response} = await asyncTryCatch(
    async () => await model.updateMany(query, data, updateArgs)
  );

  return {success, error, response};
};

module.exports.updateById = async ({
  model,
  id,
  data,
  session = null,
  options = {},
  popOpts,
}) => {
  const query = {_id: id};

  const {success, error, doc} = await this.updateOne({
    model,
    query,
    data,
    session,
    options,
    popOpts,
  });

  return {success, doc, error};
};

module.exports.findOne = async ({model, query = {}, popOpts, options = {}}) => {
  let doc = null;
  const {success, error, response} = await asyncTryCatch(
    async () => await model.findOne(query).populate(popOpts || '')
  );

  doc = cleanDataWithOptions({success, response, options});
  return {success, doc, error};
};

module.exports.find = async ({model, query = {}, popOpts, options = {}}) => {
  let docs = null;
  const {success, error, response} = await asyncTryCatch(
    async () => await model.find(query).populate(popOpts || '')
  );

  docs = cleanDataWithOptions({success, response, options});
  return {success, docs, error};
};

module.exports.findById = async ({model, id, popOpts, options = {}}) => {
  const {success, error, doc} = await this.findOne({
    model,
    query: {_id: id},
    popOpts,
    options,
  });

  return {success, doc, error};
};

module.exports.delete = async ({model, query = {}, options = {}}) => {
  let deletedDoc = null;
  const {success, error, response} = await asyncTryCatch(
    async () => await model.findOneAndDelete(query)
  );

  deletedDoc = cleanDataWithOptions({success, response, options});
  return {success, doc: deletedDoc, error};
};

module.exports.deleteById = async ({model, id, options = {}}) => {
  const {success, error, doc} = await this.delete({
    model,
    query: {_id: id},
    options,
  });

  return {success, error, doc};
};

module.exports.deleteMany = async ({model, query = {}, options = {}}) => {
  const {success, error, response} = await asyncTryCatch(
    async () => await model.deleteMany(query)
  );

  return {success, error, response};
};
