import * as THREE from 'three';

export interface ProceduralTextureSet {
  dialMap: THREE.CanvasTexture;
  brushedRoughnessMap: THREE.CanvasTexture;
  contactShadowMap: THREE.CanvasTexture;
  floorReticleMap: THREE.CanvasTexture;
  dispose: () => void;
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextureSet {
  const anisotropy = Math.max(1, maxAnisotropy);

  // 1. Azimuth Calibration Dial Map (SRGBColorSpace)
  const dialCanvas = document.createElement('canvas');
  dialCanvas.width = 1024;
  dialCanvas.height = 1024;
  const dCtx = dialCanvas.getContext('2d')!;

  dCtx.fillStyle = '#131A14';
  dCtx.fillRect(0, 0, 1024, 1024);

  const cx = 512;
  const cy = 512;
  dCtx.strokeStyle = 'rgba(136, 168, 130, 0.35)';
  dCtx.lineWidth = 3;
  dCtx.beginPath();
  dCtx.arc(cx, cy, 468, 0, Math.PI * 2);
  dCtx.stroke();

  dCtx.strokeStyle = 'rgba(232, 239, 233, 0.2)';
  dCtx.lineWidth = 2;
  dCtx.beginPath();
  dCtx.arc(cx, cy, 385, 0, Math.PI * 2);
  dCtx.stroke();

  for (let deg = 0; deg < 360; deg += 5) {
    const rad = (deg * Math.PI) / 180;
    const isMajor = deg % 30 === 0;
    const isMid = deg % 15 === 0;
    const rOuter = 464;
    const rInner = isMajor ? 418 : isMid ? 434 : 448;

    dCtx.strokeStyle = isMajor
      ? 'rgba(214, 183, 123, 0.92)'
      : 'rgba(136, 168, 130, 0.55)';
    dCtx.lineWidth = isMajor ? 4 : 2;
    dCtx.beginPath();
    dCtx.moveTo(cx + Math.cos(rad) * rInner, cy + Math.sin(rad) * rInner);
    dCtx.lineTo(cx + Math.cos(rad) * rOuter, cy + Math.sin(rad) * rOuter);
    dCtx.stroke();

    if (isMajor) {
      dCtx.save();
      dCtx.translate(cx + Math.cos(rad) * 396, cy + Math.sin(rad) * 396);
      dCtx.rotate(rad + Math.PI / 2);
      dCtx.fillStyle = '#E8EFE9';
      dCtx.font = '600 20px Inter, sans-serif';
      dCtx.textAlign = 'center';
      dCtx.textBaseline = 'middle';
      dCtx.fillText(String(deg).padStart(3, '0'), 0, 0);
      dCtx.restore();
    }
  }

  const dialMap = new THREE.CanvasTexture(dialCanvas);
  dialMap.colorSpace = THREE.SRGBColorSpace;
  dialMap.anisotropy = anisotropy;

  // 2. Anisotropic Brushed Metal Roughness Map (linear NoColorSpace)
  const brushCanvas = document.createElement('canvas');
  brushCanvas.width = 512;
  brushCanvas.height = 512;
  const bCtx = brushCanvas.getContext('2d')!;
  bCtx.fillStyle = '#888888';
  bCtx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 2) {
    const shade = 110 + Math.floor(((Math.sin(y * 0.73) + 1) * 0.5) * 65);
    bCtx.fillStyle = `rgb(${shade},${shade},${shade})`;
    bCtx.fillRect(0, y, 512, 1);
  }
  const brushedRoughnessMap = new THREE.CanvasTexture(brushCanvas);
  brushedRoughnessMap.wrapS = THREE.RepeatWrapping;
  brushedRoughnessMap.wrapT = THREE.RepeatWrapping;
  brushedRoughnessMap.repeat.set(3, 3);
  brushedRoughnessMap.anisotropy = anisotropy;

  // 3. Soft Radial Contact Shadow Map
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 512;
  shadowCanvas.height = 512;
  const sCtx = shadowCanvas.getContext('2d')!;
  const grad = sCtx.createRadialGradient(256, 256, 28, 256, 256, 250);
  grad.addColorStop(0, 'rgba(11, 15, 12, 0.72)');
  grad.addColorStop(0.5, 'rgba(11, 15, 12, 0.28)');
  grad.addColorStop(1, 'rgba(11, 15, 12, 0.0)');
  sCtx.fillStyle = grad;
  sCtx.fillRect(0, 0, 512, 512);
  const contactShadowMap = new THREE.CanvasTexture(shadowCanvas);
  contactShadowMap.colorSpace = THREE.SRGBColorSpace;

  // 4. Floor Studio Reticle Map (SRGBColorSpace)
  const reticleCanvas = document.createElement('canvas');
  reticleCanvas.width = 1024;
  reticleCanvas.height = 1024;
  const rCtx = reticleCanvas.getContext('2d')!;
  rCtx.clearRect(0, 0, 1024, 1024);
  rCtx.strokeStyle = 'rgba(77, 109, 71, 0.22)';
  rCtx.lineWidth = 2;
  for (const radius of [180, 300, 420, 496]) {
    rCtx.beginPath();
    rCtx.arc(512, 512, radius, 0, Math.PI * 2);
    rCtx.stroke();
  }
  rCtx.beginPath();
  rCtx.moveTo(16, 512);
  rCtx.lineTo(1008, 512);
  rCtx.moveTo(512, 16);
  rCtx.lineTo(512, 1008);
  rCtx.stroke();

  const floorReticleMap = new THREE.CanvasTexture(reticleCanvas);
  floorReticleMap.colorSpace = THREE.SRGBColorSpace;
  floorReticleMap.anisotropy = anisotropy;

  return {
    dialMap,
    brushedRoughnessMap,
    contactShadowMap,
    floorReticleMap,
    dispose: () => {
      dialMap.dispose();
      brushedRoughnessMap.dispose();
      contactShadowMap.dispose();
      floorReticleMap.dispose();
    },
  };
}
