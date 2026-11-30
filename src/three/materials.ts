import * as THREE from 'three';
import type { ProceduralTextureSet } from './textures';

export type ArtifactFinishId = 'botanical' | 'obsidian' | 'quartz';

export interface ArtifactMaterials {
  plinth: THREE.MeshStandardMaterial;
  chassis: THREE.MeshPhysicalMaterial;
  gimbalPrimary: THREE.MeshPhysicalMaterial;
  gimbalAccent: THREE.MeshPhysicalMaterial;
  dialPlate: THREE.MeshStandardMaterial;
  opticalShell: THREE.MeshPhysicalMaterial;
  neuralCore: THREE.MeshStandardMaterial;
  conduit: THREE.MeshPhysicalMaterial;
  nodeParticle: THREE.MeshStandardMaterial;
  applyFinish: (finish: ArtifactFinishId) => void;
  dispose: () => void;
}

const FINISH_PALETTES: Record<
  ArtifactFinishId,
  {
    plinthColor: number;
    chassisColor: number;
    gimbalPrimaryColor: number;
    gimbalAccentColor: number;
    coreEmissive: number;
    conduitColor: number;
  }
> = {
  botanical: {
    plinthColor: 0xdce4dc,
    chassisColor: 0x162018,
    gimbalPrimaryColor: 0x88a882,
    gimbalAccentColor: 0xd6b77b,
    coreEmissive: 0x568850,
    conduitColor: 0x4d6d47,
  },
  obsidian: {
    plinthColor: 0x1f2521,
    chassisColor: 0x0e120f,
    gimbalPrimaryColor: 0xc2cbc4,
    gimbalAccentColor: 0xdcb977,
    coreEmissive: 0xdcb977,
    conduitColor: 0x6f7c72,
  },
  quartz: {
    plinthColor: 0xf0f2ee,
    chassisColor: 0x1c2e1e,
    gimbalPrimaryColor: 0xe6e8e2,
    gimbalAccentColor: 0x4d6d47,
    coreEmissive: 0x4d6d47,
    conduitColor: 0x88a882,
  },
};

export function createArtifactMaterials(
  textures: ProceduralTextureSet,
  isSoftwareGl: boolean
): ArtifactMaterials {
  const initial = FINISH_PALETTES.botanical;

  const plinth = new THREE.MeshStandardMaterial({
    color: initial.plinthColor,
    roughness: 0.84,
    metalness: 0.04,
  });

  const chassis = new THREE.MeshPhysicalMaterial({
    color: initial.chassisColor,
    roughness: 0.46,
    metalness: 0.72,
    clearcoat: 0.35,
    clearcoatRoughness: 0.4,
  });

  const gimbalPrimary = new THREE.MeshPhysicalMaterial({
    color: initial.gimbalPrimaryColor,
    roughness: 0.18,
    metalness: 0.92,
    roughnessMap: textures.brushedRoughnessMap,
    anisotropy: 0.82,
    anisotropyRotation: Math.PI / 4,
    clearcoat: 0.2,
  });

  const gimbalAccent = new THREE.MeshPhysicalMaterial({
    color: initial.gimbalAccentColor,
    roughness: 0.22,
    metalness: 0.95,
    anisotropy: 0.75,
  });

  const dialPlate = new THREE.MeshStandardMaterial({
    map: textures.dialMap,
    roughness: 0.52,
    metalness: 0.4,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const opticalShell = new THREE.MeshPhysicalMaterial({
    color: 0xeef6ef,
    metalness: 0.0,
    roughness: 0.08,
    transmission: isSoftwareGl ? 0 : 0.92,
    transparent: true,
    opacity: isSoftwareGl ? 0.42 : 1.0,
    ior: 1.68,
    thickness: 1.4,
    attenuationDistance: 1.8,
    attenuationColor: new THREE.Color('#6D9368'),
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    depthWrite: false,
  });

  const neuralCore = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: initial.coreEmissive,
    emissiveIntensity: 1.25,
    roughness: 0.2,
    metalness: 0.85,
  });

  const conduit = new THREE.MeshPhysicalMaterial({
    color: initial.conduitColor,
    roughness: 0.32,
    metalness: 0.85,
    clearcoat: 0.4,
  });

  const nodeParticle = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.25,
    metalness: 0.82,
  });

  const applyFinish = (finish: ArtifactFinishId) => {
    const p = FINISH_PALETTES[finish];
    plinth.color.setHex(p.plinthColor);
    chassis.color.setHex(p.chassisColor);
    gimbalPrimary.color.setHex(p.gimbalPrimaryColor);
    gimbalAccent.color.setHex(p.gimbalAccentColor);
    neuralCore.emissive.setHex(p.coreEmissive);
    conduit.color.setHex(p.conduitColor);
  };

  const allMaterials = [
    plinth,
    chassis,
    gimbalPrimary,
    gimbalAccent,
    dialPlate,
    opticalShell,
    neuralCore,
    conduit,
    nodeParticle,
  ];

  return {
    plinth,
    chassis,
    gimbalPrimary,
    gimbalAccent,
    dialPlate,
    opticalShell,
    neuralCore,
    conduit,
    nodeParticle,
    applyFinish,
    dispose: () => {
      for (const m of allMaterials) {
        m.dispose();
      }
    },
  };
}
