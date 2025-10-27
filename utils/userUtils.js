module.exports.sanitizeUser = ({user}) => {
  const plainUserObject = user?.toObject?.() || user;
  delete plainUserObject.password;
  delete plainUserObject.secretKeys;

  return plainUserObject;
};
