const fs = require('node:fs');
const path = require('node:path');
const envFile = process.env.QA_ENV_FILE || path.join(__dirname, '..', '.env');
if (fs.existsSync(envFile)) process.loadEnvFile(envFile);
module.exports = { root: path.join(__dirname, '..') };
