const {verifyToken, getToken} = require('../utils/jwtUtils');

module.exports = (socket, next) => {
  const token = getToken({cookieStr: socket.handshake.headers.cookie});

  // verify token
  const decodedObj = verifyToken({token});

  if (decodedObj) {
    socket.organizationId = decodedObj?.user.permissions.current.organizationId;
    next();
  } else {
    console.log('Socket cannot be authenticated');
  }
};
