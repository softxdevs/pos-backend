const {GeneralErrorsFactory} = require('../factories');
const {asyncTryCatch} = require('../utils/tryCatchUtils');

const MAX_REQUESTS = process.env.MAX_REQUESTS_ALLOWED || 5;
const WINDOW_SIZE_IN_MS = (process.env.WINDOW_SIZE_IN_MINUTES || 10) * 60 * 1000;
const BLOCK_DURATION_IN_MS = (process.env.BLOCK_DURATION_IN_MINUTES || 5) * 60 * 1000;

const requestCounts = new Map();

module.exports.ddosProtectionMiddleware = async (req, _, next) => {
  let clientIP = req.ip;

  if (clientIP.startsWith('::ffff:')) {
    clientIP = clientIP.split(':').pop();
  }

  if (req.method === 'OPTIONS' || req.url === '/favicon.ico') {
    return next();
  }

  const currentTime = Date.now();

  const {response: ipData, error} = await asyncTryCatch(async () => {
    return requestCounts.get(clientIP) || {
      requestCount: 0,
      firstRequestTime: currentTime,
      blockedUntil: null,
    };
  });

  if (error) {
    return next(GeneralErrorsFactory.internalErr());
  }

  if (ipData.blockedUntil && currentTime < ipData.blockedUntil) {
    return next(GeneralErrorsFactory.tooManyRequestsErr('Too many requests. You have been temporarily blocked.'));
  }

  if (currentTime - ipData.firstRequestTime < WINDOW_SIZE_IN_MS) {
    ipData.requestCount += 1;

    if (ipData.requestCount > MAX_REQUESTS) {
      ipData.blockedUntil = currentTime + BLOCK_DURATION_IN_MS;
      requestCounts.set(clientIP, ipData);
      return next(GeneralErrorsFactory.tooManyRequestsErr('Too many requests. You have been temporarily blocked.'));
    }
  } else {
    ipData.requestCount = 1;
    ipData.firstRequestTime = currentTime;
    ipData.blockedUntil = null;
  }

  const {error: updateError} = await asyncTryCatch(async () => {
    requestCounts.set(clientIP, ipData);
  });

  if (updateError) {
    return next(GeneralErrorsFactory.internalErr());
  }
  next();
};
