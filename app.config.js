// Chaque pote qui compile l'app avec un compte Apple gratuit a besoin de son propre
// identifiant d'app : installer.command le passe via RISEUP_BUNDLE_ID.
module.exports = ({ config }) => {
  const bundleId = process.env.RISEUP_BUNDLE_ID;
  if (!bundleId) return config;
  return { ...config, ios: { ...config.ios, bundleIdentifier: bundleId } };
};
