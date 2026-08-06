const path = require('path');

module.exports = {
  port: process.env.PORT || 3000,
  storagePath: path.join(__dirname, '../../data/tasks.json'),
};
