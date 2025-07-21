const CronJob = require('cron').CronJob;

const logger = require('../middleware/loggerMiddleware');

async function createCronJob({timer, action, successMessage, failureMessage}) {
  let someJob = new CronJob(timer, async function () {
    try {
      await action();

      // TODO: For development/debugging — replace with logger or remove in production
      // eslint-disable-next-line no-console
      console.log(`${successMessage} at ${Date()}`);
    } catch (error) {
      logger.error(failureMessage);
    }
  });

  return someJob;
}

module.exports.setupAwakeJob = async ({frequencyInMinutes}) => {
  let awakeJob = await createCronJob({
    timer: `*/${frequencyInMinutes} * * * *`,
    action: async () => {
      // TODO: Replace with actual GET request to wake the server; remove this log before production
      // eslint-disable-next-line no-console
      console.log('setup the GET request to wake up the server here');
    },
    successMessage: `Successfully awaken the service`,
    failureMessage: `Couldn't awake the service`,
  });

  awakeJob.start();
};
