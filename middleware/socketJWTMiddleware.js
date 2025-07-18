const {verifyToken, getToken} = require('../utils/jwtUtils');

module.exports = (socket, next) => {
  const token = getToken({cookieStr: socket.handshake.headers.cookie});

  // verify token
  const decodedObj = verifyToken({token});

  if (decodedObj) {
    socket.organizationId =
      decodedObj?.user.currentActiveOrganization.organizationId;
    next();
  } else {
    // eslint-disable-next-line no-console
    console.log('Socket cannot be authenticated');
  }
};
