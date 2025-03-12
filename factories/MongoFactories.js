const {transformData} = require('../utils/mongoTransformUtils');
const {asyncTryCatch} = require('../utils/tryCatchUtils');
function cleanDataWithOptions({success, response, options = {}}) {
  const fieldsInclusion = options?.fieldsInclusion || {};

  if (
    success &&
    response &&
    (fieldsInclusion?.omit?.length || fieldsInclusion?.include?.length)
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
}) => {
  const {returnDoc = false, includeDeleted} = options;
  const updateArgs = {new: true, session};
  let updatedDoc = null;

  const {
    success,
    error,
    response: responseObj,
  } = await asyncTryCatch(
    async () =>
      await model
        .updateOne(query, data, updateArgs)
        .setOptions({includeDeleted})
  );

  if (returnDoc && responseObj?.modifiedCount > 0) {
    const {doc} = await this.findOne({
      model,
      query,
      options: {...options, includeDeleted: true},
      session,
    });
    updatedDoc = doc;
  }

  return {success, doc: updatedDoc, error, responseObj};
};

module.exports.findOneAndUpdate = async ({
  model,
  query = {},
  data,
  session = null,
  options = {},
}) => {
  const {includeDeleted, populateFields} = options;
  const updateArgs = {new: true, session};
  let updatedDoc = null;

  const {success, error, response} = await asyncTryCatch(
    async () =>
      await model
        .findOneAndUpdate(query, data, updateArgs)
        .populate(populateFields || '')
        .setOptions({includeDeleted})
  );

  updatedDoc = cleanDataWithOptions({success, response, options});
  return {success, doc: updatedDoc, error};
};

module.exports.updateMany = async ({
  model,
  query = {},
  data,
  session = null,
  options = {},
}) => {
  const updateArgs = {new: true, session};
  const {returnUpdatedDocs = false, includeDeleted} = options;
  let updatedDocs = [];
  let documentIds = [];
  if (returnUpdatedDocs) {
    const {docs} = await this.find({
      model,
      query,
      options: {...options, select: '_id'},
    });
    documentIds = docs;
  }

  const {success, error, response} = await asyncTryCatch(
    async () =>
      await model
        .updateMany(query, data, updateArgs)
        .setOptions({includeDeleted})
  );

  if (documentIds.length > 0) {
    const {docs} = await this.find({
      model,
      query: {_id: {$in: documentIds}},
      options,
      session,
    });
    updatedDocs = docs;
  }

  return {success, error, responseObj: response, docs: updatedDocs};
};

module.exports.updateById = async ({
  model,
  _id,
  data,
  session = null,
  options = {},
}) => {
  return await this.updateOne({
    model,
    query: {_id},
    data,
    session,
    options,
  });
};

module.exports.findOne = async ({
  model,
  query = {},
  options = {},
  session = null,
}) => {
  let doc = null;
  const popOpts = options?.populateFields;
  const includeDeleted = options?.includeDeleted;

  const {success, error, response} = await asyncTryCatch(
    async () =>
      await model
        .findOne(query)
        .session(session)
        .populate(popOpts || '')
        .setOptions({includeDeleted})
  );

  doc = cleanDataWithOptions({success, response, options});
  return {success, doc, error};
};

module.exports.find = async ({
  model,
  query = {},
  options = {},
  session = null,
}) => {
  let docs = null;
  // queryProperties includes sort, limit, skip etc
  const {
    populateFields,
    queryProperties = {},
    includeDeleted,
    select,
  } = options;

  const {success, error, response} = await asyncTryCatch(
    async () =>
      await model
        .find(query, null, queryProperties)
        .session(session)
        .populate(populateFields || '')
        .select(select)
        .setOptions({includeDeleted})
  );

  docs = cleanDataWithOptions({success, response, options});
  return {success, docs, error};
};

module.exports.findAll = async ({model, options = {}, session = null}) =>
  await this.find({
    model,
    query: {},
    options,
    session,
  });

module.exports.findById = async ({model, _id, options = {}, session = null}) =>
  await this.findOne({
    model,
    query: {_id},
    options,
    session,
  });

module.exports.findOneAndDelete = async ({
  model,
  query = {},
  session = null,
  options = {},
}) => {
  let deletedDoc = null;
  const {success, error, response} = await asyncTryCatch(
    async () => await model.findOneAndDelete(query, {session})
  );

  deletedDoc = cleanDataWithOptions({success, response, options});
  return {success, doc: deletedDoc, error};
};

module.exports.deleteOne = async ({
  model,
  query = {},
  session = null,
  options = {},
}) => {
  const {returnDoc = false} = options;

  let deletedDoc = null;

  if (returnDoc) {
    const {doc} = await this.findOne({
      model,
      query,
      options,
      session,
    });
    deletedDoc = doc;
  }

  const {
    success,
    error,
    response: responseObj,
  } = await asyncTryCatch(async () => await model.deleteOne(query, {session}));

  return {success, doc: deletedDoc, error, responseObj};
};

module.exports.delete = async ({
  model,
  query = {},
  options = {},
  session = null,
}) => {
  const hardDelete = options?.hardDelete;
  if (!hardDelete)
    return await this.updateOne({
      model,
      query,
      data: {deletedAt: new Date()},
      options,
      session,
    });
  else return await this.deleteOne({model, options, query, session});
};

module.exports.deleteById = async ({
  model,
  _id,
  options = {},
  session = null,
}) =>
  await this.delete({
    model,
    query: {_id},
    options,
    session,
  });

module.exports.hardDeleteMany = async ({model, query = {}, session = null}) => {
  const {success, error, response} = await asyncTryCatch(
    async () => await model.deleteMany(query, {session})
  );

  return {success, error, response};
};

module.exports.deleteMany = async ({
  model,
  query = {},
  options = {},
  session = null,
}) => {
  const hardDelete = options?.hardDelete;
  if (!hardDelete)
    return await this.updateMany({
      model,
      query,
      data: {deletedAt: new Date()},
      options,
      session,
    });
  else return await this.hardDeleteMany({model, query, session});
};
module.exports.aggregate = async ({model, pipeline, options}) => {
  const includeDeleted = options?.includeDeleted;
  const {success, error, response} = await asyncTryCatch(
    async () => await model.aggregate(pipeline, {includeDeleted})
  );

  const docs = cleanDataWithOptions({success, response, options});
  return {success, docs, error};
};
