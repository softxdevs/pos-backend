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

async function hardDeleteMany({model, query = {}, session = null}) {
  const {success, error, response} = await asyncTryCatch(
    async () => await model.deleteMany(query).session(session)
  );

  return {
    success,
    error,
    responseObj: response,
    areDocumentsDeleted: response.deletedCount > 0,
  };
}

async function hardDeleteOne({model, query = {}, session = null}) {
  const {success, error, response} = await asyncTryCatch(
    async () => await model.deleteOne(query).session(session)
  );

  return {
    success,
    error,
    responseObj: response,
    isDocumentDeleted: response.deletedCount > 0,
  };
}

async function updateOne({
  model,
  data,
  query = {},
  session = null,
  options = {},
}) {
  const {includeDeleted} = options;

  const {success, error, response} = await asyncTryCatch(
    async () =>
      await model
        .updateOne(query, data)
        .session(session)
        .setOptions({includeDeleted})
  );

  return {
    success,
    error,
    responseObj: response,
    isDocumentUpdated: response.modifiedCount > 0,
  };
}

async function updateMany({
  model,
  data,
  query = {},
  options = {},
  session = null,
}) {
  const {includeDeleted} = options;

  const {success, error, response} = await asyncTryCatch(
    async () =>
      await model
        .updateMany(query, data)
        .session(session)
        .setOptions({includeDeleted})
  );

  return {
    success,
    error,
    responseObj: response,
    areDocumentsUpdated: response.modifiedCount > 0,
  };
}

// CREATE FUNCTIONS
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

// FIND FUNCTIONS
module.exports.find = async ({
  model,
  query = {},
  options = {},
  session = null,
}) => {
  let docs = null;

  // queryProperties includes sort, limit, skip etc
  const {
    populateFields = '',
    queryProperties = {},
    includeDeleted,
    select,
  } = options;

  const {success, error, response} = await asyncTryCatch(
    async () =>
      await model
        .find(query, null, queryProperties)
        .populate(populateFields)
        .select(select)
        .session(session)
        .setOptions({includeDeleted})
  );

  docs = cleanDataWithOptions({success, response, options});

  return {success, docs, error};
};

module.exports.findOne = async ({
  model,
  query = {},
  options = {},
  session = null,
}) => {
  let doc = null;

  const {populateFields = '', includeDeleted, select} = options;

  const {success, error, response} = await asyncTryCatch(
    async () =>
      await model
        .findOne(query)
        .populate(populateFields)
        .select(select)
        .session(session)
        .setOptions({includeDeleted})
  );

  doc = cleanDataWithOptions({success, response, options});

  return {success, doc, error};
};

module.exports.findById = async ({model, _id, session = null, options = {}}) =>
  await this.findOne({
    model,
    query: {_id},
    options,
    session,
  });

// UPDATE FUNCTIONS

// findOneAndUpdate function is used to update a single document and return the updated document
module.exports.findOneAndUpdate = async ({
  model,
  query = {},
  data,
  session = null,
  options = {},
}) => {
  const {includeDeleted, populateFields = '', select} = options;

  const {
    success,
    error,
    response: doc,
  } = await asyncTryCatch(
    async () =>
      await model
        .findOneAndUpdate(query, data, {new: true})
        .populate(populateFields)
        .select(select)
        .session(session)
        .setOptions({includeDeleted})
  );

  const updatedDoc = cleanDataWithOptions({success, response: doc, options});

  return {success, doc: updatedDoc, error, isDocumentUpdated: !!doc};
};

// findByIdAndUpdate function is used to update a single document only by _id and return the updated document
module.exports.findByIdAndUpdate = async ({
  model,
  _id,
  data,
  session = null,
  options = {},
}) =>
  await this.findOneAndUpdate({
    model,
    query: {_id},
    data,
    session,
    options,
  });

// findAllAndUpdate function is used to update multiple documents and return the updated documents
module.exports.findAllAndUpdate = async ({
  model,
  query = {},
  data,
  session = null,
  options = {},
}) => {
  let updatedDocs = [];
  const {includeDeleted} = options;

  const {docs: documentIds} = await this.find({
    model,
    query,
    options: {includeDeleted, select: '_id'}, // these are the only options we need in the first find, while in the next one we'll pass all the options eventually. This is just to get ids of the documents to be updated
  });

  const {success, error, areDocumentsUpdated} = await updateMany({
    data,
    model,
    query,
    session,
    options,
  });

  if (documentIds.length > 0) {
    const {docs} = await this.find({
      model,
      query: {_id: {$in: documentIds}},
      options,
      session,
    });
    updatedDocs = docs;
  }

  return {success, error, docs: updatedDocs, areDocumentsUpdated};
};

// updateOne function is used to update a single document but doest not return the updated document
module.exports.updateOne = async ({
  model,
  query = {},
  data,
  session = null,
  options = {},
}) =>
  await updateOne({
    model,
    query,
    data,
    session,
    options,
  });

// updateMany function is used to update multiple documents but doest not return the updated documents
module.exports.updateMany = async ({
  model,
  query = {},
  data,
  session = null,
  options = {},
}) =>
  await updateMany({
    data,
    model,
    query,
    session,
    options,
  });

// DELETE FUNCTIONS

// findOneAndDelete function is used to delete a single document and return the deleted document
module.exports.findOneAndDelete = async ({
  model,
  query = {},
  session = null,
  options = {},
}) => {
  const {hardDelete, populateFields = '', select} = options;
  let {success, error, doc} = {};

  if (hardDelete) {
    ({
      success,
      error,
      response: doc,
    } = await asyncTryCatch(
      async () =>
        await model
          .findOneAndDelete(query)
          .populate(populateFields)
          .select(select)
          .session(session)
    ));
  } else {
    ({
      success,
      error,
      response: doc,
    } = await asyncTryCatch(
      async () =>
        await model
          .findOneAndUpdate(query, {deletedAt: new Date()}, {new: true})
          .populate(populateFields)
          .select(select)
          .session(session)
    ));
  }

  const deletedDoc = cleanDataWithOptions({success, response: doc, options});

  return {success, doc: deletedDoc, error, isDocumentDeleted: !!doc};
};

// findByIdAndDelete function is used to delete a single document only by _id and return the deleted document
module.exports.findByIdAndDelete = async ({
  model,
  _id,
  options = {},
  session = null,
}) => await this.findOneAndDelete({model, query: {_id}, options, session});

// findAllAndDelete function is used to delete multiple documents and return the deleted documents
module.exports.findAllAndDelete = async ({
  model,
  query = {},
  options = {},
  session = null,
}) => {
  const {hardDelete} = options;
  let {success, error, areDocumentsDeleted} = {};

  const {docs: documentsToBeDeleted} = await this.find({
    model,
    query,
    options,
    session,
  });
  if (hardDelete) {
    ({error, success, areDocumentsDeleted} = await hardDeleteMany({
      model,
      query,
      session,
    }));
  } else {
    const deletedAt = new Date();
    ({
      error,
      success,
      areDocumentsUpdated: areDocumentsDeleted,
    } = await this.updateMany({
      model,
      query,
      data: {deletedAt},
      options,
      session,
    }));

    //  Update the `deletedAt` field in each document to mark them as soft-deleted.
    documentsToBeDeleted.forEach((doc) => (doc.deletedAt = deletedAt));
  }

  const deleteType = hardDelete ? 'hardDelete' : 'softDelete';

  return {
    success,
    error,
    docs: documentsToBeDeleted,
    deleteType,
    areDocumentsDeleted,
  };
};

// deleteOne function is used to delete a single document but doest not return the deleted document
module.exports.deleteOne = async ({
  model,
  query = {},
  session = null,
  options = {},
}) => {
  const {hardDelete} = options;
  let {success, error, responseObj, isDocumentDeleted} = {};

  if (hardDelete) {
    ({error, responseObj, success, isDocumentDeleted} = await hardDeleteOne({
      model,
      options,
      query,
      session,
    }));
  } else {
    ({
      error,
      responseObj,
      success,
      isDocumentUpdated: isDocumentDeleted,
    } = await this.updateOne({
      model,
      query,
      data: {deletedAt: new Date()},
      options,
      session,
    }));
  }

  const deleteType = hardDelete ? 'hardDelete' : 'softDelete';

  return {
    success,
    error,
    responseObj,
    deleteType,
    isDocumentDeleted,
  };
};

// deleteMany function is used to delete multiple documents but doest not return the deleted documents
module.exports.deleteMany = async ({
  model,
  query = {},
  session = null,
  options = {},
}) => {
  const {hardDelete} = options;
  let {success, error, responseObj, areDocumentsDeleted} = {};
  if (hardDelete) {
    ({error, responseObj, success, areDocumentsDeleted} = await hardDeleteMany({
      model,
      query,
      session,
    }));
  } else {
    ({
      error,
      responseObj,
      success,
      areDocumentsUpdated: areDocumentsDeleted,
    } = await this.updateMany({
      model,
      query,
      data: {deletedAt: new Date()},
      session,
      options,
    }));
  }

  const deleteType = hardDelete ? 'hardDelete' : 'softDelete';

  return {
    success,
    error,
    responseObj,
    deleteType,
    areDocumentsDeleted,
  };
};

// AGGREGATE FUNCTION
module.exports.aggregate = async ({model, pipeline, options}) => {
  const {includeDeleted} = options;

  const {success, error, response} = await asyncTryCatch(
    async () => await model.aggregate(pipeline, {includeDeleted})
  );

  const docs = cleanDataWithOptions({success, response, options});

  return {success, docs, error};
};
