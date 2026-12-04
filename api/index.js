const appModule = require('../privacyguard/backend/dist/server.js');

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
