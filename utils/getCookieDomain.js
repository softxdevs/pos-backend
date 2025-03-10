const {tryCatch} = require('./tryCatchUtils');
const {URL} = require('url');

/**
 * Extracts the hostname from a given URL, removing the protocol.
 * Examples:
 * getUrlWithoutProtocol("https://desolint.com") -> "desolint.com"
 * getUrlWithoutProtocol("https://app.desolint.com") -> "app.desolint.com"
 * getUrlWithoutProtocol("https://www.desolint.com") -> "www.desolint.com"
 * getUrlWithoutProtocol("http://blog.example.co.uk") -> "blog.example.co.uk"
 */

module.exports.getUrlWithoutProtocol = (url) =>
  tryCatch(() => {
    const modifiedUrl = new URL(url).hostname; // Extracts only the hostname
    return modifiedUrl;
  });
