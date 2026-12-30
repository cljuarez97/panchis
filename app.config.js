/** GitHub Pages serves the demo from /panchis; local builds stay at the root. */
module.exports = ({ config }) => ({
  ...config,
  android: { ...config.android, versionCode: Number(process.env.PANCHIS_VERSION_CODE ?? 1) },
  experiments: { ...config.experiments, baseUrl: process.env.PANCHIS_BASE_URL ?? '' },
});
