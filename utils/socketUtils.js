const {socket} = require('../index');

const sendPrivateSocketMessage = async ({room, event, data}) => {
  socket.to(room).emit(event, data);
};

module.exports = {sendPrivateSocketMessage};
