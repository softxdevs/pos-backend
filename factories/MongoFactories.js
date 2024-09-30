module.exports.create = async (model, data, session, options = {}) => {
  let savedData;

  if (Array.isArray(data)) {
    savedData = await model.create(data, {session});
  } else {
    const doc = new model(data);
    savedData = await doc.save({session});
  }

  const args = {data: savedData};
  const doc = args;

  if (
    options?.omittedFieldsToInclude?.length ||
    options?.extraFieldsToOmit?.length
  ) {
    if (Array.isArray(savedData)) {
      doc.data = savedData.map((doc) => doc.toObject(options));
    } else {
      doc.data = savedData.toObject(options);
    }
  }
  return {success: !!savedData, doc: doc?.data};
};

module.exports.updateOne = async (
  model,
  query,
  data,
  session,
  options = {}
) => {
  const updateArgs = {new: true, session};
  const updatedDoc = await model.findOneAndUpdate(query, data, updateArgs);
  let doc = null;

  if (updatedDoc) {
    const args = {data: updatedDoc};
    doc = args;
  }

  if (
    options?.omittedFieldsToInclude?.length ||
    options?.extraFieldsToOmit?.length
  ) {
    doc.data = updatedDoc?.toObject(options);
  }

  return {success: true, doc: doc?.data};
};

module.exports.updateMany = async (
  model,
  query,
  data,
  session,
  options = {}
) => {
  const updateArgs = {new: true, session};
  const updatedDocs = await model.updateMany(query, data, updateArgs);
  let docs = [];

  if (updatedDocs.length > 0) {
    const args = {data: updatedDocs};
    docs = args;
  }

  if (
    options?.omittedFieldsToInclude?.length ||
    options?.extraFieldsToOmit?.length
  ) {
    docs.data = updatedDocs?.map((doc) => doc.toObject(options));
  }

  return {success: true, docs};
};

module.exports.findOne = async (model, query, popOpts, options = {}) => {
  let doc = await model.findOne(query).populate(popOpts || '');

  if (
    options?.omittedFieldsToInclude?.length ||
    options?.extraFieldsToOmit?.length
  ) {
    doc = doc?.toObject(options);
  }

  return {success: true, doc};
};

module.exports.find = async (model, query, options = {}) => {
  let docs = await model.find(query);

  if (
    options?.omittedFieldsToInclude?.length ||
    options?.extraFieldsToOmit?.length
  ) {
    docs = docs?.map((doc) => doc.toObject(options));
  }

  return {success: true, docs};
};

module.exports.delete = async (model, id, options = {}) => {
  const deletedDoc = await model.findOneAndDelete({_id: id});

  let doc;
  if (deletedDoc) {
    const args = {data: deletedDoc};
    doc = args;
  }

  if (
    options?.omittedFieldsToInclude?.length ||
    options?.extraFieldsToOmit?.length
  ) {
    doc.data = deletedDoc?.toObject(options);
  }

  return {success: true, doc: doc?.data};
};
