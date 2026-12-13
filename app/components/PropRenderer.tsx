"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import { AnimationMixer, Group, Mesh, MeshStandardMaterial, OrthographicCamera, Scene, ShaderMaterial } from "three";
import { GLTFLoader, type GLTF } from "three/addons/loaders/GLTFLoader.js";
import { addCoffee, loadCoffee } from "./coffee-motion";
import type { PropSlot } from "./StoryProp";

const framing = { drive: 4.95, key: 5.15, battery: 5.24, cup: 5.35 };
const entryAngles = {
  drive: [-.42, 1.42], key: [.72, -1.18], cup: [-.32, .88], battery: [.46, -1.6],
};
const duration = 2.5;

// Fixed orthographic studio. Approximate the softboxes analytically so metal
// can reflect the room without downloading an HDR map or rendering shadow maps.
function studio(source: MeshStandardMaterial) {
  return new ShaderMaterial({
    side: source.side,
    uniforms: {
      base: { value: source.color },
      metal: { value: source.metalness },
      rough: { value: source.roughness },
      glow: { value: source.emissive.clone().multiplyScalar(source.emissiveIntensity) },
    },
    vertexShader: `
      varying vec3 vN;
      varying vec3 vP;
      void main() {
        vN = normalMatrix * normal;
        vec4 p = modelViewMatrix * vec4(position, 1.);
        vP = p.xyz;
        gl_Position = projectionMatrix * p;
      }`,
    fragmentShader: `
      uniform vec3 base, glow;
      uniform float rough, metal;
      varying vec3 vN, vP;
      void main() {
        vec3 n = normalize(vN) * (gl_FrontFacing ? 1. : -1.);
        vec3 r = reflect(vec3(0.,0.,-1.), n);
        vec3 key = normalize(vec3(-.65,.88,1.));
        float soft = .32 + .17 * n.y + .65 * max(dot(n,key),0.) + .12 * n.z;
        soft += .12 * max(dot(n,normalize(vec3(1.,.25,.45))),0.);
        float strip = 1. - smoothstep(.02,.08+rough*.65,abs(r.x-.78+.07*vP.x));
        float box = smoothstep(.78-rough*.45,1.,dot(r,normalize(key-.09*vP)));
        float rim = pow(1.-clamp(n.z,0.,1.),3.);
        float reflection = .22 + .19*r.y + .45*smoothstep(-.3,.15,r.y-.12*vP.y)
                         + .45*smoothstep(.28,.6,-r.x) + 1.1*strip + 1.5*box;
        float gloss = 1. - smoothstep(.21,.46,rough);
        float shine = (.09*strip + .21*box + .15*rim) * (1.-rough);
        shine += gloss * (.55 * pow(box, 6.) + .18 * pow(strip, 4.));
        vec3 color = mix(base*soft + shine,base*reflection,metal) + glow;
        gl_FragColor = vec4(color,1.);
        #include <colorspace_fragment>
      }`,
  });
}

function dispose(root: Group) {
  root.traverse(node => {
    if (node instanceof Mesh) {
      node.geometry.dispose();
      node.material.dispose();
    }
  });
}

function makeModel(gltf: GLTF, slot: PropSlot, cache?: Int16Array) {
  const root = gltf.scene;
  const pour = cache && addCoffee(root, cache);
  const mixer = new AnimationMixer(root);
  gltf.animations.forEach(clip => mixer.clipAction(clip).play());
  const materials = new Map<MeshStandardMaterial, ShaderMaterial>();
  root.traverse(node => {
    if (!(node instanceof Mesh)) return;
    const source = node.material;
    if (!materials.has(source)) materials.set(source, studio(source));
    node.material = materials.get(source);
  });

  const scene = new Scene();
  scene.add(root);
  const half = framing[slot.name] / 2;
  const camera = new OrthographicCamera(-half, half, half, -half, .1, 30);
  camera.position.z = 12;
  const pitch = pour ? 21 * Math.PI / 180 : 0;
  const [tilt, yaw] = entryAngles[slot.name];
  let lastTurn = 0;
  let initialized = false;
  let x = 0, y = 0, time = 0, dirty = true;
  return {
    scene, camera,
    advance(delta: number) {
      if (!slot.visible) {
        x = y = time = 0;
        dirty = true;
        return false;
      }
      if (!dirty && !slot.play && lastTurn === slot.turn) return false;
      lastTurn = slot.turn;
      const dt = Math.min(delta, 1 / 24);
      if (slot.play) {
        time += dt;
        if (time >= duration) {
          slot.play = slot.hover;
          time = slot.hover ? time - duration : 0;
        }
      }
      const ease = 1 - Math.exp(-12 * dt);
      x += (slot.x - x) * ease;
      y += (slot.y - y) * ease;
      dirty = !slot.play && Math.abs(x) + Math.abs(y) > .001;
      if (!dirty && !slot.play) x = y = 0;
      root.rotation.set(pitch + y * (pour ? .045 : .18) + tilt * slot.turn,
        x * (pour ? .12 : .26) + yaw * slot.turn, 0, "XYZ");
      if (mixer.time !== time || !initialized) {
        mixer.setTime(time);
        pour?.(time);
        initialized = true;
      }
      return true;
    },
    get moving() { return slot.play || dirty; },
    dispose() {
      mixer.stopAllAction();
      mixer.uncacheRoot(root);
      dispose(root);
    },
  };
}

function View({ slot }: { slot: PropSlot }) {
  const invalidate = useThree(state => state.invalidate);
  const view = useRef<ReturnType<typeof makeModel> | null>(null);
  const output = useRef<CanvasRenderingContext2D | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    async function load() {
      const ctx = slot.canvas.getContext("2d");
      if (!ctx) throw new Error("Missing canvas context");
      const [gltf, cache] = await Promise.all([
        new GLTFLoader().loadAsync(`/props/${slot.name}.glb`),
        slot.name === "cup" ? loadCoffee(signal) : undefined,
      ]);
      if (signal.aborted) return dispose(gltf.scene);
      view.current = makeModel(gltf, slot, cache);
      output.current = ctx;
      slot.wake = invalidate;
      invalidate();
    }
    load().catch(() => { if (!signal.aborted) slot.status("fallback"); });
    return () => {
      controller.abort();
      slot.wake = undefined;
      view.current?.dispose();
      view.current = null;
    };
  }, [slot, invalidate]);

  // All four buttons share one WebGL context. Keep the last frame when
  // only the position changes, with no layout reads in the render loop.
  const ready = useRef(false);
  useFrame(({ gl }, delta) => {
    const model = view.current, ctx = output.current;
    if (!model || !ctx || !model.advance(delta)) return;
    gl.render(model.scene, model.camera);
    if (!ready.current) {
      ctx.canvas.width = ctx.canvas.height = gl.domElement.width;
      ctx.globalCompositeOperation = "copy";
    }
    ctx.drawImage(gl.domElement, 0, 0);
    if (!ready.current) {
      ready.current = true;
      slot.status("ready");
    }
    if (model.moving) invalidate();
  }, 1);
  return null;
}

function ContextLoss({ failed }: { failed: () => void }) {
  const canvas = useThree(state => state.gl.domElement);
  useEffect(() => {
    canvas.addEventListener("webglcontextlost", failed);
    return () => canvas.removeEventListener("webglcontextlost", failed);
  }, [canvas, failed]);
  return null;
}

export default function PropRenderer({ slots, failed }: { slots: PropSlot[]; failed: () => void }) {
  const [size] = useState(() => matchMedia("(max-width: 600px)").matches ? 352 : 576);
  return (
    <div aria-hidden="true" style={{ position: "fixed", inset: "0 auto auto 0", width: size, height: size,
      visibility: "hidden", pointerEvents: "none" }}>
      <Canvas flat dpr={1} frameloop="demand">
        <ContextLoss failed={failed} />
        {slots.map(slot => <View key={slot.name} slot={slot} />)}
      </Canvas>
    </div>
  );
}
