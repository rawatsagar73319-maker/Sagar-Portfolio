import * as THREE from 'three';
import type { ArtifactMaterials } from './materials';

export interface ExplodableAssembly {
  object: THREE.Object3D;
  basePosition: THREE.Vector3;
  explodeOffset: THREE.Vector3;
}

export interface BuiltArtifactScene {
  rootGroup: THREE.Group;
  outerGimbal: THREE.Group;
  innerGimbal: THREE.Group;
  coreGroup: THREE.Group;
  orbitalNodes: THREE.InstancedMesh;
  explodables: ExplodableAssembly[];
  dispose: () => void;
}

function createOctagonShape(radius: number): THREE.Shape {
  const shape = new THREE.Shape();
  const sides = 8;
  for (let i = 0; i < sides; i++) {
    const angle = (i / sides) * Math.PI * 2 + Math.PI / 8;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

export function buildArtifactModel(
  materials: ArtifactMaterials
): BuiltArtifactScene {
  const geometriesToDispose: THREE.BufferGeometry[] = [];
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometriesToDispose.push(g);
    return g;
  };

  const rootGroup = new THREE.Group();
  const explodables: ExplodableAssembly[] = [];

  const registerExplodable = (
    object: THREE.Object3D,
    explodeOffset: THREE.Vector3
  ) => {
    explodables.push({
      object,
      basePosition: object.position.clone(),
      explodeOffset,
    });
  };

  // 1. Primary Silhouette Base: Beveled Octagonal Plinth (bottom-center flush at y = 0)
  const plinthShape = createOctagonShape(1.92);
  const plinthGeo = trackGeo(
    new THREE.ExtrudeGeometry(plinthShape, {
      depth: 0.24,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.06,
      bevelSegments: 3,
    })
  );
  plinthGeo.rotateX(-Math.PI / 2);
  plinthGeo.computeBoundingBox();
  const minPlinthY = plinthGeo.boundingBox?.min.y ?? 0;
  plinthGeo.translate(0, -minPlinthY, 0);
  plinthGeo.computeVertexNormals();

  const plinthMesh = new THREE.Mesh(plinthGeo, materials.plinth);
  plinthMesh.castShadow = true;
  plinthMesh.receiveShadow = true;
  rootGroup.add(plinthMesh);
  registerExplodable(plinthMesh, new THREE.Vector3(0, -0.25, 0));

  // 2. Lathe-Turned Obsidian Pedestal Collar sitting directly on plinth top
  const lathePoints = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(1.42, 0.0),
    new THREE.Vector2(1.32, 0.14),
    new THREE.Vector2(1.06, 0.26),
    new THREE.Vector2(0.95, 0.42),
    new THREE.Vector2(1.12, 0.48),
    new THREE.Vector2(0.0, 0.48),
  ];
  const collarGeo = trackGeo(new THREE.LatheGeometry(lathePoints, 48));
  collarGeo.computeTangents();
  const collarMesh = new THREE.Mesh(collarGeo, materials.chassis);
  collarMesh.position.set(0, 0.34, 0);
  collarMesh.castShadow = true;
  collarMesh.receiveShadow = true;
  rootGroup.add(collarMesh);
  registerExplodable(collarMesh, new THREE.Vector3(0, -0.08, 0));

  // 3. Azimuth Calibration Dial Plate
  const dialGeo = trackGeo(new THREE.CylinderGeometry(1.56, 1.56, 0.03, 64));
  const dialMesh = new THREE.Mesh(dialGeo, materials.dialPlate);
  dialMesh.position.set(0, 0.365, 0);
  dialMesh.receiveShadow = true;
  rootGroup.add(dialMesh);
  registerExplodable(dialMesh, new THREE.Vector3(0, 0.15, 0));

  // 4. Four Swept Telemetry Conduit Arcs connecting plinth collar to outer cradle
  const conduitGroup = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(cos * 1.48, 0.36, sin * 1.48),
      new THREE.Vector3(cos * 1.72, 1.05, sin * 1.72),
      new THREE.Vector3(cos * 1.44, 1.98, sin * 1.44),
    ]);
    const tubeGeo = trackGeo(new THREE.TubeGeometry(curve, 28, 0.036, 10, false));
    const tubeMesh = new THREE.Mesh(tubeGeo, materials.conduit);
    tubeMesh.castShadow = true;
    conduitGroup.add(tubeMesh);

    const capGeo = trackGeo(new THREE.CylinderGeometry(0.068, 0.085, 0.09, 16));
    const capMesh = new THREE.Mesh(capGeo, materials.gimbalAccent);
    capMesh.position.set(cos * 1.48, 0.39, sin * 1.48);
    capMesh.castShadow = true;
    conduitGroup.add(capMesh);
  }
  rootGroup.add(conduitGroup);
  registerExplodable(conduitGroup, new THREE.Vector3(0, 0.35, 0));

  // 5. Outer Meridian Gimbal Assembly (Primary Ring + Trunnion Hubs)
  const outerGimbal = new THREE.Group();
  outerGimbal.position.set(0, 2.02, 0);

  const outerRingGeo = trackGeo(new THREE.TorusGeometry(1.36, 0.068, 24, 96));
  const outerRingMesh = new THREE.Mesh(outerRingGeo, materials.gimbalPrimary);
  outerRingMesh.castShadow = true;
  outerGimbal.add(outerRingMesh);

  const hubGeo = trackGeo(new THREE.CylinderGeometry(0.09, 0.09, 0.24, 20));
  const hubLeft = new THREE.Mesh(hubGeo, materials.gimbalAccent);
  hubLeft.rotation.z = Math.PI / 2;
  hubLeft.position.set(-1.36, 0, 0);
  const hubRight = new THREE.Mesh(hubGeo, materials.gimbalAccent);
  hubRight.rotation.z = Math.PI / 2;
  hubRight.position.set(1.36, 0, 0);
  outerGimbal.add(hubLeft, hubRight);

  rootGroup.add(outerGimbal);
  registerExplodable(outerGimbal, new THREE.Vector3(0, 0.72, 0.45));

  // 6. Inner Precision Gimbal Assembly
  const innerGimbal = new THREE.Group();
  innerGimbal.position.set(0, 2.02, 0);

  const innerRingGeo = trackGeo(new THREE.TorusGeometry(1.04, 0.05, 20, 84));
  const innerRingMesh = new THREE.Mesh(innerRingGeo, materials.gimbalAccent);
  innerRingMesh.rotation.y = Math.PI / 2;
  innerRingMesh.castShadow = true;
  innerGimbal.add(innerRingMesh);

  const innerCollarGeo = trackGeo(new THREE.TorusGeometry(0.84, 0.024, 16, 72));
  const innerCollarMesh = new THREE.Mesh(innerCollarGeo, materials.chassis);
  innerCollarMesh.rotation.x = Math.PI / 2;
  innerGimbal.add(innerCollarMesh);

  rootGroup.add(innerGimbal);
  registerExplodable(innerGimbal, new THREE.Vector3(0, 1.05, -0.35));

  // 7 & 8. Multi-Layer Optical Glass Dome + Inner Neural Octahedron Core
  const coreGroup = new THREE.Group();
  coreGroup.position.set(0, 2.02, 0);

  const innerCoreGeo = trackGeo(new THREE.OctahedronGeometry(0.34, 0));
  const innerCoreMesh = new THREE.Mesh(innerCoreGeo, materials.neuralCore);
  innerCoreMesh.renderOrder = 1;
  coreGroup.add(innerCoreMesh);

  const innerWireGeo = trackGeo(new THREE.EdgesGeometry(innerCoreGeo, 1));
  const innerWireMat = new THREE.LineBasicMaterial({
    color: 0xe8efe9,
    transparent: true,
    opacity: 0.55,
  });
  const innerWireMesh = new THREE.LineSegments(innerWireGeo, innerWireMat);
  coreGroup.add(innerWireMesh);

  const glassGeo = trackGeo(new THREE.IcosahedronGeometry(0.62, 1));
  const glassMesh = new THREE.Mesh(glassGeo, materials.opticalShell);
  glassMesh.renderOrder = 2;
  coreGroup.add(glassMesh);

  rootGroup.add(coreGroup);
  registerExplodable(coreGroup, new THREE.Vector3(0, 1.48, 0));

  // 9. InstancedMesh Orbital Data Nodes (36 floating micro-prisms)
  const nodeCount = 36;
  const nodeGeo = trackGeo(new THREE.OctahedronGeometry(0.048, 0));
  const orbitalNodes = new THREE.InstancedMesh(
    nodeGeo,
    materials.nodeParticle,
    nodeCount
  );
  const dummy = new THREE.Object3D();
  const colorA = new THREE.Color('#88A882');
  const colorB = new THREE.Color('#D6B77B');
  const colorC = new THREE.Color('#E8EFE9');

  for (let i = 0; i < nodeCount; i++) {
    const t = (i / nodeCount) * Math.PI * 2;
    const bandRadius = 1.62 + Math.sin(i * 1.7) * 0.22;
    const height = 1.35 + Math.cos(i * 2.1) * 0.72;
    dummy.position.set(
      Math.cos(t) * bandRadius,
      height,
      Math.sin(t) * bandRadius
    );
    dummy.rotation.set(i * 0.4, i * 0.7, 0);
    // ±15% scale variation
    const scale = 0.85 + ((i * 37) % 30) / 100;
    dummy.scale.setScalar(scale);
    dummy.updateMatrix();
    orbitalNodes.setMatrixAt(i, dummy.matrix);

    const tint = i % 3 === 0 ? colorA : i % 3 === 1 ? colorB : colorC;
    orbitalNodes.setColorAt(i, tint);
  }
  orbitalNodes.instanceMatrix.needsUpdate = true;
  if (orbitalNodes.instanceColor) orbitalNodes.instanceColor.needsUpdate = true;
  orbitalNodes.computeBoundingSphere();
  rootGroup.add(orbitalNodes);
  registerExplodable(orbitalNodes, new THREE.Vector3(0, 0.9, 0));

  return {
    rootGroup,
    outerGimbal,
    innerGimbal,
    coreGroup,
    orbitalNodes,
    explodables,
    dispose: () => {
      innerWireMat.dispose();
      for (const g of geometriesToDispose) {
        g.dispose();
      }
    },
  };
}
