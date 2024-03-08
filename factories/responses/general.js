const AppResponse = require('./AppResponse');

module.exports = class GeneralResponsesFactory {
  constructor() {}

  static successResponse(message, statusCode, data, key) {
    return new AppResponse({
      message: message,
      statusCode: statusCode,
      body: {[key]: data},
    });
  }

  static dataSavedSuccessfully({data, key}) {
    return this.successResponse('Data saved successfully', 201, data, key);
  }

  static dataRetrievedSuccessfully({data, key}) {
    return this.successResponse('Data retrieved successfully', 200, data, key);
  }

  static dataUpdatedSuccessfully({data, key}) {
    return this.successResponse('Data updated successfully', 200, data, key);
  }

  static dataDeletedSuccessfully({data, key}) {
    return this.successResponse('Data deleted successfully', 200, data, key);
  }
};
