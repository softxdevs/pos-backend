const sendPrivateSocketMessage = async ({room, event, data}) => {
  const {socket} = require('../index');
  socket.to(room).emit(event, data);
};

module.exports = {sendPrivateSocketMessage};
