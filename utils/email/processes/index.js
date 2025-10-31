const inviteUser = require('./inviteUser');
const resetPassword = require('./resetPassword');
const sendOtp = require('./sendOtp');
const verifyUser = require('./verifyUser');

module.exports = {
  resetPassword,
  verifyUser,
  inviteUser,
  sendOtp,
};
