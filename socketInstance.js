const {Server} = require('socket.io');

let io = null;

const setSocket = ({server, options}) => {
  io = new Server(server, options);

  return io;
};

const getSocket = () => io;

module.exports = {setSocket, getSocket};
