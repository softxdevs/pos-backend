module.exports.finalizeResponse = ({req, res}) => {
  const header = {
    'Content-Type': 'application/json',
  };

  const data = req?.extra?.appResponse || req?.extra?.errResponse;

  return res.status(data.statusCode).set(header).json(data);
};
