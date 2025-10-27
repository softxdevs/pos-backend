module.exports.extractReqData = ({req}) => {
  const entities = req?.extra?.entities || {};

  let user = entities.user || null;

  //Convert Mongoose doc to plain object
  if (user) {
    user = user.toObject?.() || user._doc || user;
  }

  const secretKeys = user?.secretKeys || {};
  const dbSecretKey = secretKeys.auth || null;

  return {
    user,
    secretKeys,
    dbSecretKey,
    entities,
  };
};

module.exports.generateJWTTokenPayload = ({req}) => {
  const {user} = this.extractReqData({req});

  return {
    user: {
      _id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      currentActiveOrganization: user.currentActiveOrganization,
    },
  };
};
