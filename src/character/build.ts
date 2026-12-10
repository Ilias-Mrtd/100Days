import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';
import { AvatarColors } from '@/model/catalog';
import type { AvatarConfig, CharacterState } from '@/model/types';

/** Le perso 3D : corps, sweat + jogging aux couleurs choisies, cheveux, silhouette, animations. */

export const REST = 'Idle_Loop';
export const SWIM = 'Swim_Idle_Loop';
export const DANCE = 'Dance_Loop';
/** Hauteur à laquelle il flotte dans la cuve. */
export const SWIM_LIFT = 1.2;

export type CharacterAssets = {
  body: GLTF;
  clothes: GLTF;
  hair: GLTF[];
  animations: GLTF;
  skin: THREE.Texture;
  hairTextures: { hair1: THREE.Texture; hair2: THREE.Texture };
  eye: THREE.Texture;
};

export type BuiltCharacter = {
  root: THREE.Group;
  mixer: THREE.AnimationMixer;
  actions: Record<string, THREE.AnimationAction>;
  eyes: THREE.Mesh[];
  openEyes: () => void;
  play: (clip: string, fade?: number) => void;
};

export function hairFiles(avatar: AvatarConfig) {
  const files: ('hair_simpleparted' | 'hair_buzzed' | 'hair_buzzedfemale' | 'hair_long' | 'hair_buns' | 'hair_beard')[] = [];
  switch (avatar.hair) {
    case 'short': files.push('hair_simpleparted'); break;
    case 'buzzed': files.push(avatar.body === 'female' ? 'hair_buzzedfemale' : 'hair_buzzed'); break;
    case 'long': files.push('hair_long'); break;
    case 'bun': files.push('hair_buns'); break;
    case 'bald': break;
  }
  if (avatar.beard === 'full' && avatar.body === 'male') files.push('hair_beard');
  return files;
}

const color = (hex: string, factor = 1) => {
  const c = new THREE.Color(hex);
  return new THREE.Color(Math.min(1, c.r * factor), Math.min(1, c.g * factor), Math.min(1, c.b * factor));
};

/** Facteurs appliqués à la texture claire (0…2) ou foncée (3…5). */
const skinTints: [number, number, number][] = [
  [1.1, 1.06, 1.04], [1, 1, 1], [0.9, 0.84, 0.78],
  [1.12, 1.08, 1.05], [1, 1, 1], [0.78, 0.74, 0.72],
];

export function skinTextureName(avatar: AvatarConfig) {
  return `${avatar.body}_${avatar.skin < 3 ? 'light' : 'dark'}` as const;
}

function standard(params: THREE.MeshStandardMaterialParameters) {
  return new THREE.MeshStandardMaterial({ metalness: 0, ...params });
}

function prepare(texture: THREE.Texture) {
  texture.flipY = false;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.needsUpdate = true;
  return texture;
}

/** Paupières fermées : peau ombrée + ligne de cils au niveau de l'iris. */
function closedEyeTexture(avatar: AvatarConfig) {
  const size = 64;
  const data = new Uint8Array(size * size * 4);
  const skin = new THREE.Color(AvatarColors.skins[avatar.skin]);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (x - 32) / 32;
      const dy = (y - 32) / 32;
      const d = Math.min(1, Math.sqrt(dx * dx + dy * dy) / 1.4);
      const shade = 1 - 0.3 * d;
      // Ligne de cils légèrement courbée
      const lash = Math.abs(y - (35 - 10 * (1 - dx * dx))) < 2.2;
      const i = (y * size + x) * 4;
      data[i] = lash ? 20 : skin.r * 255 * 0.72 * shade;
      data[i + 1] = lash ? 13 : skin.g * 255 * 0.62 * shade;
      data[i + 2] = lash ? 10 : skin.b * 255 * 0.58 * shade;
      data[i + 3] = 255;
    }
  }
  const texture = new THREE.DataTexture(data, size, size);
  texture.needsUpdate = true;
  return texture;
}

/** Dégradé radial (halo, ombre au sol). */
export function radialTexture(hex: string, alpha: number) {
  const size = 128;
  const data = new Uint8Array(size * size * 4);
  const c = new THREE.Color(hex);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const d = Math.sqrt((x - 64) ** 2 + (y - 64) ** 2) / 64;
      const a = Math.max(0, 1 - d);
      const i = (y * size + x) * 4;
      data[i] = c.r * 255;
      data[i + 1] = c.g * 255;
      data[i + 2] = c.b * 255;
      data[i + 3] = a * a * alpha * 255;
    }
  }
  const texture = new THREE.DataTexture(data, size, size);
  texture.needsUpdate = true;
  return texture;
}

export function buildCharacter(assets: CharacterAssets, avatar: AvatarConfig, state: CharacterState): BuiltCharacter {
  const root = new THREE.Group();
  root.name = 'character';
  const body = SkeletonUtils.clone(assets.body.scene) as THREE.Group;
  root.add(body);
  body.updateMatrixWorld(true);

  const bones: Record<string, THREE.Bone> = {};
  body.traverse((o) => {
    if ((o as THREE.Bone).isBone && !bones[o.name]) bones[o.name] = o as THREE.Bone;
  });

  // Matériaux du corps
  const tint = skinTints[avatar.skin] ?? [1, 1, 1];
  const skinMaterial = standard({ map: prepare(assets.skin), color: new THREE.Color(...tint), roughness: 0.62 });
  const hairColor = color(AvatarColors.hairColors[avatar.hairColor], 1.8);
  const hairMaterial = (name: string) => standard({
    map: prepare(name.endsWith('2') ? assets.hairTextures.hair2 : assets.hairTextures.hair1),
    color: hairColor, roughness: 0.5, side: THREE.DoubleSide,
  });
  const openEyeMaterial = standard({ map: prepare(assets.eye), roughness: 0.15 });
  const closedEyeMaterial = standard({ map: closedEyeTexture(avatar), roughness: 0.85 });

  const eyes: THREE.Mesh[] = [];
  let eyeCenter = new THREE.Vector3(0, avatar.body === 'male' ? 1.7 : 1.66, 0.07);
  body.traverse((o) => {
    const mesh = o as THREE.SkinnedMesh;
    if (!mesh.isMesh) return;
    mesh.frustumCulled = false;
    const name = (mesh.material as THREE.Material).name ?? '';
    if (name === 'MI_Eyes') {
      eyes.push(mesh);
      mesh.material = state.awake ? openEyeMaterial : closedEyeMaterial;
      mesh.geometry.computeBoundingBox();
      mesh.geometry.boundingBox?.getCenter(eyeCenter);
    } else if (name.startsWith('MI_Hair')) {
      mesh.material = hairMaterial(name);
    } else {
      mesh.material = skinMaterial;
    }
  });

  // Vêtements et cheveux : maillages accrochés au squelette du corps
  const attachSkinned = (source: GLTF, material: (name: string) => THREE.Material) => {
    const clone = SkeletonUtils.clone(source.scene);
    const meshes: THREE.SkinnedMesh[] = [];
    clone.traverse((o) => {
      if ((o as THREE.SkinnedMesh).isSkinnedMesh) meshes.push(o as THREE.SkinnedMesh);
    });
    for (const mesh of meshes) {
      const skeleton = new THREE.Skeleton(mesh.skeleton.bones.map((b) => bones[b.name] ?? b), mesh.skeleton.boneInverses);
      mesh.removeFromParent();
      mesh.material = material((mesh.material as THREE.Material).name ?? '');
      mesh.frustumCulled = false;
      body.add(mesh);
      mesh.bind(skeleton, mesh.bindMatrix);
    }
  };

  const outfit = AvatarColors.outfits[avatar.outfit];
  attachSkinned(assets.clothes, (name) => {
    const hex = {
      MI_Hoodie: color(outfit),
      MI_HoodieRib: color(outfit, 0.78),
      MI_JoggingRib: new THREE.Color(0.1, 0.1, 0.12),
    }[name] ?? new THREE.Color(0.2, 0.21, 0.24);
    return standard({ color: hex, roughness: 0.92, side: THREE.DoubleSide });
  });
  for (const hair of assets.hair) attachSkinned(hair, (name) => hairMaterial(name));

  body.updateMatrixWorld(true);
  const patchedEyes = new Map<THREE.Mesh, { open: THREE.Material; closed: THREE.Material }>();
  body.traverse((o) => {
    const mesh = o as THREE.SkinnedMesh;
    if (!mesh.isSkinnedMesh) return;
    if (eyes.includes(mesh)) {
      const pair = { open: uniformSkinning(mesh, openEyeMaterial), closed: uniformSkinning(mesh, closedEyeMaterial) };
      patchedEyes.set(mesh, pair);
      mesh.material = state.awake ? pair.open : pair.closed;
    } else {
      mesh.material = uniformSkinning(mesh, mesh.material as THREE.Material);
    }
  });
  addShoes(bones, outfit);
  addHood(bones, avatar, eyeCenter, color(outfit));
  shape(bones, state.muscle, state.belly);

  // Animations
  const mixer = new THREE.AnimationMixer(body);
  const actions: Record<string, THREE.AnimationAction> = {};
  for (const clip of assets.animations.animations) {
    const tracks = clip.tracks.filter((track) => {
      const [node, property] = track.name.split('.');
      return property !== 'scale' && !!bones[node];
    });
    const action = mixer.clipAction(new THREE.AnimationClip(clip.name, clip.duration, tracks));
    action.timeScale = clip.name === DANCE ? 0.8 : 0.55;
    actions[clip.name] = action;
  }

  let current = '';
  const play = (clip: string, fade = 0.35) => {
    const next = actions[clip];
    if (!next || clip === current) return;
    const previous = actions[current];
    next.reset().play();
    if (previous && fade > 0) previous.crossFadeTo(next, fade, false);
    else if (previous) previous.stop();
    current = clip;
  };

  if (!state.awake) {
    root.position.y = SWIM_LIFT;
    root.scale.setScalar(0.82);
    play(SWIM, 0);
  } else {
    play(state.today >= 1 ? DANCE : REST, 0);
  }
  mixer.update(0);

  return {
    root,
    mixer,
    actions,
    eyes,
    play,
    openEyes: () => eyes.forEach((mesh) => { mesh.material = patchedEyes.get(mesh)?.open ?? openEyeMaterial; }),
  };
}


/** expo-gl ne met pas à jour la texture flottante où three.js range les os (boneTexture) :
 *  le perso restait figé en T. On passe les matrices des os en tableau d'uniforms à la place. */
function uniformSkinning(mesh: THREE.SkinnedMesh, material: THREE.Material) {
  const count = mesh.skeleton.bones.length;
  const patched = material.clone();
  const bones = { value: mesh.skeleton.boneMatrices!.subarray(0, count * 16) };
  patched.onBeforeCompile = (shader) => {
    shader.uniforms.rBones = bones;
    shader.vertexShader = shader.vertexShader.replace('#include <skinning_pars_vertex>', `#ifdef USE_SKINNING
  uniform mat4 bindMatrix;
  uniform mat4 bindMatrixInverse;
  uniform mat4 rBones[${count}];
  mat4 getBoneMatrix(const in float i) { return rBones[int(i)]; }
#endif`);
  };
  patched.customProgramCacheKey = () => `rbones${count}`;
  // Le tableau des os peut être remplacé par three.js : on repointe avant chaque rendu.
  mesh.onBeforeRender = () => {
    bones.value = mesh.skeleton.boneMatrices!.subarray(0, count * 16);
  };
  return patched;
}

/** Le modèle de base est très musclé : sans sport on l'affine, avec la muscu il revient à son gabarit. */
function shape(bones: Record<string, THREE.Bone>, muscle: number, belly: number) {
  const limb = 0.84 + 0.2 * muscle;
  const chest = 0.9 + 0.12 * muscle;
  const waist = 0.94 + 0.34 * belly;
  const thicken = (name: string, amount: number, children: string[] = []) => {
    const bone = bones[name];
    if (!bone) return;
    bone.scale.set(amount, 1, amount);
    for (const child of children) bones[child]?.scale.set(1 / amount, 1, 1 / amount);
  };
  const forearm = 0.92 + 0.1 * muscle;
  for (const side of ['l', 'r']) {
    thicken(`upperarm_${side}`, limb, [`lowerarm_${side}`]);
    bones[`lowerarm_${side}`]?.scale.multiply(new THREE.Vector3(forearm, 1, forearm));
    bones[`hand_${side}`]?.scale.set(1 / forearm, 1, 1 / forearm);
    thicken(`thigh_${side}`, 0.9 + 0.12 * muscle, [`calf_${side}`]);
  }
  thicken('spine_01', waist, ['spine_02']);
  bones.spine_02?.scale.multiply(new THREE.Vector3(0.97 + 0.2 * belly, 1, 0.97 + 0.25 * belly));
  thicken('spine_03', chest, ['neck_01', 'clavicle_l', 'clavicle_r']);
}

const worldPosition = (o: THREE.Object3D) => o.getWorldPosition(new THREE.Vector3());

/** Baskets posées sur les pieds (suivent les animations). */
function addShoes(bones: Record<string, THREE.Bone>, outfit: string) {
  const sole = standard({ color: color(outfit), roughness: 0.5 });
  const upper = standard({ color: new THREE.Color(0.96, 0.96, 0.96), roughness: 0.45 });
  for (const side of ['l', 'r']) {
    const foot = bones[`foot_${side}`];
    const ball = bones[`ball_${side}`];
    if (!foot || !ball) continue;
    const heel = worldPosition(foot);
    const toe = worldPosition(ball);
    const forward = toe.clone().sub(heel);
    forward.y = 0;
    const length = Math.max(0.18, forward.length() * 1.9);
    const direction = forward.normalize();
    const center = new THREE.Vector3((heel.x + toe.x) / 2, heel.y * 0.45 + 0.012, (heel.z + toe.z) / 2).addScaledVector(direction, 0.012);

    const shoe = new THREE.Group();
    shoe.add(new THREE.Mesh(new RoundedBoxGeometry(0.1, 0.075, length, 3, 0.035), upper));
    const soleMesh = new THREE.Mesh(new RoundedBoxGeometry(0.104, 0.022, length + 0.006, 2, 0.01), sole);
    soleMesh.position.y = -0.032;
    shoe.add(soleMesh);
    shoe.position.copy(center);
    shoe.rotation.y = Math.atan2(direction.x, direction.z);
    shoe.updateMatrixWorld(true);
    foot.attach(shoe);
  }
}

/** Capuche posée dans le dos + cordons. */
function addHood(bones: Record<string, THREE.Bone>, avatar: AvatarConfig, eyes: THREE.Vector3, hoodie: THREE.Color) {
  const neck = bones.neck_01;
  const chest = bones.spine_03;
  if (!neck || !chest) return;
  const fabric = standard({ color: hoodie, roughness: 0.92 });
  const base = worldPosition(neck);
  const female = avatar.body === 'female';

  const attach = (mesh: THREE.Object3D, at: THREE.Vector3) => {
    mesh.position.copy(at);
    mesh.updateMatrixWorld(true);
    chest.attach(mesh);
  };

  const collar = new THREE.Mesh(new THREE.TorusGeometry(female ? 0.1 : 0.112, 0.026, 16, 48), fabric);
  collar.rotation.x = Math.PI / 2 - 0.3;
  collar.scale.set(1.22, 1.18, 0.55);
  attach(collar, base.clone().add(new THREE.Vector3(0, -0.012, -0.022)));

  const hood = new THREE.Mesh(new THREE.SphereGeometry(0.12, 32, 16), fabric);
  hood.rotation.x = 0.35;
  hood.scale.set(1.05, 0.85, 0.42);
  attach(hood, base.clone().add(new THREE.Vector3(0, -0.08, -0.11)));

  const cord = standard({ color: new THREE.Color(0.93, 0.93, 0.93), roughness: 0.7 });
  const tipMaterial = standard({ color: new THREE.Color(0.75, 0.75, 0.75), roughness: 0.3, metalness: 0.8 });
  const front = eyes.z + (female ? 0.075 : 0.055);
  for (const side of [-1, 1]) {
    const top = new THREE.Vector3(side * 0.035, base.y - 0.02, front - 0.02);
    const bottom = new THREE.Vector3(side * 0.045, base.y - 0.16, front + (female ? 0.05 : 0.03));
    const axis = bottom.clone().sub(top);
    const string = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, axis.length(), 8), cord);
    string.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), axis.clone().normalize());
    attach(string, top.clone().add(bottom).multiplyScalar(0.5));
    const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.0065, 0.0065, 0.018, 8), tipMaterial);
    tip.quaternion.copy(string.quaternion);
    attach(tip, bottom);
  }
}
