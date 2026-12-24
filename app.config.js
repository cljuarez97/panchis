/** GitHub Pages serves the demo from /panchis; local builds stay at the root. */
module.exports = ({ config }) => ({
  ...config,
  experiments: { ...config.experiments, baseUrl: process.env.PANCHIS_BASE_URL ?? '' },
});
