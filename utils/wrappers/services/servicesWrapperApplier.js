const fs = require('fs');
const path = require('path');

const {withServiceWrapper} = require('./servicesWrapper');

// Resolve the absolute path to the services directory
const servicesDir = path.resolve(__dirname, '../../../services');

// Read all JS files in the services directory, excluding index.js
const serviceFiles = fs
  .readdirSync(servicesDir)
  .filter((file) => file.endsWith('.js') && file !== 'index.js');

const wrappedServices = {};

// Loop through each service file
for (const file of serviceFiles) {
  const serviceModule = require(path.join(servicesDir, file));

  // Use the module's class/function name as the key; fallback to filename if unnamed
  const serviceName = serviceModule.name || path.basename(file, '.js');

  wrappedServices[serviceName] = withServiceWrapper({target: serviceModule});
}

module.exports = wrappedServices;
