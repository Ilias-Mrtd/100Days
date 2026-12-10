/* eslint-disable react-hooks/refs, react-hooks/immutability, react-hooks/purity -- scène three.js : on la modifie image par image (useFrame), c'est voulu. */
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber/native';
import { Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Animated, PanResponder, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { brand } from '@/theme/tokens';
import { sceneKinds } from '@/model/catalog';
import type { AvatarConfig, CharacterState } from '@/model/types';
import { DANCE, REST, buildCharacter, hairFiles, skinTextureName, type BuiltCharacter } from './build';
import { glb, textures } from './models';
import { animateTank, lights, placeCamera, podium, tank, type Framing, type Tank } from './scene';

/** Le perso en 3D sur son podium (ou dans sa cuve tant que rien n'est coché aujourd'hui).
 *  On le fait tourner du doigt, un tap le fait danser. Premier truc coché : flash, il sort de la cuve. */

const FRONT = -0.25;

type Controls = {
  angle: number;
  target: number | null;
  dragging: boolean;
  releasedAt: number;
  danceUntil: number;
};

/** Contrôle du perso par le doigt : à brancher sur n'importe quelle vue (ex. la zone vide au-dessus du menu). */
export function useCharacterControls(enabled = true) {
  const controls = useRef<Controls>({ angle: FRONT, target: null, dragging: false, releasedAt: 0, danceUntil: 0 });
  const lastDx = useRef(0);
  const panHandlers = useMemo(() => {
    const end = (dx: number, dy: number, vx: number) => {
      const c = controls.current;
      lastDx.current = 0;
      c.dragging = false;
      c.releasedAt = Date.now();
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) c.danceUntil = Date.now() + 5000;
      else c.target = c.angle + (vx * 1000) / 900;
    };
    return PanResponder.create({
      onStartShouldSetPanResponder: () => enabled,
      onMoveShouldSetPanResponderCapture: (_, g) => enabled && Math.abs(g.dx) > 8 && Math.abs(g.dx) > Math.abs(g.dy) * 1.2,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        controls.current.dragging = true;
        controls.current.target = null;
        lastDx.current = 0;
      },
      onPanResponderMove: (_, g) => {
        controls.current.angle += (g.dx - lastDx.current) / 90;
        lastDx.current = g.dx;
      },
      onPanResponderRelease: (_, g) => end(g.dx, g.dy, g.vx),
      onPanResponderTerminate: () => end(99, 0, 0),
    }).panHandlers;
  }, [enabled]);
  return { controls, panHandlers };
}

export type CharacterControls = ReturnType<typeof useCharacterControls>;

export function CharacterView({ avatar, state, framing = 'screen', background, interactive = true, external, style, children }: {
  avatar: AvatarConfig;
  state: CharacterState;
  framing?: Framing;
  background: string;
  interactive?: boolean;
  /** Contrôles fournis par l'écran (sinon le perso gère le doigt lui-même). */
  external?: CharacterControls;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}) {
  const own = useCharacterControls(interactive && !external);
  const { controls, panHandlers } = external ?? own;
  const [flash] = useState(() => new Animated.Value(0));

  const onWake = () => {
    flash.setValue(0);
    Animated.sequence([
      Animated.delay(450),
      Animated.timing(flash, { toValue: 1, duration: 220, useNativeDriver: true }),
      Animated.delay(250),
      Animated.timing(flash, { toValue: 0, duration: 800, useNativeDriver: true }),
    ]).start();
  };

  return (
    <View style={[{ backgroundColor: background, overflow: 'hidden' }, style]} {...(external ? {} : panHandlers)}
      accessible accessibilityLabel={state.awake ? 'Ton perso en 3D' : 'Ton perso dort dans sa cuve'}>
      <Canvas
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
        frameloop="always"
        camera={{ fov: 44, near: 0.05, far: 60 }}
        onCreated={({ gl }) => {
          gl.setClearColor(background, 1);
        }}
      >
        <Suspense fallback={null}>
          <Stage avatar={avatar} state={state} framing={framing} controls={controls} onWake={onWake} background={background} />
        </Suspense>
      </Canvas>
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: '#FFFFFF', opacity: flash }]} />
      {children}
    </View>
  );
}

function Stage({ avatar, state, framing, controls, onWake, background }: {
  avatar: AvatarConfig;
  state: CharacterState;
  framing: Framing;
  controls: React.RefObject<Controls>;
  onWake: () => void;
  background: string;
}) {
  const { camera, gl, scene } = useThree();
  const hair = hairFiles(avatar);
  const models = useLoader(GLTFLoader, [
    glb[`body_${avatar.body}`], glb[`clothes_${avatar.body}`], glb.animations, ...hair.map((h) => glb[h]),
  ]);
  const [skin, hair1, hair2, eye] = useLoader(THREE.TextureLoader, [
    textures[skinTextureName(avatar)], textures.hair1, textures.hair2, textures.eye,
  ]);

  useEffect(() => {
    gl.setClearColor(background, 1);
  }, [gl, background]);

  // On ne reconstruit que si l'apparence change (ou s'il retourne dans la cuve un nouveau jour).
  const [generation, setGeneration] = useState(0);
  const awakeRef = useRef(state.awake);
  const appearance = `${JSON.stringify(avatar)}|${Math.round(state.muscle * 20)}|${Math.round(state.belly * 20)}|${generation}`;

  const ambiance = sceneKinds.find((s) => s.id === avatar.scene)?.color ?? '#5C8FFA';
  const built = useMemo(() => {
    const character = buildCharacter({
      body: models[0], clothes: models[1], animations: models[2], hair: models.slice(3),
      skin, hairTextures: { hair1, hair2 }, eye,
    }, avatar, state);
    character.root.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) o.castShadow = true;
    });
    const world = new THREE.Group();
    world.add(lights(ambiance, brand.orange));
    world.add(podium(ambiance, brand.orange));
    const pivot = new THREE.Group();
    pivot.add(character.root);
    world.add(pivot);
    const theTank = state.awake ? null : tank();
    if (theTank) world.add(theTank.node);
    awakeRef.current = state.awake;
    return { world, pivot, character, tank: theTank };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appearance, models, skin]);

  useEffect(() => {
    scene.add(built.world);
    placeCamera(camera as THREE.PerspectiveCamera, framing, awakeRef.current);
    return () => {
      scene.remove(built.world);
      built.character.mixer.stopAllAction();
    };
  }, [built, scene, camera, framing]);

  // Réveil : l'eau se vide, flash, il apparaît debout. Nouveau jour : retour dans la cuve.
  const wake = useRef<{ start: number; swapped: boolean } | null>(null);
  const tankRef = useRef<Tank | null>(null);
  useEffect(() => {
    tankRef.current = built.tank;
  }, [built]);
  useEffect(() => {
    if (state.awake && !awakeRef.current && !wake.current) {
      wake.current = { start: performance.now(), swapped: false };
      onWake();
    } else if (!state.awake && awakeRef.current) {
      setGeneration((g) => g + 1);
    }
  }, [state.awake, onWake]);

  const celebrating = state.today >= 1;
  useFrame((_, delta) => {
    const c = controls.current;
    const now = Date.now();
    const { character, pivot } = built;

    // Rotation : doigt, élan, puis retour de face
    if (!c.dragging) {
      if (c.target !== null && now - c.releasedAt < 600) c.angle += (c.target - c.angle) * Math.min(1, delta * 8);
      else if (now - c.releasedAt > 2000) {
        c.target = null;
        c.angle += (FRONT - c.angle) * Math.min(1, delta * 2.2);
      }
    }
    pivot.rotation.y = c.angle;

    // Sortie de cuve
    const w = wake.current;
    const theTank = tankRef.current;
    if (w && theTank) {
      const elapsed = (performance.now() - w.start) / 1000;
      animateTank(theTank, performance.now() / 1000, Math.min(1, elapsed / 0.55));
      if (!w.swapped && elapsed > 0.67) {
        w.swapped = true;
        built.world.remove(theTank.node);
        tankRef.current = null;
        awakeRef.current = true;
        placeCamera(camera as THREE.PerspectiveCamera, framing, true);
        character.root.position.y = 0;
        character.root.scale.setScalar(1);
        character.openEyes();
        character.play(celebrating ? DANCE : REST, 0);
        wake.current = null;
      }
    } else if (theTank) {
      animateTank(theTank, performance.now() / 1000, 0);
    }

    if (awakeRef.current) playRest(character, celebrating || now < c.danceUntil);
    character.mixer.update(Math.min(delta, 0.1));
  });

  return null;
}

function playRest(character: BuiltCharacter, dancing: boolean) {
  character.play(dancing ? DANCE : REST);
}

