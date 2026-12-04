const path = require('path');

let appModule;
try {
  appModule = require(path.join(__dirname, '..', 'privacyguard', 'backend', 'dist', 'server.js'));
} catch (err) {
  console.error('Failed to load PrivacyGuard backend server bundle:', err);
  throw err;
}

const app = appModule.app || appModule.default || appModule;
const ensureInitialized = appModule.ensureInitialized;

module.exports = async (req, res) => {
  if (typeof ensureInitialized === 'function') {
    try {
      await ensureInitialized();
    } catch (err) {
      console.warn('Database initialization skipped; serving in Standalone Auditor Mode:', err);
    }
  }
  return app(req, res);
};
