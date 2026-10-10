"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { addTick, now, removeTick } from "@/lib/ticker";

/* The WebGL radar planet. Same idea and same framing as the Canvas 2D
   RadarGlobe (which stays as the no-WebGL fallback), rebuilt in three.js so
   it can carry what 2D can't: ~9k soft additive points, an opaque body with
   an inner Fresnel rim, a proper atmosphere halo, real 3D rings, signal arcs
   and a planet that leans toward the cursor.

   The camera is ORTHOGRAPHIC in CSS-pixel units. That keeps the composition
   exact — horizon at `horizon` px from the canvas top, radius as a fraction
   of width — so the hero layout doesn't depend on perspective tuning. The
   depth comes from the lighting, not from the lens.

   Loaded with next/dynamic, so three.js never sits in the first-load bundle.
   Draws on the shared ticker (lib/ticker) and stops off screen. */

const POINTS = 9000;
const TILT = 0.56;
const SPIN = 0.016;
const SWEEP = 0.5;
const TRAIL = 1.4;
const DPR_CAP = 1.5;
const ARC_POOL = 6;
const ARC_SEGMENTS = 64;

type Props = {
  className?: string;
  horizon?: number;
  scale?: number;
  arcLift?: number;
  onFail?: () => void;
};

const POINT_VERT = /* glsl */ `
  uniform float uSpin;
  uniform float uBeam;
  uniform float uPR;
  attribute float aRand;
  varying float vA;
  varying float vGlow;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * viewMatrix * world;
    vec3 n = normalize(mat3(modelMatrix) * position);
    float facing = n.z;

    float c = cos(uSpin), s = sin(uSpin);
    vec2 q = vec2(c * position.x + s * position.z, -s * position.x + c * position.z);
    float lag = mod(uBeam - atan(q.y, q.x), 6.2831853);
    float glow = lag < ${TRAIL.toFixed(2)} ? 1.0 - lag / ${TRAIL.toFixed(2)} : 0.0;
    vGlow = glow * glow;

    float depth = smoothstep(0.02, 0.45, facing);
    vA = depth * (0.2 + vGlow * 0.75) * (0.75 + aRand * 0.5);
    gl_PointSize = (1.3 + depth * 1.5 + vGlow * 1.3) * uPR;
  }
`;

const POINT_FRAG = /* glsl */ `
  varying float vA;
  varying float vGlow;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float soft = smoothstep(0.5, 0.05, d);
    vec3 col = mix(vec3(0.66, 0.67, 0.7), vec3(0.84, 0.89, 1.0), vGlow);
    gl_FragColor = vec4(col, soft * vA);
  }
`;

const NODE_VERT = /* glsl */ `
  uniform float uPR;
  attribute float aAge;
  varying float vAge;
  varying float vFacing;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * viewMatrix * world;
    vFacing = normalize(mat3(modelMatrix) * position).z;
    vAge = aAge;
    gl_PointSize = 48.0 * uPR;
  }
`;

const NODE_FRAG = /* glsl */ `
  varying float vAge;
  varying float vFacing;
  void main() {
    if (vFacing < 0.06) discard;
    float d = length(gl_PointCoord - 0.5) * 48.0;
    float lit = vAge < 3.0 ? 1.0 - vAge / 3.0 : 0.0;
    float core = smoothstep(2.6, 1.0, d) * (0.5 + lit * 0.5);
    float halo = smoothstep(9.0, 0.0, d) * lit * 0.35;
    float ring = 0.0;
    if (vAge < 1.6) {
      float p = vAge / 1.6;
      ring = (1.0 - p) * 0.6 * smoothstep(1.3, 0.0, abs(d - (3.0 + p * 18.0)));
    }
    float a = (core + halo + ring) * smoothstep(0.06, 0.3, vFacing);
    gl_FragColor = vec4(0.925, 0.816, 0.549, a);
  }
`;

const BODY_VERT = /* glsl */ `
  varying vec3 vN;
  varying float vY;
  void main() {
    vN = normalize(normalMatrix * normal);
    vec4 world = modelMatrix * vec4(position, 1.0);
    vY = world.y;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const BODY_FRAG = /* glsl */ `
  uniform float uTop;
  uniform float uR;
  varying vec3 vN;
  varying float vY;
  void main() {
    float t = clamp((uTop - vY) / (uR * 0.7), 0.0, 1.0);
    vec3 base = mix(vec3(0.088, 0.088, 0.09), vec3(0.039, 0.039, 0.04), smoothstep(0.0, 1.0, t));
    float rim = pow(1.0 - clamp(vN.z, 0.0, 1.0), 5.0);
    vec3 col = base + vec3(0.8, 0.87, 1.0) * rim * 0.12;
    gl_FragColor = vec4(col, 1.0);
  }
`;

/* Full-canvas backdrop in CSS-px space: the dawn above the horizon, the
   atmosphere hugging the planet, and the rim light along its top edge. */
const BACK_VERT = /* glsl */ `
  void main() { gl_Position = vec4(position.xy, 0.999, 1.0); }
`;

const BACK_FRAG = /* glsl */ `
  uniform vec2 uSize;
  uniform float uPR;
  uniform float uHorizon;
  uniform float uR;
  void main() {
    vec2 p = vec2(gl_FragCoord.x / uPR, uSize.y - gl_FragCoord.y / uPR);
    vec2 c = vec2(uSize.x * 0.5, uHorizon + uR);
    float d = distance(p, c);

    float r0 = max(uSize.x * 0.55, 420.0);
    float dd = distance(p, vec2(uSize.x * 0.5, uHorizon)) / r0;
    float dawn = dd < 0.35 ? mix(0.11, 0.04, dd / 0.35) : mix(0.04, 0.0, clamp((dd - 0.35) / 0.65, 0.0, 1.0));

    float outside = max(d - uR, 0.0) / (uR * 0.1);
    float halo = d > uR * 0.97 ? exp(-outside * 3.6) * 0.14 : 0.0;

    float across = abs(p.x - c.x) / (uR * 0.8);
    float above = step(p.y, c.y);
    float rim = exp(-abs(d - uR) / 0.8) * 0.7 * clamp(1.0 - across, 0.0, 1.0) * above;

    /* the spot: where the planet's rim is brightest the light turns gold,
       as a thin line plus a tight bloom, so it reads as light and not fog */
    float spot = exp(-pow(across * 1.9, 2.0));
    float goldLine = exp(-abs(d - uR) / 1.1) * above * spot;
    float goldBloom = (d > uR * 0.985 ? exp(-outside * 5.0) : 0.0) * above * spot * 0.15;

    float aCold = clamp(dawn + halo + rim * (1.0 - spot * 0.7), 0.0, 1.0);
    vec3 cCold = mix(vec3(0.84, 0.89, 1.0), vec3(0.74, 0.82, 1.0), clamp(halo * 5.0, 0.0, 1.0));
    cCold = mix(cCold, vec3(0.93, 0.96, 1.0), clamp(rim * 1.3, 0.0, 1.0));
    float aGold = clamp(goldLine * 0.9 + goldBloom, 0.0, 1.0);
    vec3 cGold = mix(vec3(0.96, 0.78, 0.4), vec3(1.0, 0.9, 0.62), clamp(goldLine * 1.2, 0.0, 1.0));

    float a = clamp(aCold + aGold, 0.0, 1.0);
    vec3 col = (cCold * aCold + cGold * aGold) / max(aCold + aGold, 0.0001);
    gl_FragColor = vec4(col, a);
  }
`;

const ARC_VERT = /* glsl */ `
  attribute float aT;
  varying float vT;
  void main() {
    vT = aT;
    gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0);
  }
`;

const ARC_FRAG = /* glsl */ `
  uniform float uHead;
  uniform float uFade;
  varying float vT;
  void main() {
    if (vT > uHead) discard;
    float a = smoothstep(uHead - 0.3, uHead, vT) * uFade * 0.55;
    float tip = smoothstep(uHead - 0.1, uHead, vT);
    gl_FragColor = vec4(mix(vec3(0.84, 0.89, 1.0), vec3(1.0, 0.88, 0.58), tip * 0.9), a);
  }
`;

type Arc = { line: THREE.Line; mat: THREE.ShaderMaterial; born: number; live: boolean };

export default function GlobeGL({
  className = "",
  horizon = 120,
  scale = 0.62,
  arcLift = 70,
  onFail,
}: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas: cv,
        antialias: true,
        alpha: true,
        powerPreference: "low-power",
      });
    } catch {
      onFail?.();
      return;
    }
    renderer.setClearColor(0x000000, 0);

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(pointer: fine)").matches;

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -5000, 5000);
    camera.position.z = 2000;

    /* backdrop */
    const backMat = new THREE.ShaderMaterial({
      vertexShader: BACK_VERT,
      fragmentShader: BACK_FRAG,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      uniforms: {
        uSize: { value: new THREE.Vector2(1, 1) },
        uPR: { value: 1 },
        uHorizon: { value: horizon },
        uR: { value: 500 },
      },
    });
    const back = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), backMat);
    back.frustumCulled = false;
    back.renderOrder = -10;
    scene.add(back);

    /* planet: root (position) → tilt (lean + parallax) → spin */
    const root = new THREE.Group();
    const tilt = new THREE.Group();
    const spin = new THREE.Group();
    tilt.rotation.x = TILT;
    root.add(tilt);
    tilt.add(spin);
    scene.add(root);

    const bodyMat = new THREE.ShaderMaterial({
      vertexShader: BODY_VERT,
      fragmentShader: BODY_FRAG,
      uniforms: { uTop: { value: 0 }, uR: { value: 500 } },
    });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.995, 128, 96), bodyMat);
    tilt.add(body);

    /* fibonacci points */
    const pos = new Float32Array(POINTS * 3);
    const rand = new Float32Array(POINTS);
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < POINTS; i++) {
      const y = 1 - ((i + 0.5) / POINTS) * 2;
      const r = Math.sqrt(1 - y * y);
      pos[i * 3] = Math.cos(i * golden) * r;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = Math.sin(i * golden) * r;
      rand[i] = ((i * 2654435761) % 1000) / 1000;
    }
    const pointGeo = new THREE.BufferGeometry();
    pointGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    pointGeo.setAttribute("aRand", new THREE.BufferAttribute(rand, 1));
    const pointMat = new THREE.ShaderMaterial({
      vertexShader: POINT_VERT,
      fragmentShader: POINT_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uSpin: { value: 0 }, uBeam: { value: 0 }, uPR: { value: 1 } },
    });
    const points = new THREE.Points(pointGeo, pointMat);
    points.scale.setScalar(1.001);
    spin.add(points);

    /* source nodes — a deterministic handful in the visible polar cap */
    const nodeIdx: number[] = [];
    for (let i = 0; i < POINTS && nodeIdx.length < 18; i += 173) {
      const y = pos[i * 3 + 1];
      if (y > 0.45 && y < 0.93) nodeIdx.push(i);
    }
    const nodePos = new Float32Array(nodeIdx.length * 3);
    nodeIdx.forEach((i, k) => {
      nodePos[k * 3] = pos[i * 3] * 1.003;
      nodePos[k * 3 + 1] = pos[i * 3 + 1] * 1.003;
      nodePos[k * 3 + 2] = pos[i * 3 + 2] * 1.003;
    });
    const ages = new Float32Array(nodeIdx.length).fill(99);
    const nodeGeo = new THREE.BufferGeometry();
    nodeGeo.setAttribute("position", new THREE.BufferAttribute(nodePos, 3));
    const ageAttr = new THREE.BufferAttribute(ages, 1);
    nodeGeo.setAttribute("aAge", ageAttr);
    const nodeMat = new THREE.ShaderMaterial({
      vertexShader: NODE_VERT,
      fragmentShader: NODE_FRAG,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uPR: { value: 1 } },
    });
    const nodes = new THREE.Points(nodeGeo, nodeMat);
    nodes.renderOrder = 5;
    spin.add(nodes);
    const lastPing = new Float32Array(nodeIdx.length).fill(-99);
    const lastLag = new Float32Array(nodeIdx.length).fill(NaN);

    /* radar rings — latitude circles round the pole (they don't spin) */
    const ringMats: THREE.LineBasicMaterial[] = [];
    for (let k = 1; k <= 5; k++) {
      const colat = k * 0.19;
      const pts: THREE.Vector3[] = [];
      for (let s = 0; s < 160; s++) {
        const a = (s / 160) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * Math.sin(colat), Math.cos(colat), Math.sin(a) * Math.sin(colat)));
      }
      const mat = new THREE.LineBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.16 - k * 0.022,
        depthWrite: false,
      });
      ringMats.push(mat);
      const ring = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), mat);
      ring.scale.setScalar(1.002);
      tilt.add(ring);
    }

    /* signal arcs — a pool, re-aimed each time a node pings */
    const arcs: Arc[] = [];
    for (let a = 0; a < ARC_POOL; a++) {
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(new Float32Array((ARC_SEGMENTS + 1) * 3), 3));
      const t = new Float32Array(ARC_SEGMENTS + 1);
      for (let s = 0; s <= ARC_SEGMENTS; s++) t[s] = s / ARC_SEGMENTS;
      g.setAttribute("aT", new THREE.BufferAttribute(t, 1));
      const mat = new THREE.ShaderMaterial({
        vertexShader: ARC_VERT,
        fragmentShader: ARC_FRAG,
        transparent: true,
        depthWrite: false,
        depthTest: false,
        blending: THREE.AdditiveBlending,
        uniforms: { uHead: { value: 0 }, uFade: { value: 0 } },
      });
      const line = new THREE.Line(g, mat);
      line.frustumCulled = false;
      line.renderOrder = 8;
      line.visible = false;
      scene.add(line);
      arcs.push({ line, mat, born: 0, live: false });
    }

    let w = 1;
    let h = 1;
    let R = 500;
    let yH = 0; // horizon in world (y-up) space

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, DPR_CAP);
      w = cv.clientWidth || 1;
      h = cv.clientHeight || 1;
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      camera.left = -w / 2;
      camera.right = w / 2;
      camera.top = h / 2;
      camera.bottom = -h / 2;
      camera.updateProjectionMatrix();

      R = Math.min(Math.max(w * scale, 420), 1150);
      yH = h / 2 - horizon;
      root.position.set(0, yH - R, 0);
      tilt.scale.setScalar(R);

      backMat.uniforms.uSize.value.set(w, h);
      backMat.uniforms.uPR.value = dpr;
      backMat.uniforms.uR.value = R;
      bodyMat.uniforms.uTop.value = yH;
      bodyMat.uniforms.uR.value = R;
      pointMat.uniforms.uPR.value = dpr;
      nodeMat.uniforms.uPR.value = dpr;
      if (!running) frame();
    };

    /* pointer parallax — eased so the planet feels heavy */
    let px = 0;
    let py = 0;
    let tx = 0;
    let ty = 0;
    const onMove = (e: PointerEvent) => {
      tx = e.clientX / window.innerWidth - 0.5;
      ty = e.clientY / window.innerHeight - 0.5;
    };
    if (fine && !reduced) window.addEventListener("pointermove", onMove, { passive: true });

    const start = now() - 4;
    let lastY = window.scrollY;
    let velocity = 0;
    let spinAngle = 0;
    let lastT = 0;
    const tmp = new THREE.Vector3();

    const spawnArc = (from: THREE.Vector3, t: number) => {
      const arc = arcs.find((a) => !a.live);
      if (!arc) return;
      const to = new THREE.Vector3(0, yH + arcLift, 0);
      const mid = new THREE.Vector3(from.x * 0.35, Math.max(from.y, to.y) + 150, 0);
      const attr = arc.line.geometry.getAttribute("position") as THREE.BufferAttribute;
      for (let s = 0; s <= ARC_SEGMENTS; s++) {
        const u = s / ARC_SEGMENTS;
        const a = (1 - u) * (1 - u);
        const b = 2 * (1 - u) * u;
        const c = u * u;
        attr.setXYZ(s, a * from.x + b * mid.x + c * to.x, a * from.y + b * mid.y + c * to.y, 0);
      }
      attr.needsUpdate = true;
      arc.born = t;
      arc.live = true;
      arc.line.visible = true;
    };

    const frame = () => {
      const t = now() - start;
      const dt = Math.min(Math.max(t - lastT, 0), 0.05);
      lastT = t;

      /* scrolling spins the planet a little faster — scrollY is a cached
         value, so reading it per frame costs no layout */
      const y = window.scrollY;
      velocity += (y - lastY - velocity) * 0.2;
      lastY = y;
      const boost = Math.min(Math.abs(velocity) / 30, 1);
      spinAngle += dt * (SPIN + boost * 0.12);
      spin.rotation.y = spinAngle;

      px += (tx - px) * 0.04;
      py += (ty - py) * 0.04;
      tilt.rotation.x = TILT + py * 0.07;
      tilt.rotation.z = -px * 0.05;

      const beam = (t * SWEEP) % (Math.PI * 2);
      pointMat.uniforms.uSpin.value = spinAngle;
      pointMat.uniforms.uBeam.value = beam;

      /* pings: when the beam crosses a node's azimuth */
      root.updateMatrixWorld();
      const c = Math.cos(spinAngle);
      const s = Math.sin(spinAngle);
      for (let k = 0; k < nodeIdx.length; k++) {
        const x = nodePos[k * 3];
        const z = nodePos[k * 3 + 2];
        const qx = c * x + s * z;
        const qz = -s * x + c * z;
        let lag = beam - Math.atan2(qz, qx);
        lag = ((lag % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
        if (!Number.isNaN(lastLag[k]) && lag < lastLag[k] && t - lastPing[k] > 2) {
          lastPing[k] = t;
          tmp.set(x, nodePos[k * 3 + 1], z);
          spin.localToWorld(tmp);
          if (!reduced && tmp.z > R * 0.1 && tmp.y < h / 2) spawnArc(tmp.clone(), t);
        }
        lastLag[k] = lag;
        ages[k] = t - lastPing[k];
      }
      ageAttr.needsUpdate = true;

      for (const a of arcs) {
        if (!a.live) continue;
        const age = t - a.born;
        a.mat.uniforms.uHead.value = Math.min(age / 1.8, 1);
        a.mat.uniforms.uFade.value = age > 1.8 ? Math.max(1 - (age - 1.8) / 0.6, 0) : 1;
        if (age > 2.4) {
          a.live = false;
          a.line.visible = false;
        }
      }

      renderer.render(scene, camera);
    };

    let running = false;
    let visible = false;
    const play = () => {
      if (running || reduced || !visible || document.hidden) return;
      running = true;
      addTick(frame);
    };
    const pause = () => {
      if (!running) return;
      running = false;
      removeTick(frame);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(cv);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) play();
      else pause();
    });
    io.observe(cv);
    const onVis = () => (document.hidden ? pause() : play());
    document.addEventListener("visibilitychange", onVis);

    const onLost = (e: Event) => {
      e.preventDefault();
      pause();
      onFail?.();
    };
    cv.addEventListener("webglcontextlost", onLost);

    frame();
    cv.dataset.ready = "true";

    return () => {
      pause();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pointermove", onMove);
      cv.removeEventListener("webglcontextlost", onLost);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
        else mat?.dispose();
      });
      ringMats.forEach((m) => m.dispose());
      renderer.dispose();
    };
  }, [horizon, scale, arcLift, onFail]);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className={`globe-gl pointer-events-none block h-full w-full ${className}`}
    />
  );
}
