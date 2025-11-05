module.exports = (req, res, next) => {
  const data = req.extra.appResponse;

  const header = {
    'Content-Type': 'application/json',
  };

  return res.status(data.statusCode).set(header).json(data);
};
