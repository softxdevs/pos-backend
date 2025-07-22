require('dotenv').config();

const config = require('config');

const app = require('./app');
const socket = require('./socket');

// const {cronJobsUtils} = require('./utils');

const io = socket.prepare({app}); // In case the app doesn't require sockets, you can just comment the following part
const socketFlag = config.get('socket');
app.set(socketFlag, io);
module.exports.socket = app.get(socketFlag);

// Previously used for keeping Heroku awake — no longer needed but kept as sample
// if (config.get('env') == config.get('envVariables.prod')) {
//   cronJobsUtils.setupAwakeJob({
//     frequencyInMinutes: config.get('awakeJobFrequencyInMinutes'),
//   });
// }

if (config.get('env') == config.get('envVariables.dev')) {
  const testOnDevelopment = async () => {
    // eslint-disable-next-line no-console
    console.log(
      '\n- Start by removing all the dependencies from package.json file',
      '\n- Run the following command to install all the dependencies at once with latest versions: npm i @sendgrid/mail @sentry/node bcrypt body-parser config cookie-parser cors cron dotenv express jsonwebtoken lodash mongoose winston winston-transport-sentry-node yup',
      '\n- Also run the following command for dev dependencies: npm i -D nodemon',
      '\n- Then remove these lines from index file\n'
    );
  };

  testOnDevelopment();
}
