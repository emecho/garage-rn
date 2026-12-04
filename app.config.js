const baseConfig = require('./app.json').expo;

module.exports = ({ config }) => {
  const extra = { ...(baseConfig.extra || {}), ...((config && config.extra) || {}) };
  const apiUrl = process.env.EMECHO_API_URL || extra.apiUrl || 'http://127.0.0.1:3000';
  const productionBuild = process.env.NODE_ENV === 'production' ||
    process.env.EMECHO_BUILD_ENV === 'production';
  if (productionBuild && !/^https:\/\//i.test(apiUrl)) {
    throw new Error('Set EMECHO_API_URL to the production HTTPS API endpoint before building.');
  }
  return { ...baseConfig, ...config, extra: { ...extra, apiUrl } };
};
