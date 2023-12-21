const {authMiddleware} = require('../middleware');
const {usersRoute, publicRoute, privateRoute} = require(`../routes`);

const prefix = '/api/v1/';
const prepareV1Routes = (app) => {
  app.use(`${prefix}users`, usersRoute); // This route is public mostly and whenever it's not, it's protected by the authMiddleware inside the specific route
  app.use(`${prefix}public`, publicRoute);
  app.use(`${prefix}private`, authMiddleware, privateRoute);
};

module.exports = {prefix, prepareV1Routes};
