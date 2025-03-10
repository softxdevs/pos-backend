const {tryCatch} = require('./tryCatchUtils');
const {URL} = require('url');

module.exports.getCookieDomain = (url) => {
  return tryCatch(() => {
    const hostname = new URL(url).hostname;

    const parts = hostname.split('.');
    if (parts.length > 2) {
      return '.' + parts.slice(-2).join('.');
    }

    return hostname;
  });
};
