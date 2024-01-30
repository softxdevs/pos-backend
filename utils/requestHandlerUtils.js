module.exports.requestHandler = (controllerFn, model) => (req, res, next) => {
  return controllerFn(req, res, next, model);
};
