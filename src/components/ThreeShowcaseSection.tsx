import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import { ChevronDown, ChevronUp, Pause, Play, RotateCcw } from 'lucide-react';
import { FadeIn } from './FadeIn';
import { createProceduralTextures } from '../three/textures';
import {
  createArtifactMaterials,
  type ArtifactFinishId,
} from '../three/materials';
import { buildArtifactModel } from '../three/buildArtifactModel';

type CameraPresetId = 'hero' | 'top' | 'core';

const CAMERA_PRESETS: Record<
  CameraPresetId,
  { label: string; pos: [number, number, number]; target: [number, number, number] }
> = {
  hero: { label: 'Hero 3/4', pos: [4.3, 3.1, 4.9], target: [0, 1.75, 0] },
  top: { label: 'Azimuth Dial', pos: [0.01, 5.8, 2.2], target: [0, 0.85, 0] },
  core: { label: 'Core Macro', pos: [2.1, 2.3, 2.3], target: [0, 2.02, 0] },
};

const FINISH_SWATCHES: Array<{
  id: ArtifactFinishId;
  label: string;
  swatch: string;
}> = [
  { id: 'botanical', label: 'Botanical Titanium', swatch: '#88A882' },
  { id: 'obsidian', label: 'Obsidian Brass', swatch: '#D6B77B' },
  { id: 'quartz', label: 'Alabaster Moss', swatch: '#FAFBF9' },
];

// Pre-allocated math helpers at module scope (Zero GC in render loop)
const _presetGoalPos = new THREE.Vector3();
const _presetGoalTarget = new THREE.Vector3();
const _explodeTarget = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
  const probeCanvas = document.createElement('canvas');
  const gl = probeCanvas.getContext('webgl2');
  if (!gl) return true;
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
  const gpu = String(gl.getParameter(param));
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
}

export function ThreeShowcaseSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasMountRef = useRef<HTMLDivElement>(null);

  const [explodeAmount, setExplodeAmount] = useState(0);
  const [finishId, setFinishId] = useState<ArtifactFinishId>('botanical');
  const [activePreset, setActivePreset] = useState<CameraPresetId>('hero');
  const [isPaused, setIsPaused] = useState(false);
  const [dockCollapsed, setDockCollapsed] = useState(false);

  // Refs synced into Three.js loop without recreating renderer
  const explodeRef = useRef(0);
  const currentExplodeRef = useRef(0);
  const pausedRef = useRef(false);
  const inViewRef = useRef(true);
  const activeTransitionRef = useRef<CameraPresetId | null>(null);
  const applyFinishRef = useRef<((f: ArtifactFinishId) => void) | null>(null);

  useEffect(() => {
    explodeRef.current = explodeAmount;
  }, [explodeAmount]);

  useEffect(() => {
    pausedRef.current = isPaused;
  }, [isPaused]);

  useEffect(() => {
    applyFinishRef.current?.(finishId);
  }, [finishId]);

  useEffect(() => {
    const mountEl = canvasMountRef.current;
    const sectionEl = sectionRef.current;
    if (!mountEl || !sectionEl) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const width = mountEl.clientWidth || 960;
    const height = mountEl.clientHeight || 580;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(width, height);
    mountEl.innerHTML = '';
    mountEl.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const bgColor = new THREE.Color('#0B0F0C');
    scene.background = bgColor;
    scene.fog = new THREE.FogExp2('#0B0F0C', 0.042);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 80);
    camera.position.set(...CAMERA_PRESETS.hero.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...CAMERA_PRESETS.hero.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.055;
    controls.enablePan = false;
    controls.minDistance = 2.4;
    controls.maxDistance = 9.5;
    controls.minPolarAngle = 0.25;
    controls.maxPolarAngle = Math.PI / 2 - 0.05;
    controls.update();

    const onControlsStart = () => {
      activeTransitionRef.current = null;
    };
    controls.addEventListener('start', onControlsStart);

    // 3-Point Warm/Cool Studio Rig + Softbox (skip RectAreaLight on software WebGL)
    const hemiLight = new THREE.HemisphereLight('#DCEBE0', '#1E2A20', 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#FFF3DC', 2.4);
    keyLight.position.set(4.8, 7.2, 4.4);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -4;
    keyLight.shadow.camera.right = 4;
    keyLight.shadow.camera.top = 4;
    keyLight.shadow.camera.bottom = -4;
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 20;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#88A882', 1.3);
    rimLight.position.set(-4.5, 3.8, -5.0);
    scene.add(rimLight);

    let softboxLight: THREE.RectAreaLight | null = null;
    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      softboxLight = new THREE.RectAreaLight('#F4F8F4', 2.6, 4.2, 2.2);
      softboxLight.position.set(-3.2, 4.4, 3.6);
      softboxLight.lookAt(0, 1.8, 0);
      scene.add(softboxLight);
    }

    const textures = createProceduralTextures(renderer.capabilities.getMaxAnisotropy());
    const materials = createArtifactMaterials(textures, isSoftwareGl);
    applyFinishRef.current = materials.applyFinish;

    const model = buildArtifactModel(materials);
    scene.add(model.rootGroup);

    // Ground plane + radial contact shadow + studio reticle
    const groundGeo = new THREE.CircleGeometry(18, 64);
    groundGeo.rotateX(-Math.PI / 2);
    const groundMat = new THREE.MeshStandardMaterial({
      color: '#0D130E',
      roughness: 0.92,
      metalness: 0.04,
    });
    const groundMesh = new THREE.Mesh(groundGeo, groundMat);
    groundMesh.position.y = 0;
    groundMesh.receiveShadow = true;
    scene.add(groundMesh);

    const contactGeo = new THREE.PlaneGeometry(5.2, 5.2);
    contactGeo.rotateX(-Math.PI / 2);
    const contactMat = new THREE.MeshBasicMaterial({
      map: textures.contactShadowMap,
      transparent: true,
      depthWrite: false,
      opacity: 0.72,
    });
    const contactMesh = new THREE.Mesh(contactGeo, contactMat);
    contactMesh.position.y = 0.015;
    scene.add(contactMesh);

    const reticleGeo = new THREE.PlaneGeometry(7.2, 7.2);
    reticleGeo.rotateX(-Math.PI / 2);
    const reticleMat = new THREE.MeshBasicMaterial({
      map: textures.floorReticleMap,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const reticleMesh = new THREE.Mesh(reticleGeo, reticleMat);
    reticleMesh.position.y = 0.025;
    scene.add(reticleMesh);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    const scheduleNextFrame = () => {
      if (disposed || !inViewRef.current) return;
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.1);

      if (!pausedRef.current) {
        model.outerGimbal.rotation.y += delta * 0.42;
        model.outerGimbal.rotation.x = Math.sin(clock.elapsedTime * 0.5) * 0.22;

        model.innerGimbal.rotation.z -= delta * 0.68;
        model.innerGimbal.rotation.x += delta * 0.28;

        model.coreGroup.rotation.y -= delta * 0.55;
        model.coreGroup.rotation.z += delta * 0.22;

        model.orbitalNodes.rotation.y += delta * 0.18;
      }

      // Exponentially damped exploded view separation
      currentExplodeRef.current = THREE.MathUtils.damp(
        currentExplodeRef.current,
        explodeRef.current,
        6.5,
        delta
      );
      const e = currentExplodeRef.current;
      for (const item of model.explodables) {
        _explodeTarget
          .copy(item.explodeOffset)
          .multiplyScalar(e)
          .add(item.basePosition);
        item.object.position.copy(_explodeTarget);
      }

      // Smoothly damped camera preset transition
      if (activeTransitionRef.current) {
        const preset = CAMERA_PRESETS[activeTransitionRef.current];
        _presetGoalPos.set(...preset.pos);
        _presetGoalTarget.set(...preset.target);
        const factor = 1 - Math.exp(-5.5 * delta);
        camera.position.lerp(_presetGoalPos, factor);
        controls.target.lerp(_presetGoalTarget, factor);
        if (
          camera.position.distanceTo(_presetGoalPos) < 0.025 &&
          controls.target.distanceTo(_presetGoalTarget) < 0.025
        ) {
          camera.position.copy(_presetGoalPos);
          controls.target.copy(_presetGoalTarget);
          activeTransitionRef.current = null;
        }
      }

      controls.update();
      renderer.render(scene, camera);
      scheduleNextFrame();
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries[0]?.isIntersecting ?? true;
        inViewRef.current = visible;
        if (visible && !disposed) {
          clock.getDelta();
          cancelAnimationFrame(frameId);
          clearTimeout(frameId);
          tick();
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(sectionEl);

    const handleResize = () => {
      if (!mountEl) return;
      const w = mountEl.clientWidth;
      const h = mountEl.clientHeight;
      if (w === 0 || h === 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(mountEl);

    const onKeyDown = (ev: KeyboardEvent) => {
      const target = ev.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (ev.key.toLowerCase() === 'h') {
        setDockCollapsed((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      observer.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener('keydown', onKeyDown);
      controls.removeEventListener('start', onControlsStart);
      controls.dispose();
      model.dispose();
      materials.dispose();
      textures.dispose();
      groundGeo.dispose();
      groundMat.dispose();
      contactGeo.dispose();
      contactMat.dispose();
      reticleGeo.dispose();
      reticleMat.dispose();
      envTexture.dispose();
      renderer.dispose();
    };
  }, []);

  const handlePresetClick = (preset: CameraPresetId) => {
    setActivePreset(preset);
    activeTransitionRef.current = preset;
  };

  const handleReset = () => {
    setExplodeAmount(0);
    setFinishId('botanical');
    setIsPaused(false);
    setActivePreset('hero');
    activeTransitionRef.current = 'hero';
  };

  return (
    <div className="w-full bg-[#0B0F0C]">
      <section
        id="studio-3d"
        ref={sectionRef}
        className="scroll-mt-16 relative z-10 w-full bg-[#FAFBF9] text-[#1C2E1E] rounded-t-[40px] sm:rounded-t-[50px] md:rounded-t-[60px] px-5 sm:px-8 md:px-10 pt-20 sm:pt-24 md:pt-28 pb-20 sm:pb-24"
      >
        <div className="max-w-6xl mx-auto">
          <FadeIn delay={0} y={30}>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 sm:mb-12">
              <div>
                <p className="text-xs sm:text-sm uppercase tracking-widest text-[#4D6D47] mb-3">
                  Interactive 3D Lab · Procedural WebGL
                </p>
                <h2
                  className="font-display moss-heading font-black uppercase leading-none tracking-tight"
                  style={{ fontSize: 'clamp(2.5rem, 7.5vw, 96px)' }}
                >
                  Spatial Core
                </h2>
              </div>
              <p className="text-sm sm:text-base font-normal text-[#5A635A] max-w-md leading-relaxed">
                Drag to orbit the multi-axis Neural Astrolabe, switch PBR metallic finishes, or scrub the exploded assembly slider below.
              </p>
            </div>
          </FadeIn>

          {/* Dedicated WebGL Stage with Zero Side Clutter & Collapsible Bottom Dock */}
          <div className="relative w-full h-[500px] sm:h-[580px] lg:h-[640px] rounded-[32px] sm:rounded-[40px] overflow-hidden border border-[#EAECE9] bg-[#0B0F0C] shadow-2xl shadow-emerald-950/10">
            {/* Isolated Empty WebGL Mount Container */}
            <div ref={canvasMountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

            {/* Minimal Top-Left Spec Badge (No backdrop-blur over WebGL, no pulse dots) */}
            <div className="pointer-events-none absolute top-4 left-4 sm:top-6 sm:left-6 z-10 flex items-center gap-3 rounded-xl px-3.5 py-2 bg-[#131A14]/92 border border-[#88A882]/30 text-[#E8EFE9]">
              <span className="text-[11px] font-semibold uppercase tracking-widest text-[#88A882]">
                3D Astrolabe
              </span>
              <span className="text-[11px] text-[#E8EFE9]/60 hidden sm:inline">
                Drag to orbit · Scroll to zoom
              </span>
            </div>

            {/* Unified Collapsible Bottom Control Dock */}
            <div className="pointer-events-none absolute bottom-4 inset-x-0 z-20 flex flex-col items-center px-3 sm:px-5">
              <button
                type="button"
                onClick={() => setDockCollapsed((prev) => !prev)}
                className="pointer-events-auto mb-1.5 inline-flex items-center gap-1.5 rounded-t-xl rounded-b-md px-3.5 py-1 bg-[#131A14]/95 border border-[#88A882]/35 text-[11px] font-medium uppercase tracking-wider text-[#E8EFE9] hover:text-[#88A882] transition-colors cursor-pointer"
              >
                {dockCollapsed ? (
                  <>
                    <ChevronUp className="w-3.5 h-3.5" />
                    <span>Show Controls (H)</span>
                  </>
                ) : (
                  <>
                    <ChevronDown className="w-3.5 h-3.5" />
                    <span>Hide Controls (H)</span>
                  </>
                )}
              </button>

              {!dockCollapsed && (
                <div className="pointer-events-auto w-full max-w-[880px] rounded-2xl bg-[#131A14]/94 border border-[#88A882]/35 px-4 py-3 sm:px-5 sm:py-3.5 shadow-xl flex flex-wrap items-center justify-between gap-3 sm:gap-4 text-[#E8EFE9]">
                  {/* Exploded View Slider */}
                  <label className="flex items-center gap-2.5 min-w-[170px] flex-1 max-w-[240px]">
                    <span className="text-[11px] uppercase tracking-wider text-[#88A882] whitespace-nowrap">
                      Explode
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.01}
                      value={explodeAmount}
                      onChange={(e) => setExplodeAmount(Number(e.target.value))}
                      className="w-full accent-[#88A882] cursor-pointer"
                    />
                    <span className="text-[11px] tabular-nums text-[#E8EFE9]/75 w-8 text-right">
                      {Math.round(explodeAmount * 100)}%
                    </span>
                  </label>

                  {/* PBR Finish Swatches */}
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] uppercase tracking-wider text-[#88A882] hidden sm:inline">
                      Finish
                    </span>
                    <div className="flex items-center gap-1.5">
                      {FINISH_SWATCHES.map((swatch) => {
                        const selected = finishId === swatch.id;
                        return (
                          <button
                            key={swatch.id}
                            type="button"
                            title={swatch.label}
                            aria-label={swatch.label}
                            onClick={() => setFinishId(swatch.id)}
                            className={`w-6 h-6 rounded-full border-2 transition-transform cursor-pointer ${
                              selected
                                ? 'border-white scale-110'
                                : 'border-white/25 hover:scale-105'
                            }`}
                            style={{ backgroundColor: swatch.swatch }}
                          />
                        );
                      })}
                    </div>
                  </div>

                  {/* Camera Presets */}
                  <div className="flex items-center gap-1 bg-[#0B0F0C] p-1 rounded-xl border border-[#88A882]/20">
                    {(Object.keys(CAMERA_PRESETS) as CameraPresetId[]).map((presetKey) => {
                      const active = activePreset === presetKey;
                      return (
                        <button
                          key={presetKey}
                          type="button"
                          onClick={() => handlePresetClick(presetKey)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap ${
                            active
                              ? 'bg-[#4D6D47] text-white font-medium'
                              : 'text-[#E8EFE9]/75 hover:text-white'
                          }`}
                        >
                          {CAMERA_PRESETS[presetKey].label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Motion & Reset Actions */}
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setIsPaused((prev) => !prev)}
                      aria-label={isPaused ? 'Resume rotation' : 'Pause rotation'}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#0B0F0C] border border-[#88A882]/25 text-[11px] uppercase tracking-wider text-[#E8EFE9] hover:border-[#88A882]/60 cursor-pointer"
                    >
                      {isPaused ? (
                        <>
                          <Play className="w-3.5 h-3.5 text-[#88A882]" />
                          <span>Spin</span>
                        </>
                      ) : (
                        <>
                          <Pause className="w-3.5 h-3.5 text-[#88A882]" />
                          <span>Pause</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={handleReset}
                      aria-label="Reset 3D scene"
                      className="p-1.5 rounded-lg bg-[#0B0F0C] border border-[#88A882]/25 text-[#E8EFE9] hover:border-[#88A882]/60 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
