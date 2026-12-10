import * as THREE from 'three';
import { radialTexture } from './build';

/** Décor du perso : lumières, podium, cuve (eau, verre, couvercle, câbles, bulles). */

export type Framing = 'screen' | 'full';

export const cameras = {
  screen: {
    stand: { position: [0, 0.9, 4.95], target: [0, 0.47, 0], fov: 44 },
    tank: { position: [0, 1.15, 6.3], target: [0, 0.72, 0], fov: 44 },
  },
  full: {
    stand: { position: [0, 1.0, 4.5], target: [0, 0.86, 0], fov: 28 },
    tank: { position: [0, 1.3, 5.9], target: [0, 1.22, 0], fov: 28 },
  },
} as const;

export function placeCamera(camera: THREE.PerspectiveCamera, framing: Framing, awake: boolean) {
  const view = cameras[framing][awake ? 'stand' : 'tank'];
  camera.fov = view.fov;
  camera.near = 0.05;
  camera.far = 60;
  camera.position.set(view.position[0], view.position[1], view.position[2]);
  camera.lookAt(view.target[0], view.target[1], view.target[2]);
  camera.updateProjectionMatrix();
}

const pbr = (hex: string | THREE.Color, roughness: number, metalness: number) =>
  new THREE.MeshStandardMaterial({ color: hex, roughness, metalness });

/** Lumière directionnelle orientée comme dans l'ancienne scène (angles d'Euler). */
function directional(color: THREE.ColorRepresentation, intensity: number, x: number, y: number) {
  const light = new THREE.DirectionalLight(color, intensity);
  const direction = new THREE.Vector3(0, 0, -1).applyEuler(new THREE.Euler(x, y, 0, 'YXZ'));
  light.position.copy(direction.multiplyScalar(-6));
  light.target.position.set(0, 0, 0);
  return light;
}

export function lights(ambiance: string, accent: string) {
  const group = new THREE.Group();
  const key = directional('#ffffff', 2.4, -0.95, 0.45);
  key.castShadow = false;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -1.5;
  key.shadow.camera.right = 1.5;
  key.shadow.camera.top = 2.5;
  key.shadow.camera.bottom = -1;
  key.shadow.radius = 6;
  key.shadow.bias = -0.0005;
  group.add(key, key.target);
  group.add(directional('#f2f2f2', 0.55, -0.3, -0.9));
  group.add(directional('#ffffff', 0.9, -0.18, 0));
  // Contre-jour : détoure le perso avec la couleur de l'ambiance
  group.add(directional(new THREE.Color(ambiance).lerp(new THREE.Color(accent), 0.35), 1.6, -0.25, Math.PI));
  group.add(new THREE.AmbientLight(new THREE.Color(ambiance).lerp(new THREE.Color('#ffffff'), 0.6), 0.9));
  return group;
}

export function podium(ambiance: string, accent: string) {
  const node = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.16, 64), pbr('#1c1f2b', 0.35, 0.6));
  base.position.y = -0.08;
  base.receiveShadow = true;
  node.add(base);

  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.004, 64), pbr('#171a24', 0.75, 0.2));
  top.position.y = 0.001;
  top.receiveShadow = true;
  node.add(top);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.615, 0.008, 12, 96),
    new THREE.MeshBasicMaterial({ color: accent, transparent: true }),
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.003;
  ring.name = 'ring';
  node.add(ring);

  const halo = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 2.6),
    new THREE.MeshBasicMaterial({
      map: radialTexture(`#${new THREE.Color(accent).lerp(new THREE.Color(ambiance), 0.5).getHexString()}`, 0.4),
      transparent: true, depthWrite: false,
    }),
  );
  halo.rotation.x = -Math.PI / 2;
  halo.position.y = -0.159;
  node.add(halo);
  return node;
}

const HEIGHT = 2.25;
const RADIUS = 0.62;
export const BUBBLES = 40;

export type Tank = {
  node: THREE.Group;
  water: THREE.Mesh;
  surface: THREE.Mesh;
  bubbles: THREE.InstancedMesh;
  seeds: { x: number; z: number; speed: number; phase: number; size: number }[];
};

export function tank(): Tank {
  const node = new THREE.Group();
  node.name = 'tank';

  // Eau presque incolore
  const waterHeight = HEIGHT - 0.25;
  const waterGeometry = new THREE.CylinderGeometry(RADIUS - 0.02, RADIUS - 0.02, waterHeight, 64, 1, true);
  waterGeometry.translate(0, waterHeight / 2, 0);
  const water = new THREE.Mesh(waterGeometry, new THREE.MeshStandardMaterial({
    color: '#6b99ad', transparent: true, opacity: 0.1, roughness: 0.05, side: THREE.DoubleSide, depthWrite: false,
  }));
  water.position.y = 0.08;
  water.renderOrder = 10;
  node.add(water);

  const surface = new THREE.Mesh(
    new THREE.CircleGeometry(RADIUS - 0.02, 64),
    new THREE.MeshStandardMaterial({ color: '#99bfd1', transparent: true, opacity: 0.22, roughness: 0.02, metalness: 0.2, depthWrite: false, side: THREE.DoubleSide }),
  );
  surface.rotation.x = -Math.PI / 2;
  surface.position.y = waterHeight;
  surface.renderOrder = 11;
  water.add(surface);

  // Verre très transparent
  const glass = new THREE.Mesh(
    new THREE.CylinderGeometry(RADIUS, RADIUS, HEIGHT, 64, 1, true),
    new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.07, roughness: 0.15, metalness: 0.1, side: THREE.DoubleSide, depthWrite: false }),
  );
  glass.position.y = HEIGHT / 2;
  glass.renderOrder = 20;
  node.add(glass);

  const metal = pbr('#33363f', 0.35, 0.85);
  const darkMetal = pbr('#1a1a1f', 0.4, 0.8);
  const rubber = pbr('#0f0f0f', 0.75, 0);
  const accent = pbr('#f27326', 0.6, 0);

  const cylinder = (r: number, h: number, y: number, material: THREE.Material) => {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 64), material);
    mesh.position.y = y;
    node.add(mesh);
  };
  cylinder(RADIUS + 0.03, 0.12, 0.06, metal);
  const top = HEIGHT;
  cylinder(RADIUS + 0.04, 0.1, top + 0.05, metal);
  cylinder(RADIUS - 0.06, 0.14, top + 0.17, darkMetal);
  cylinder(0.3, 0.12, top + 0.3, metal);
  const boltGeometry = new THREE.SphereGeometry(0.018, 12, 8);
  for (let k = 0; k < 8; k++) {
    const angle = (k / 8) * Math.PI * 2;
    const bolt = new THREE.Mesh(boltGeometry, darkMetal);
    bolt.position.set(Math.cos(angle) * (RADIUS + 0.04), top + 0.05, Math.sin(angle) * (RADIUS + 0.04));
    node.add(bolt);
  }

  // Câbles et tuyaux qui partent du couvercle
  const cables: [THREE.Vector3, THREE.Vector3, number, number, THREE.Material][] = [
    [new THREE.Vector3(0.12, top + 0.36, 0.05), new THREE.Vector3(0.55, top + 1.6, -0.3), 0.15, 0.035, rubber],
    [new THREE.Vector3(-0.15, top + 0.36, 0.02), new THREE.Vector3(-0.9, top + 1.4, -0.4), 0.3, 0.03, rubber],
    [new THREE.Vector3(0, top + 0.36, -0.12), new THREE.Vector3(0.1, top + 1.8, -0.6), 0.05, 0.05, darkMetal],
    [new THREE.Vector3(0.36, top + 0.24, 0.2), new THREE.Vector3(1.4, top + 0.9, -0.2), 0.35, 0.022, accent],
    [new THREE.Vector3(-0.38, top + 0.24, 0.18), new THREE.Vector3(-1.5, top + 0.7, 0), 0.4, 0.02, rubber],
  ];
  for (const [from, to, sag, radius, material] of cables) {
    const control = from.clone().add(to).multiplyScalar(0.5).add(new THREE.Vector3(0, -sag + (to.y > from.y ? 0.25 : 0), 0));
    const curve = new THREE.QuadraticBezierCurve3(from, control, to);
    node.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 24, radius, 10, false), material));
  }

  // Bulles qui remontent
  const bubbles = new THREE.InstancedMesh(
    new THREE.SphereGeometry(1, 10, 8),
    new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.45, roughness: 0.1, depthWrite: false }),
    BUBBLES,
  );
  bubbles.renderOrder = 12;
  bubbles.frustumCulled = false;
  node.add(bubbles);
  const seeds = Array.from({ length: BUBBLES }, () => {
    const angle = Math.random() * Math.PI * 2;
    const r = Math.sqrt(Math.random()) * 0.48;
    return { x: Math.cos(angle) * r, z: Math.sin(angle) * r, speed: 0.18 + Math.random() * 0.28, phase: Math.random() * 10, size: 0.006 + Math.random() * 0.01 };
  });
  return { node, water, surface, bubbles, seeds };
}

const matrix = new THREE.Matrix4();
const position = new THREE.Vector3();
const scale = new THREE.Vector3();
const rotation = new THREE.Quaternion();

/** Anime l'eau et les bulles. */
export function animateTank(t: Tank, time: number, draining: number) {
  const top = HEIGHT - 0.35;
  for (let i = 0; i < BUBBLES; i++) {
    const s = t.seeds[i];
    const y = 0.15 + ((time * s.speed + s.phase) % (top - 0.15));
    position.set(s.x + Math.sin(time * 2 + s.phase) * 0.01, y, s.z);
    const visible = draining > 0 ? 0 : s.size;
    scale.setScalar(visible);
    matrix.compose(position, rotation, scale);
    t.bubbles.setMatrixAt(i, matrix);
  }
  t.bubbles.instanceMatrix.needsUpdate = true;
  t.surface.rotation.set(-Math.PI / 2 + Math.sin(time * 1.9) * 0.025, 0, Math.sin(time * 1.9 + 1) * 0.015);
  t.water.scale.y = Math.max(0.02, 1 - draining);
}
