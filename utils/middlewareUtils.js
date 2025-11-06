module.exports.finalizeResponse = ({data, res}) => {
  const header = {
    'Content-Type': 'application/json',
  };

  return res.status(data.statusCode).set(header).json(data);
};
