module.exports.create = async (model, data, session) => {
  let savedData;

  if (Array.isArray(data)) {
    savedData = await model.create(data, {session});
  } else {
    const doc = new model(data);
    savedData = await doc.save({session});
  }

  const args = {data: savedData};
  const doc = args;

  console.log(doc);

  return {success: !!savedData, doc: doc.data};
};

module.exports.updateOne = async (model, query, data, session) => {
  const updateArgs = {new: true, session};
  const updatedDoc = await model.findOneAndUpdate(query, data, updateArgs);
  let doc = null;

  if (updatedDoc) {
    const args = {data: updatedDoc};
    doc = args;
  }

  return {success: true, doc: doc.data};
};

module.exports.updateMany = async (model, query, data, session) => {
  const updateArgs = {new: true, session};
  const updatedDocs = await model.updateMany(query, data, updateArgs);
  let docs = [];

  if (updatedDocs.length > 0) {
    const args = {data: updatedDocs};
    docs = args;
  }

  return {success: true, docs};
};

module.exports.findOne = async (model, query, popOpts, options) => {
  let doc = await model.findOne(query).populate(popOpts || '');

  if (options && options.toObject === true) {
    doc = doc?.toObject(options || {});
  }

  return {success: true, doc};
};

module.exports.find = async (model, query) => {
  let docs = await model.find(query);

  return {success: true, docs};
};

module.exports.delete = async (model, id) => {
  const deletedDoc = await model.findOneAndDelete({_id: id});

  let doc;
  if (deletedDoc) {
    const args = {data: deletedDoc};
    doc = args;
  }

  return {success: true, doc: doc.data};
};
