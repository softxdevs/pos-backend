module.exports.requestHandler =
  (controllerFn, model, key) => (req, res, next) => {
    return controllerFn(req, res, next, model, key);
  };
