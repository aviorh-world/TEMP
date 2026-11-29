const { readFileSync } = require('fs');
const { join } = require('path');
const app = JSON.parse(readFileSync(join(__dirname, 'app.json'), 'utf8'));

/** App id and name come from app.json so they are easy to change. */
module.exports = {
  appId: app.appId,
  appName: app.appName,
  webDir: 'www',
  android: { adjustMarginsForEdgeToEdge: 'auto' },
  server: { androidScheme: 'https' },
  plugins: { TextToSpeech: {} }
};
