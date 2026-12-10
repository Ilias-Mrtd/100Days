/* eslint-disable @typescript-eslint/no-require-imports -- Metro charge les fichiers 3D via require() */
/** Fichiers du perso (modèles Quaternius, licence CC0), regroupés pour Metro. */

export const glb = {
  body_male: require('../../assets/character/body_male.glb'),
  body_female: require('../../assets/character/body_female.glb'),
  clothes_male: require('../../assets/character/clothes_male.glb'),
  clothes_female: require('../../assets/character/clothes_female.glb'),
  hair_simpleparted: require('../../assets/character/hair_simpleparted.glb'),
  hair_buzzed: require('../../assets/character/hair_buzzed.glb'),
  hair_buzzedfemale: require('../../assets/character/hair_buzzedfemale.glb'),
  hair_long: require('../../assets/character/hair_long.glb'),
  hair_buns: require('../../assets/character/hair_buns.glb'),
  hair_beard: require('../../assets/character/hair_beard.glb'),
  animations: require('../../assets/character/animations.glb'),
} as const;

export const textures = {
  male_light: require('../../assets/character/male_light.jpg'),
  male_dark: require('../../assets/character/male_dark.jpg'),
  female_light: require('../../assets/character/female_light.jpg'),
  female_dark: require('../../assets/character/female_dark.jpg'),
  hair1: require('../../assets/character/hair1.jpg'),
  hair2: require('../../assets/character/hair2.jpg'),
  eye: require('../../assets/character/eye.png'),
} as const;

export type GlbName = keyof typeof glb;
