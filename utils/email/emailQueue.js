const config = require('config');

const {Resend} = require('resend');

const {sleep} = require('../general');

const resendApiKey = config.get('resendAPIKey');

const resend = new Resend(resendApiKey);

class EmailQueue {
  queue = [];
  isProcessing = false; // state for tracking processing state, false means processor is FREE
  RATE_LIMIT_DELAY = 1000; // 1 second delay between emails

  /**
   * Add an email to the queue
   * @param {Object} emailData - Email data object containing to, subject, from, html, etc.
   * @returns {Promise} - Resolves when email is sent, rejects on error
   */
  add = ({emailData}) => {
    // eslint-disable-next-line local-rules/enforce-single-object-param
    return new Promise((resolve, reject) => {
      this.addDataToQueue({emailData, resolve, reject});

      // Start processing if not already running
      if (!this.isBusy()) this.process();
    });
  };

  /**
   * Process the queue sequentially in a loop
   * Continues until queue is completely drained
   */
  process = async () => {
    if (this.isBusy()) return; // it means processor is BUSY, so exit immediately

    this.setIsBusy({value: true}); // 🔴 Mark as BUSY

    // if queue is not empty then start processing
    while (!this.getIsQueueEmpty()) {
      const item = this.getNextEmail();

      if (!item) continue;

      const {emailData, resolve, reject} = item;

      try {
        const response = await resend.emails.send(emailData);

        if (response.error) {
          throw new Error(response.error.message || response.error.error);
        }

        resolve(response);
      } catch (error) {
        reject(error);
      }

      // Only sleep if there are more emails to process (rate limiting between emails)
      await sleep({time: this.RATE_LIMIT_DELAY});
    }

    this.setIsBusy({value: false}); // 🟢 Mark as FREE - done!
  };

  /**
   * Get empty status of the queue
   * @returns {boolean} - True if queue is empty, false otherwise
   */
  getIsQueueEmpty = () => this.queue.length === 0;

  /**
   * Get the next email from the queue
   * @returns {Object|null} - Next email object or null if queue is empty
   */
  getNextEmail = () => this.queue.shift();

  /**
   * Add email data to the queue
   * @param {Object} emailData - Email data object containing emailData, resolve, and reject
   */
  addDataToQueue = ({emailData, resolve, reject}) => {
    this.queue.push({emailData, resolve, reject});
  };

  /**
   * Set value for processing state
   * @param {Object} value - Object containing boolean value to set isProcessing
   */
  setIsBusy = ({value}) => {
    this.isProcessing = value;
  };

  /**
   * Get is process is in busy state
   * @returns {Boolean} value - True if processing, false otherwise
   */
  isBusy = () => {
    return this.isProcessing;
  };
}

const emailQueue = new EmailQueue();

module.exports = emailQueue;
