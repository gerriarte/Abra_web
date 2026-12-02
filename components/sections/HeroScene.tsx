'use client';

/**
 * Hero scene: the A:BRA Loop as a tilted 3D ring. Criterion particles drift inside it; a signal
 * travels the ring and rests on each phase (Insight → Build → Launch → Learn), leaving a glowing
 * trail. A slow camera drift and bloom give it depth. Decorative (aria-hidden): the copy carries the meaning.
 */

import { useEffect, useMemo, useRef, type RefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import { useReducedMotion } from 'framer-motion';
import * as THREE from 'three';

type Phase = { name: string; title: string };

const CYCLE = 18; // seconds per full turn
const DWELL = 1.5; // seconds the signal rests on each phase
const TRAVEL = CYCLE - 4 * DWELL; // seconds moving between phases

const RX = 3.5; // ring radius (world units)
const RY = 1.75;
const TILT = 0.42; // tilts the ring toward the camera for depth
const GROUP_X = 4.2; // moves the ring to the right of the headline
const START = Math.PI; // Insight sits on the left; the ring runs clockwise on screen.
const TRAIL = 48;

const TEAL = new THREE.Color('#00C6BA');
const HEAD = new THREE.Color('#2EE8DC');
const TRAIL_COLORS = Array.from({ length: TRAIL }, (_, i) => TEAL.clone().multiplyScalar(1 - i / TRAIL));

const ringPoint = (theta: number) =>
  new THREE.Vector3(RX * Math.cos(theta), RY * Math.sin(theta) * Math.cos(TILT), RY * Math.sin(theta) * Math.sin(TILT));

// Closed curve through the ring; getPointAt() is arc-length parameterised, so timing is by distance.
const CURVE = new THREE.CatmullRomCurve3(
  Array.from({ length: 240 }, (_, i) => ringPoint(START + (i / 240) * Math.PI * 2)),
  true,
  'centripetal',
);

const SAMPLE_N = 1200;
const SAMPLED = Array.from({ length: SAMPLE_N }, (_, i) => CURVE.getPointAt(i / SAMPLE_N));
const nearestU = (p: THREE.Vector3) => {
  let best = 0;
  let bestD = Infinity;
  for (let i = 0; i < SAMPLE_N; i++) {
    const d = SAMPLED[i].distanceToSquared(p);
    if (d < bestD) {
      bestD = d;
      best = i;
    }
  }
  return best / SAMPLE_N;
};

// Phase nodes every quarter turn, located by arc length.
const NODE_U = [0, 1, 2, 3].map((k) => nearestU(ringPoint(START + (k * Math.PI) / 2)));
const NODE_POS = NODE_U.map((u) => CURVE.getPointAt(u));

// Timeline in seconds: rest on node 0, travel, rest on node 1, ..., travel back to the start.
const LEG = [NODE_U[1] - NODE_U[0], NODE_U[2] - NODE_U[1], NODE_U[3] - NODE_U[2], 1 - NODE_U[3]];
const ARRIVE: number[] = [0];
const DEPART: number[] = [DWELL];
for (let k = 1; k < 4; k++) {
  ARRIVE[k] = DEPART[k - 1] + LEG[k - 1] * TRAVEL;
  DEPART[k] = ARRIVE[k] + DWELL;
}
const KEY_T = [0, DEPART[0], ARRIVE[1], DEPART[1], ARRIVE[2], DEPART[2], ARRIVE[3], DEPART[3], CYCLE];
const KEY_V = [0, 0, NODE_U[1], NODE_U[1], NODE_U[2], NODE_U[2], NODE_U[3], NODE_U[3], 1];

const easeInOut = (s: number) => (s < 0.5 ? 4 * s * s * s : 1 - Math.pow(-2 * s + 2, 3) / 2);

/** Position of the signal along the ring (0..1) at a given time, easing in and out of each leg. */
const signalU = (time: number) => {
  const t = ((time % CYCLE) + CYCLE) % CYCLE;
  for (let i = 0; i < KEY_T.length - 1; i++) {
    if (t <= KEY_T[i + 1]) {
      const span = KEY_T[i + 1] - KEY_T[i];
      const s = span > 0 ? (t - KEY_T[i]) / span : 1;
      return KEY_V[i] + (KEY_V[i + 1] - KEY_V[i]) * easeInOut(s);
    }
  }
  return 1;
};

/** How strongly phase k is lit at time t: ramps in as the signal arrives, holds, then fades. */
const pulseOf = (k: number, t: number) => {
  let d = t - ARRIVE[k];
  if (k === 0 && t > CYCLE - 1) d = t - CYCLE;
  if (d < -0.3) return 0;
  if (d < 0) return 1 + d / 0.3;
  if (d <= DWELL) return 1;
  return Math.max(0, 1 - (d - DWELL) / 0.8);
};

const LABEL_POS = [
  '-translate-x-1/2 mt-7 text-center',
  '-translate-x-1/2 -translate-y-full -mt-7 text-center',
  '-translate-x-full -translate-y-1/2 -ml-5 text-right',
  '-translate-x-1/2 mt-7 text-center',
];

function buildDust() {
  const n = 600;
  const arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = 0.15 + Math.random() * 0.8;
    arr[i * 3] = Math.cos(a) * RX * r;
    arr[i * 3 + 1] = Math.sin(a) * RY * r * 0.9 + (Math.random() - 0.5) * 0.4;
    arr[i * 3 + 2] = (Math.random() - 0.5) * 1.6;
  }
  return new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(arr, 3));
}

function Scene({ reduce, labelRefs }: { reduce: boolean; labelRefs: RefObject<(HTMLDivElement | null)[]> }) {
  const groupRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Mesh>(null);
  const dustRef = useRef<THREE.Points>(null);
  const trailRef = useRef<THREE.InstancedMesh>(null);
  const haloRefs = useRef<(THREE.Mesh | null)[]>([]);
  const dust = useMemo(buildDust, []);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const tmp = useMemo(() => new THREE.Vector3(), []);
  const { camera, size, invalidate } = useThree();

  // Reduced motion: no loop; render one still frame with the signal on Insight.
  useEffect(() => {
    if (reduce) invalidate();
  }, [reduce, invalidate]);

  useFrame((state) => {
    const t = reduce ? 0 : state.clock.elapsedTime;

    // Cinematic camera: a slow, small drift.
    camera.position.set(Math.sin(t * 0.09) * 0.55, 0.6 + Math.sin(t * 0.13) * 0.12, 13);
    camera.lookAt(0, 0, 0);

    const group = groupRef.current;
    if (group) group.rotation.y = Math.sin(t * 0.05) * 0.03;

    // Signal head and trail.
    const sig = signalU(t);
    if (headRef.current) headRef.current.position.copy(CURVE.getPointAt(sig, tmp));

    const trail = trailRef.current;
    if (trail) {
      for (let i = 0; i < TRAIL; i++) {
        CURVE.getPointAt(signalU(t - i * 0.035), tmp);
        const s = 1 - i / TRAIL;
        dummy.position.copy(tmp);
        dummy.scale.setScalar(0.03 + 0.035 * s);
        dummy.updateMatrix();
        trail.setMatrixAt(i, dummy.matrix);
        trail.setColorAt(i, TRAIL_COLORS[i]);
      }
      trail.instanceMatrix.needsUpdate = true;
      if (trail.instanceColor) trail.instanceColor.needsUpdate = true;
    }

    // Phase halos light while the signal rests on each node.
    const phaseT = ((t % CYCLE) + CYCLE) % CYCLE;
    for (let k = 0; k < 4; k++) {
      const halo = haloRefs.current[k];
      if (!halo) continue;
      const p = pulseOf(k, phaseT);
      const mat = halo.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.08 + 0.4 * p;
      halo.scale.setScalar(1 + 0.3 * p);
    }

    // Project each phase label onto the screen.
    labelRefs.current.forEach((el, k) => {
      if (!el || !group) return;
      tmp.copy(NODE_POS[k]);
      group.localToWorld(tmp);
      tmp.project(camera);
      const x = (tmp.x * 0.5 + 0.5) * size.width;
      const y = (-tmp.y * 0.5 + 0.5) * size.height;
      el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      el.style.opacity = '1';
    });

    if (dustRef.current) dustRef.current.rotation.y = t * 0.02;
  });

  return (
    <group ref={groupRef} position={[GROUP_X, 0, 0]}>
      {/* The ring: a thin line plus a soft glow tube. */}
      <mesh>
        <tubeGeometry args={[CURVE, 400, 0.012, 8, true]} />
        <meshBasicMaterial color={TEAL} transparent opacity={0.45} />
      </mesh>
      <mesh>
        <tubeGeometry args={[CURVE, 400, 0.07, 12, true]} />
        <meshBasicMaterial color={TEAL} transparent opacity={0.05} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>

      {/* Criterion particles drifting inside the ring. */}
      <points ref={dustRef} geometry={dust}>
        <pointsMaterial
          color={TEAL}
          size={0.035}
          sizeAttenuation
          transparent
          opacity={0.55}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* Phase nodes. */}
      {NODE_POS.map((p, k) => (
        <group key={k} position={p}>
          <mesh
            ref={(el) => {
              haloRefs.current[k] = el;
            }}
          >
            <sphereGeometry args={[0.14, 24, 24]} />
            <meshBasicMaterial color={TEAL} transparent opacity={0.1} depthWrite={false} blending={THREE.AdditiveBlending} />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.07, 16, 16]} />
            <meshBasicMaterial color={TEAL} toneMapped={false} />
          </mesh>
        </group>
      ))}

      {/* The signal: a bright head with a fading trail. */}
      <instancedMesh ref={trailRef} args={[undefined, undefined, TRAIL]}>
        <sphereGeometry args={[1, 8, 8]} />
        <meshBasicMaterial color="#ffffff" toneMapped={false} transparent opacity={0.9} />
      </instancedMesh>
      <mesh ref={headRef}>
        <sphereGeometry args={[0.07, 16, 16]} />
        <meshBasicMaterial color={HEAD} toneMapped={false} />
      </mesh>
    </group>
  );
}

export default function HeroScene({ phases }: { phases: Phase[] }) {
  const reduce = !!useReducedMotion();
  const labelRefs = useRef<(HTMLDivElement | null)[]>([]);

  return (
    <div className="relative h-full w-full">
      <Canvas
        className="absolute inset-0"
        dpr={[1, 1.75]}
        frameloop={reduce ? 'demand' : 'always'}
        camera={{ position: [0, 0.6, 13], fov: 35 }}
        gl={{ antialias: true, alpha: true }}
      >
        <Scene reduce={reduce} labelRefs={labelRefs} />
        <EffectComposer>
          <Bloom intensity={1.1} luminanceThreshold={0.25} luminanceSmoothing={0.2} mipmapBlur />
        </EffectComposer>
      </Canvas>

      {phases.map((phase, k) => (
        <div
          key={phase.name}
          ref={(el) => {
            labelRefs.current[k] = el;
          }}
          className="pointer-events-none absolute left-0 top-0 opacity-0 transition-opacity duration-700"
        >
          <div className={`whitespace-nowrap ${LABEL_POS[k]}`}>
            <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-white" style={{ fontFamily: 'var(--abra-mono)' }}>
              {phase.name}
            </p>
            <p className="text-[15px] font-light text-white/75">{phase.title}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
