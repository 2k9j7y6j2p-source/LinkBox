const fs = require('node:fs');
const path = require('node:path');
const {parseEnv} = require('node:util');
const {allowed} = require('./url.cjs');
function loadConfig(dir = __dirname, env = process.env) {
  let local = {};
  try { local = parseEnv(fs.readFileSync(path.join(dir, '.env'), 'utf8')); }
  catch (error) { if (error.code !== 'ENOENT') throw error; }
  const v = {...local, ...env};
  function integer(key, fallback, min, max) {
    const n = Number(v[key]);
    return Number.isInteger(n) && n >= min && n <= max ? n : fallback;
  }
  const url = String(v.LINKBOX_START_URL || '').trim();
  return Object.freeze({
    startURL: allowed(url) ? url : '',
    width: integer('LINKBOX_WIDTH',1280,650,7680),
    height: integer('LINKBOX_HEIGHT',850,400,4320),
    historyLimit: integer('LINKBOX_HISTORY_LIMIT',200,1,10000),
    historyEnabled: String(v.LINKBOX_HISTORY_ENABLED || 'true').toLowerCase() !== 'false'
  });
}
module.exports = {loadConfig};
