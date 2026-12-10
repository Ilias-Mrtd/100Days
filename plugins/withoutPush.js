// L'app n'utilise que des notifications locales (rappels, messages) : pas besoin du push Apple,
// que les comptes développeur gratuits ne permettent pas de signer.
const { withEntitlementsPlist } = require('expo/config-plugins');

module.exports = function withoutPush(config) {
  return withEntitlementsPlist(config, (mod) => {
    delete mod.modResults['aps-environment'];
    return mod;
  });
};
