const mongoose = require('mongoose');

module.exports.wrapWithTransaction = function ({requireSession = false}) {
  return async function ({fn}) {
    if (!requireSession) return await fn();

    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      const result = await fn(session);
      await session.commitTransaction();

      return result;
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      session.endSession();
    }
  };
};
