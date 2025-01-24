const {verifyToken} = require('./jwtUtils');
const config = require('config');

const getToken = (cookieStr) => {
  if (!cookieStr) return null;
  const cookies = cookieStr.split('; ').reduce((prev, current) => {
    const [name, ...value] = current.split('=');

    prev[name] = value.join('=');
    return prev;
  }, {});

  return cookies[config.get('tokenVariable')];
};

const jwtMiddleware = (socket, next) => {
  const token = getToken(socket.handshake.headers.cookie);

  // verify token
  const decodedObj = verifyToken({token});

  if (decodedObj) {
    socket.organizationId = decodedObj?.user.organizationId;
    next();
  } else {
    console.log('Socket cannot be authenticated');
  }
};

const sendPrivateSocketMessage = async ({room, event, data}) => {
  const {socket} = require('../index');
  socket.to(room).emit(event, data);
};

module.exports = {jwtMiddleware, sendPrivateSocketMessage};
