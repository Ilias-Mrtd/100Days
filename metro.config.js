const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
// Modèles 3D du perso
config.resolver.assetExts.push('glb');

// Une seule copie de three (la version ES) : react-three-fiber demande sinon three.cjs,
// qui plante sur React Native et ferait deux THREE différents.
const threeModule = path.resolve(__dirname, 'node_modules/three/build/three.module.js');
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === 'three') return { type: 'sourceFile', filePath: threeModule };
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
