import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { clone as cloneSkinned } from "three/examples/jsm/utils/SkeletonUtils.js";
import { continueRender, delayRender, staticFile } from "remotion";

export type HumanRenderMode = "standard" | "fresnel_mono";
export type HumanPoseMode = "idle" | "walk" | "gesture";

interface CachedGlb {
  scene: THREE.Object3D;
  animations: THREE.AnimationClip[];
}

const glbCache = new Map<string, CachedGlb>();
const glbPromises = new Map<string, Promise<CachedGlb>>();

function loadGlb(modelPath: string): Promise<CachedGlb> {
  const existing = glbCache.get(modelPath);
  if (existing) return Promise.resolve(existing);
  let p = glbPromises.get(modelPath);
  if (!p) {
    p = new Promise((resolve, reject) => {
      const loader = new GLTFLoader();
      loader.load(
        staticFile(modelPath),
        (gltf) => {
          const data = { scene: gltf.scene, animations: gltf.animations || [] };
          glbCache.set(modelPath, data);
          resolve(data);
        },
        undefined,
        reject
      );
    });
    glbPromises.set(modelPath, p);
  }
  return p;
}

/**
 * Call inside any Remotion scene component (outside ThreeCanvas) so Remotion's
 * delayRender() waits for the .glb model BEFORE ThreeCanvas mounts frame 0.
 */
export function usePreloadGlbHuman(modelPath = "models/Human.glb"): CachedGlb | null {
  const [data, setData] = useState<CachedGlb | null>(glbCache.get(modelPath) ?? null);

  useEffect(() => {
    const cached = glbCache.get(modelPath);
    if (cached) {
      setData(cached);
      return;
    }
    const handle = delayRender(`Preloading ${modelPath}`);
    loadGlb(modelPath)
      .then((res) => {
        setData(res);
        continueRender(handle);
      })
      .catch((err) => {
        console.error(`Failed to load ${modelPath}`, err);
        continueRender(handle);
      });
  }, [modelPath]);

  return data;
}

/**
 * Monochromatic Fresnel Rim-Glow Material using MeshStandardMaterial.onBeforeCompile
 * so Three.js SkinnedMesh bone animations (walk/gesture/idle) deform properly!
 */
function createFresnelMonoMaterial(
  baseColor: string,
  rimColor: string,
  rimPower = 2.2
): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(baseColor),
    emissive: new THREE.Color(baseColor),
    emissiveIntensity: 0.35,
    roughness: 0.4,
    metalness: 0.1,
  });
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uRimColor = { value: new THREE.Color(rimColor) };
    shader.uniforms.uRimPower = { value: rimPower };
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        "#include <common>\nvarying vec3 vMonoWorldPos;\nvarying vec3 vMonoNormalW;"
      )
      .replace(
        "#include <worldpos_vertex>",
        "#include <worldpos_vertex>\nvMonoWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvMonoNormalW = normalize(mat3(modelMatrix) * objectNormal);"
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        "#include <common>\nuniform vec3 uRimColor;\nuniform float uRimPower;\nvarying vec3 vMonoWorldPos;\nvarying vec3 vMonoNormalW;"
      )
      .replace(
        "#include <dithering_fragment>",
        `
        vec3 viewDirM = normalize(cameraPosition - vMonoWorldPos);
        float fresnelM = pow(1.0 - clamp(dot(normalize(vMonoNormalW), viewDirM), 0.0, 1.0), uRimPower);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, uRimColor * 1.45, fresnelM);
        #include <dithering_fragment>
        `
      );
  };
  return mat;
}

interface GlbHumanProps {
  data: CachedGlb | null;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  animTime?: number;
  /** "idle" (breathing), "walk" (full arm/leg walk cycle), or "gesture" (talking) */
  pose?: HumanPoseMode;
  /** "standard" = PBR textures | "fresnel_mono" = glowing monochromatic silhouette */
  mode?: HumanRenderMode;
  monoBaseColor?: string;
  monoRimColor?: string;
}

export const GlbHuman: React.FC<GlbHumanProps> = ({
  data,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  animTime = 0,
  pose = "idle",
  mode = "standard",
  monoBaseColor = "#1D4ED8",
  monoRimColor = "#60A5FA",
}) => {
  const { cloned, bindQuats } = useMemo(() => {
    if (!data) return { cloned: null, bindQuats: new Map<string, THREE.Quaternion>() };
    const c = cloneSkinned(data.scene);
    const quats = new Map<string, THREE.Quaternion>();
    const monoMat =
      mode === "fresnel_mono"
        ? createFresnelMonoMaterial(monoBaseColor, monoRimColor)
        : null;

    c.traverse((obj) => {
      if (obj.name) {
        quats.set(obj.name, obj.quaternion.clone());
      }
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.frustumCulled = false;
        if (monoMat) {
          mesh.material = monoMat;
        }
      }
    });
    return { cloned: c, bindQuats: quats };
  }, [data, mode, monoBaseColor, monoRimColor]);

  const mixer = useMemo(() => {
    if (!cloned || !data || data.animations.length === 0) return null;
    const m = new THREE.AnimationMixer(cloned);
    const action = m.clipAction(data.animations[0]);
    action.play();
    return m;
  }, [cloned, data]);

  useEffect(() => {
    if (mixer) {
      mixer.setTime(animTime);
      return;
    }
    if (!cloned) return;

    // Apply relative delta rotations on top of each bone's exact bind-pose quaternion
    const w = animTime * 5.2;
    const swing = Math.sin(w);
    const tmpE = new THREE.Euler();
    const tmpQ = new THREE.Quaternion();

    const applyDelta = (obj: THREE.Object3D, rx: number, ry: number, rz: number) => {
      const bind = bindQuats.get(obj.name);
      if (!bind) return;
      tmpE.set(rx, ry, rz, "XYZ");
      tmpQ.setFromEuler(tmpE);
      obj.quaternion.copy(bind).multiply(tmpQ);
    };

    cloned.traverse((obj) => {
      if (pose === "walk") {
        if (obj.name === "Hips") applyDelta(obj, 0, swing * 0.06, Math.cos(w) * 0.025);
        if (obj.name === "Spine1") applyDelta(obj, 0, -swing * 0.05, 0);
        if (obj.name === "Head") applyDelta(obj, 0, Math.sin(animTime * 1.4) * 0.1, 0);
        if (obj.name === "LeftUpLeg") applyDelta(obj, swing * 0.36, 0, 0);
        if (obj.name === "RightUpLeg") applyDelta(obj, -swing * 0.36, 0, 0);
        if (obj.name === "LeftLeg") applyDelta(obj, -Math.max(0, -swing) * 0.48, 0, 0);
        if (obj.name === "RightLeg") applyDelta(obj, -Math.max(0, swing) * 0.48, 0, 0);
        if (obj.name === "LeftArm") applyDelta(obj, 0.34, 0, -swing * 0.28);
        if (obj.name === "RightArm") applyDelta(obj, 0.34, 0, -swing * 0.28);
        if (obj.name === "LeftForeArm") applyDelta(obj, 0, 0, 0.18 + Math.max(0, -swing) * 0.18);
        if (obj.name === "RightForeArm") applyDelta(obj, 0, 0, -0.18 - Math.max(0, swing) * 0.18);
      } else if (pose === "gesture") {
        if (obj.name === "Head") applyDelta(obj, 0, Math.sin(animTime * 2.1) * 0.16, 0);
        if (obj.name === "LeftArm") applyDelta(obj, 0.25, 0, 0.2 + Math.sin(animTime * 3.5) * 0.18);
        if (obj.name === "RightArm") applyDelta(obj, 0.25, 0, -0.2 - Math.cos(animTime * 3.2) * 0.2);
        if (obj.name === "LeftForeArm") applyDelta(obj, 0, 0, 0.55);
        if (obj.name === "RightForeArm") applyDelta(obj, 0, 0, -0.55);
      } else {
        // Subtle idle breathing & relaxed arms at sides
        if (obj.name === "Spine1") applyDelta(obj, Math.sin(animTime * 2.0) * 0.02, 0, 0);
        if (obj.name === "Head") applyDelta(obj, 0, Math.sin(animTime * 1.1) * 0.08, 0);
        if (obj.name === "LeftArm") applyDelta(obj, 0.36, 0, Math.sin(animTime * 1.6) * 0.03);
        if (obj.name === "RightArm") applyDelta(obj, 0.36, 0, -Math.sin(animTime * 1.6) * 0.03);
      }
    });
  }, [cloned, bindQuats, mixer, animTime, pose]);

  if (!cloned) return null;

  return (
    <group position={position} rotation={rotation} scale={[scale, scale, scale]}>
      <primitive object={cloned} />
    </group>
  );
};
