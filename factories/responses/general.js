const config = require('config');

const AppResponse = require('./AppResponse');

module.exports = class GeneralResponsesFactory {
  constructor() {}

  static dataSavedSuccessfully({data}) {
    return new AppResponse({
      message: 'Data saved successfully',
      statusCode: 201,
      body: {data},
    });
  }

  static getDataSuccessfully({data}) {
    return new AppResponse({
      message: 'Get data successfully',
      statusCode: 201,
      body: {data},
    });
  }

  static dataUpdatedSuccessfully({data}) {
    return new AppResponse({
      message: 'Data updated successfully',
      statusCode: 201,
      body: {data},
    });
  }

  static dataDeletedSuccessfully({data}) {
    return new AppResponse({
      message: 'Data deleted successfully',
      statusCode: 201,
      body: {data},
    });
  }
};
