const CronJob = require('cron').CronJob;

async function createCronJob(timer, action, successMessage, failureMessage) {
  let someJob = new CronJob(timer, async function () {
    try {
      await action();
    } catch (error) {}
  });
  return someJob;
}

module.exports.setupAwakeJob = async (frequencyInMinutes) => {
  let awakeJob = await createCronJob(
    `*/${frequencyInMinutes} * * * *`,
    async () => {},
    `Successfully awaken the service`,
    `Couldn't awake the service`
  );

  awakeJob.start();
};
