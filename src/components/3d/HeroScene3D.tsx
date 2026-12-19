import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Eye, RotateCw, Sparkles, Layers, Pause, Play } from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';

interface HeroScene3DProps {
  isDark?: boolean;
}

const CAMERA_FOV = 40;
const BASE_CAMERA_Z = 5.75;

/**
 * Builds sculpted 3D bevelled geometries matching the exact silhouette and
 * proportions of the official LAMPAYA top logo (`lampaya_logo_without_name`):
 * 1) Left vertical Serif "L" Pillar with concave flared top serifs & angled bottom cut
 * 2) Unified winding S-curve road with flat baseline & angled bottom negative-space notch
 * 3) Sharp 4-Point Beacon Star anchored cleanly at the tapering road apex
 */
function createLampayaLogoGeometries(isSoftwareGl = false) {
  const IMG_CX = 255.5;
  const IMG_CY = 264.5;
  const WORLD_SCALE = 2.24 / 281;

  const toWorld = (px: number, py: number) =>
    new THREE.Vector2((px - IMG_CX) * WORLD_SCALE, (IMG_CY - py) * WORLD_SCALE);

  const minX = (95 - IMG_CX) * WORLD_SCALE;
  const maxX = (416 - IMG_CX) * WORLD_SCALE;
  const minY = (IMG_CY - 404) * WORLD_SCALE;
  const maxY = (IMG_CY - 124) * WORLD_SCALE;

  const applyPlanarLogoUVs = (geo: THREE.BufferGeometry) => {
    const pos = geo.attributes.position;
    const uv = geo.attributes.uv;
    if (!pos || !uv) return;
    for (let i = 0; i < pos.count; i++) {
      const u = THREE.MathUtils.clamp((pos.getX(i) - minX) / (maxX - minX), 0, 1);
      const v = THREE.MathUtils.clamp((pos.getY(i) - minY) / (maxY - minY), 0, 1);
      uv.setXY(i, u, v);
    }
    uv.needsUpdate = true;
  };

  const bevelOptions: THREE.ExtrudeGeometryOptions = {
    depth: 0.24,
    bevelEnabled: true,
    bevelThickness: 0.042,
    bevelSize: 0.026,
    bevelOffset: 0,
    bevelSegments: isSoftwareGl ? 2 : 5,
    curveSegments: isSoftwareGl ? 20 : 40,
  };

  // 1. Left Serif "L" Pillar
  const pTopRight = toWorld(217, 124);
  const pRightWaist = toWorld(191, 155);
  const pRightBase = toWorld(191, 309);
  const pLeftBase = toWorld(134, 355);
  const pLeftWaist = toWorld(134, 155);
  const pTopLeft = toWorld(109, 124);

  const pillarShape = new THREE.Shape();
  pillarShape.moveTo(pTopLeft.x, pTopLeft.y);
  pillarShape.lineTo(pTopRight.x, pTopRight.y);
  pillarShape.quadraticCurveTo(
    toWorld(195, 132).x,
    toWorld(195, 132).y,
    pRightWaist.x,
    pRightWaist.y
  );
  pillarShape.lineTo(pRightBase.x, pRightBase.y);
  pillarShape.lineTo(pLeftBase.x, pLeftBase.y);
  pillarShape.lineTo(pLeftWaist.x, pLeftWaist.y);
  pillarShape.quadraticCurveTo(
    toWorld(130, 132).x,
    toWorld(130, 132).y,
    pTopLeft.x,
    pTopLeft.y
  );
  pillarShape.closePath();

  const pillarGeo = new THREE.ExtrudeGeometry(pillarShape, bevelOptions);
  pillarGeo.translate(0, 0, -0.12);

  // 2. Unified S-Curve Winding Road with open bottom negative-space notch
  const roadShape = new THREE.Shape();
  const rBottomLeft = toWorld(95, 404);
  const rNotchLeftBase = toWorld(219, 404);
  roadShape.moveTo(rBottomLeft.x, rBottomLeft.y);
  roadShape.lineTo(rNotchLeftBase.x, rNotchLeftBase.y);

  const notchPts = [
    toWorld(219, 404),
    toWorld(240, 392),
    toWorld(262, 380),
    toWorld(285, 368),
    toWorld(295, 363.5),
    toWorld(303, 365.5),
    toWorld(304.5, 372),
    toWorld(298, 379),
    toWorld(278, 391),
    toWorld(255, 404),
  ];
  const notchCurve = new THREE.SplineCurve(notchPts).getPoints(48);
  for (let i = 1; i < notchCurve.length; i++) {
    roadShape.lineTo(notchCurve[i].x, notchCurve[i].y);
  }

  const rBottomRight = toWorld(416, 404);
  roadShape.lineTo(rBottomRight.x, rBottomRight.y);

  const rightOuterCurve = new THREE.SplineCurve([
    toWorld(416, 404),
    toWorld(376, 384),
    toWorld(335, 363),
    toWorld(296, 343),
    toWorld(255, 326),
    toWorld(244, 316),
    toWorld(262, 301),
    toWorld(288, 285),
    toWorld(310, 273),
  ]).getPoints(72);

  for (let i = 1; i < rightOuterCurve.length; i++) {
    roadShape.lineTo(rightOuterCurve[i].x, rightOuterCurve[i].y);
  }

  const rApexLeft = toWorld(304, 273);
  roadShape.lineTo(rApexLeft.x, rApexLeft.y);

  const leftOuterCurve = new THREE.SplineCurve([
    toWorld(304, 273),
    toWorld(278, 285),
    toWorld(244, 300),
    toWorld(214, 315),
    toWorld(212, 328),
    toWorld(242, 344),
    toWorld(236, 355),
    toWorld(188, 367),
    toWorld(132, 382),
    toWorld(102, 397),
    toWorld(95, 404),
  ]).getPoints(80);

  for (let i = 1; i < leftOuterCurve.length; i++) {
    roadShape.lineTo(leftOuterCurve[i].x, leftOuterCurve[i].y);
  }
  roadShape.closePath();

  const roadGeo = new THREE.ExtrudeGeometry(roadShape, {
    ...bevelOptions,
    depth: 0.22,
    bevelThickness: 0.038,
    bevelSize: 0.024,
  });
  roadGeo.translate(0, 0, -0.11);

  // 3. Sharp 4-Point Beacon Star centered at PNG (310, 225)
  const starTop = toWorld(310, 175);
  const starRight = toWorld(350, 225);
  const starBottom = toWorld(308, 275);
  const starLeft = toWorld(270, 225);
  const starCenter = toWorld(310, 225);

  const starShape = new THREE.Shape();
  starShape.moveTo(starTop.x, starTop.y);
  starShape.quadraticCurveTo(
    toWorld(321, 216).x,
    toWorld(321, 216).y,
    starRight.x,
    starRight.y
  );
  starShape.quadraticCurveTo(
    toWorld(320, 234).x,
    toWorld(320, 234).y,
    starBottom.x,
    starBottom.y
  );
  starShape.quadraticCurveTo(
    toWorld(300, 234).x,
    toWorld(300, 234).y,
    starLeft.x,
    starLeft.y
  );
  starShape.quadraticCurveTo(
    toWorld(299, 216).x,
    toWorld(299, 216).y,
    starTop.x,
    starTop.y
  );
  starShape.closePath();

  const starGeo = new THREE.ExtrudeGeometry(starShape, {
    ...bevelOptions,
    depth: 0.26,
    bevelThickness: 0.045,
    bevelSize: 0.028,
  });
  starGeo.translate(0, 0, -0.13);

  applyPlanarLogoUVs(pillarGeo);
  applyPlanarLogoUVs(roadGeo);
  applyPlanarLogoUVs(starGeo);

  return {
    pillarGeo,
    roadGeo,
    starGeo,
    starCenter: new THREE.Vector3(starCenter.x, starCenter.y, 0),
  };
}

/**
 * Generates a high-resolution gradient texture matching the exact sampled
 * gold-amber-to-champagne-star palette of `lampaya_logo_without_name_c23e8ede.png`.
 */
function createOfficialGoldGradientTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const baseGrad = ctx.createLinearGradient(24, 496, 460, 48);
    baseGrad.addColorStop(0.0, '#f0912b');
    baseGrad.addColorStop(0.22, '#f1922e');
    baseGrad.addColorStop(0.45, '#f4a83d');
    baseGrad.addColorStop(0.65, '#f6af43');
    baseGrad.addColorStop(0.84, '#fbc04e');
    baseGrad.addColorStop(1.0, '#fad96c');
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, 512, 512);

    const starX = 512 * 0.67;
    const starY = 512 * 0.36;
    const starBloom = ctx.createRadialGradient(starX, starY, 6, starX, starY, 240);
    starBloom.addColorStop(0.0, 'rgba(255, 237, 170, 0.96)');
    starBloom.addColorStop(0.25, 'rgba(253, 231, 149, 0.82)');
    starBloom.addColorStop(0.55, 'rgba(250, 217, 108, 0.48)');
    starBloom.addColorStop(0.82, 'rgba(251, 192, 78, 0.16)');
    starBloom.addColorStop(1.0, 'rgba(246, 175, 67, 0)');
    ctx.fillStyle = starBloom;
    ctx.fillRect(0, 0, 512, 512);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export const HeroScene3D: React.FC<HeroScene3DProps> = () => {
  const heroStageRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);

  const [wireframeMode, setWireframeMode] = useState<boolean>(false);
  const [rotationSpeed, setRotationSpeed] = useState<number>(1);
  const [isAutoSpin, setIsAutoSpin] = useState<boolean>(true);
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [webglFailed, setWebglFailed] = useState<boolean>(false);

  const animStateRef = useRef({
    pointerX: 0,
    pointerY: 0,
    wireframe: false,
    speed: 1,
    autoSpin: true,
    isDragging: false,
    prevX: 0,
    prevY: 0,
    dragRotX: 0,
    dragRotY: 0,
    velX: 0,
    velY: 0,
    autoRotY: 0,
    reducedMotion: false,
    isSoftwareGl: false,
  });

  useEffect(() => {
    animStateRef.current.wireframe = wireframeMode;
  }, [wireframeMode]);

  useEffect(() => {
    animStateRef.current.speed = rotationSpeed;
  }, [rotationSpeed]);

  useEffect(() => {
    animStateRef.current.autoSpin = isAutoSpin;
  }, [isAutoSpin]);

  useEffect(() => {
    const heroStageEl = heroStageRef.current;
    const mountEl = mountRef.current;
    if (!heroStageEl || !mountEl) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    animStateRef.current.reducedMotion = motionQuery.matches;
    const handleMotionChange = (e: MediaQueryListEvent) => {
      animStateRef.current.reducedMotion = e.matches;
    };
    motionQuery.addEventListener('change', handleMotionChange);

    // 1. Check WebGL availability & software renderer
    let isSoftwareGl = false;
    try {
      const probeCanvas = document.createElement('canvas');
      const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
      if (!gl) {
        setWebglFailed(true);
        motionQuery.removeEventListener('change', handleMotionChange);
        return;
      }
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    } catch {
      setWebglFailed(true);
      motionQuery.removeEventListener('change', handleMotionChange);
      return;
    }
    animStateRef.current.isSoftwareGl = isSoftwareGl;

    // 2. Scene, Camera & Container-Scoped Renderer Setup
    const scene = new THREE.Scene();
    const initRect = heroStageEl.getBoundingClientRect();
    const initW = Math.max(1, initRect.width || 960);
    const initH = Math.max(1, initRect.height || 470);
    const initAspect = initW / initH;

    const camera = new THREE.PerspectiveCamera(CAMERA_FOV, initAspect, 0.1, 100);
    const computeCameraZ = (aspect: number) =>
      aspect < 1.05 ? BASE_CAMERA_Z * (1.05 / Math.max(aspect, 0.55)) : BASE_CAMERA_Z;
    camera.position.set(0, 0, computeCameraZ(initAspect));

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      motionQuery.removeEventListener('change', handleMotionChange);
      return;
    }

    renderer.setSize(initW, initH);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.24;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      setWebglFailed(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    mountEl.appendChild(renderer.domElement);

    // 3. Studio Environment Reflection & Starlight Rig (preserved from existing 3D logo)
    let pmremGenerator: THREE.PMREMGenerator | null = null;
    let roomEnv: RoomEnvironment | null = null;
    let envTarget: THREE.WebGLRenderTarget | null = null;
    if (!isSoftwareGl) {
      pmremGenerator = new THREE.PMREMGenerator(renderer);
      roomEnv = new RoomEnvironment();
      envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
      scene.environment = envTarget.texture;
      scene.environmentIntensity = 0.85;
    }

    const hemiLight = new THREE.HemisphereLight(0xfffbeb, 0x3f2405, isSoftwareGl ? 1.45 : 1.15);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff5db, 2.35);
    keyLight.position.set(3.8, 4.6, 4.8);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.width = 1024;
      keyLight.shadow.mapSize.height = 1024;
      keyLight.shadow.bias = -0.0004;
    }
    scene.add(keyLight);

    const frontFillLight = new THREE.DirectionalLight(0xfde795, isSoftwareGl ? 1.35 : 1.05);
    frontFillLight.position.set(-3.0, 1.5, 4.0);
    scene.add(frontFillLight);

    const rimLight = new THREE.DirectionalLight(0xffedaa, 2.1);
    rimLight.position.set(-4.0, 2.4, -3.8);
    scene.add(rimLight);

    // 4. Sculpted 3D LAMPAYA Logo Assembly (Exact Official Palette & Geometry)
    const masterGroup = new THREE.Group();
    scene.add(masterGroup);

    const logoGroup = new THREE.Group();
    masterGroup.add(logoGroup);

    const { pillarGeo, roadGeo, starGeo, starCenter } = createLampayaLogoGeometries(isSoftwareGl);

    const logoGradientTexture = createOfficialGoldGradientTexture();
    logoGradientTexture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    const emblemCapMat: THREE.MeshStandardMaterial = isSoftwareGl
      ? new THREE.MeshStandardMaterial({
          map: logoGradientTexture,
          color: 0xffffff,
          emissive: 0x8a4d09,
          emissiveIntensity: 0.34,
          metalness: 0.32,
          roughness: 0.24,
          wireframe: false,
        })
      : new THREE.MeshPhysicalMaterial({
          map: logoGradientTexture,
          color: 0xffffff,
          emissive: 0x8a4d09,
          emissiveIntensity: 0.24,
          metalness: 0.36,
          roughness: 0.24,
          clearcoat: 0.72,
          clearcoatRoughness: 0.16,
          envMapIntensity: 1.0,
          wireframe: false,
        });
    const emblemSideMat: THREE.MeshStandardMaterial = isSoftwareGl
      ? new THREE.MeshStandardMaterial({
          color: 0xd9821f,
          emissive: 0x5e3701,
          emissiveIntensity: 0.36,
          metalness: 0.55,
          roughness: 0.24,
          wireframe: false,
        })
      : new THREE.MeshPhysicalMaterial({
          color: 0xd9821f,
          emissive: 0x5e3701,
          emissiveIntensity: 0.28,
          metalness: 0.65,
          roughness: 0.22,
          clearcoat: 0.85,
          clearcoatRoughness: 0.14,
          envMapIntensity: 1.15,
          wireframe: false,
        });

    const pillarCapMat = emblemCapMat;
    const pillarSideMat = emblemSideMat;
    const roadCapMat = emblemCapMat.clone();
    const roadSideMat = emblemSideMat.clone();

    const starCapMat: THREE.MeshStandardMaterial = isSoftwareGl
      ? new THREE.MeshStandardMaterial({
          color: 0xffedaa,
          emissive: 0xfde795,
          emissiveIntensity: 0.95,
          metalness: 0.2,
          roughness: 0.14,
          wireframe: false,
        })
      : new THREE.MeshPhysicalMaterial({
          color: 0xffedaa,
          emissive: 0xfde795,
          emissiveIntensity: 0.92,
          metalness: 0.22,
          roughness: 0.12,
          clearcoat: 1.0,
          clearcoatRoughness: 0.06,
          envMapIntensity: 1.25,
          wireframe: false,
        });
    const starSideMat: THREE.MeshStandardMaterial = isSoftwareGl
      ? new THREE.MeshStandardMaterial({
          color: 0xfbc04e,
          emissive: 0xf4a83d,
          emissiveIntensity: 0.58,
          metalness: 0.45,
          roughness: 0.2,
          wireframe: false,
        })
      : new THREE.MeshPhysicalMaterial({
          color: 0xfbc04e,
          emissive: 0xf4a83d,
          emissiveIntensity: 0.54,
          metalness: 0.52,
          roughness: 0.18,
          wireframe: false,
        });

    const solidLogoMats = [
      pillarCapMat,
      pillarSideMat,
      roadCapMat,
      roadSideMat,
      starCapMat,
      starSideMat,
    ];

    const pillarMesh = new THREE.Mesh(pillarGeo, [pillarCapMat, pillarSideMat]);
    const roadMesh = new THREE.Mesh(roadGeo, [roadCapMat, roadSideMat]);
    const starMesh = new THREE.Mesh(starGeo, [starCapMat, starSideMat]);

    [pillarMesh, roadMesh, starMesh].forEach((mesh) => {
      mesh.castShadow = !isSoftwareGl;
      mesh.receiveShadow = !isSoftwareGl;
      logoGroup.add(mesh);
    });

    const starLight = new THREE.PointLight(0xfde795, 2.6, 7.5);
    starLight.position.set(starCenter.x, starCenter.y, 0.45);
    logoGroup.add(starLight);

    const haloCanvas = document.createElement('canvas');
    haloCanvas.width = 128;
    haloCanvas.height = 128;
    const haloCtx = haloCanvas.getContext('2d');
    if (haloCtx) {
      const grad = haloCtx.createRadialGradient(64, 64, 2, 64, 64, 64);
      grad.addColorStop(0, 'rgba(255, 237, 170, 0.96)');
      grad.addColorStop(0.26, 'rgba(246, 178, 76, 0.62)');
      grad.addColorStop(0.55, 'rgba(94, 55, 1, 0.36)');
      grad.addColorStop(1, 'rgba(94, 55, 1, 0)');
      haloCtx.fillStyle = grad;
      haloCtx.fillRect(0, 0, 128, 128);
    }
    const haloTexture = new THREE.CanvasTexture(haloCanvas);
    const haloMat = new THREE.SpriteMaterial({
      map: haloTexture,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const starHaloSprite = new THREE.Sprite(haloMat);
    starHaloSprite.position.set(starCenter.x, starCenter.y, 0.02);
    starHaloSprite.scale.set(1.55, 1.55, 1);
    logoGroup.add(starHaloSprite);

    const flareCanvas = document.createElement('canvas');
    flareCanvas.width = 256;
    flareCanvas.height = 256;
    const flareCtx = flareCanvas.getContext('2d');
    if (flareCtx) {
      flareCtx.clearRect(0, 0, 256, 256);
      const drawRay = (angleRad: number, length: number, widthPx: number, alpha: number) => {
        flareCtx.save();
        flareCtx.translate(128, 128);
        flareCtx.rotate(angleRad);
        const rayGrad = flareCtx.createLinearGradient(-length, 0, length, 0);
        rayGrad.addColorStop(0, 'rgba(255,255,255,0)');
        rayGrad.addColorStop(0.35, `rgba(255,251,235,${alpha * 0.45})`);
        rayGrad.addColorStop(0.5, `rgba(255,255,255,${alpha})`);
        rayGrad.addColorStop(0.65, `rgba(255,251,235,${alpha * 0.45})`);
        rayGrad.addColorStop(1, 'rgba(255,255,255,0)');
        flareCtx.fillStyle = rayGrad;
        flareCtx.beginPath();
        flareCtx.ellipse(0, 0, length, widthPx, 0, 0, Math.PI * 2);
        flareCtx.fill();
        flareCtx.restore();
      };
      drawRay(0, 122, 2.4, 0.95);
      drawRay(Math.PI / 2, 122, 2.4, 0.95);
      drawRay(Math.PI / 4, 64, 1.4, 0.55);
      drawRay(-Math.PI / 4, 64, 1.4, 0.55);

      const coreGrad = flareCtx.createRadialGradient(128, 128, 0, 128, 128, 28);
      coreGrad.addColorStop(0, 'rgba(255,255,255,1)');
      coreGrad.addColorStop(0.45, 'rgba(255,250,220,0.65)');
      coreGrad.addColorStop(1, 'rgba(255,250,220,0)');
      flareCtx.fillStyle = coreGrad;
      flareCtx.fillRect(96, 96, 64, 64);
    }
    const flareTexture = new THREE.CanvasTexture(flareCanvas);
    const flareMat = new THREE.SpriteMaterial({
      map: flareTexture,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const starFlareSprite = new THREE.Sprite(flareMat);
    starFlareSprite.position.set(starCenter.x, starCenter.y, 0.17);
    starFlareSprite.scale.set(1.65, 1.65, 1);
    logoGroup.add(starFlareSprite);

    const dotCanvas = document.createElement('canvas');
    dotCanvas.width = 64;
    dotCanvas.height = 64;
    const dotCtx = dotCanvas.getContext('2d');
    if (dotCtx) {
      const g = dotCtx.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, 'rgba(255,255,255,1)');
      g.addColorStop(0.35, 'rgba(255,251,235,0.75)');
      g.addColorStop(1, 'rgba(255,251,235,0)');
      dotCtx.fillStyle = g;
      dotCtx.fillRect(0, 0, 64, 64);
    }
    const starDotTexture = new THREE.CanvasTexture(dotCanvas);

    const createStarSparkLayer = (count: number, size: number) => {
      const geo = new THREE.BufferGeometry();
      const pos = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        const r = 0.25 + Math.random() * 0.72;
        const a = Math.random() * Math.PI * 2;
        const z = (Math.random() - 0.5) * 0.45;
        pos[i * 3] = starCenter.x + Math.cos(a) * r;
        pos[i * 3 + 1] = starCenter.y + Math.sin(a) * r;
        pos[i * 3 + 2] = z;
      }
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const mat = new THREE.PointsMaterial({
        map: starDotTexture,
        color: 0xffedaa,
        size,
        transparent: true,
        opacity: 0.82,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const pts = new THREE.Points(geo, mat);
      logoGroup.add(pts);
      return { geo, mat, pts };
    };

    const sparkLayerA = createStarSparkLayer(24, 0.13);
    const sparkLayerB = createStarSparkLayer(20, 0.09);

    // 5. Stage Environment Group (ambient dust motes & ground contact shadow inside first section)
    const stageEnvGroup = new THREE.Group();
    scene.add(stageEnvGroup);

    const particleCount = 85;
    const particleGeometry = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const radius = 1.75 + Math.random() * 2.0;
      const theta = Math.random() * Math.PI * 2;
      const phi = (Math.random() - 0.5) * Math.PI;
      particlePositions[i * 3] = radius * Math.cos(theta) * Math.cos(phi);
      particlePositions[i * 3 + 1] = radius * Math.sin(phi);
      particlePositions[i * 3 + 2] = radius * Math.sin(theta) * Math.cos(phi);
    }
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    const particleMaterial = new THREE.PointsMaterial({
      map: starDotTexture,
      color: 0xfde795,
      size: 0.065,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const particleCloud = new THREE.Points(particleGeometry, particleMaterial);
    stageEnvGroup.add(particleCloud);

    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 128;
    shadowCanvas.height = 128;
    const shadowCtx = shadowCanvas.getContext('2d');
    if (shadowCtx) {
      const grad = shadowCtx.createRadialGradient(64, 64, 0, 64, 64, 64);
      grad.addColorStop(0, 'rgba(240, 145, 43, 0.22)');
      grad.addColorStop(0.55, 'rgba(94, 55, 1, 0.10)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      shadowCtx.fillStyle = grad;
      shadowCtx.fillRect(0, 0, 128, 128);
    }
    const shadowTexture = new THREE.CanvasTexture(shadowCanvas);
    const groundShadowGeo = new THREE.PlaneGeometry(3.4, 3.4);
    const groundShadowMat = new THREE.MeshBasicMaterial({
      map: shadowTexture,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });
    const groundShadow = new THREE.Mesh(groundShadowGeo, groundShadowMat);
    groundShadow.rotation.x = -Math.PI / 2;
    groundShadow.position.y = -1.48;
    stageEnvGroup.add(groundShadow);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // 6. Pointer, Mouse Drag (360° Free Orbit + Inertia) & Touch Listeners on Stage Box
    const updateNormalizedPointer = (clientX: number, clientY: number) => {
      const rect = heroStageEl.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      animStateRef.current.pointerX = ((clientX - rect.left) / rect.width) * 2 - 1;
      animStateRef.current.pointerY = -(((clientY - rect.top) / rect.height) * 2 - 1);
    };

    const handleMouseMove = (e: MouseEvent) => {
      updateNormalizedPointer(e.clientX, e.clientY);
      if (animStateRef.current.isDragging) {
        const dx = e.clientX - animStateRef.current.prevX;
        const dy = e.clientY - animStateRef.current.prevY;
        const stepY = dx * 0.01;
        const stepX = dy * 0.008;
        animStateRef.current.dragRotY += stepY;
        animStateRef.current.dragRotX = THREE.MathUtils.clamp(
          animStateRef.current.dragRotX + stepX,
          -Math.PI * 0.45,
          Math.PI * 0.45
        );
        animStateRef.current.velY = stepY;
        animStateRef.current.velX = stepX;
        animStateRef.current.prevX = e.clientX;
        animStateRef.current.prevY = e.clientY;
      }
    };

    const handleMouseDown = (e: MouseEvent) => {
      animStateRef.current.isDragging = true;
      animStateRef.current.prevX = e.clientX;
      animStateRef.current.prevY = e.clientY;
      animStateRef.current.velX = 0;
      animStateRef.current.velY = 0;
    };

    const handleMouseUp = () => {
      animStateRef.current.isDragging = false;
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      const touch = e.touches[0];
      animStateRef.current.isDragging = true;
      animStateRef.current.prevX = touch.clientX;
      animStateRef.current.prevY = touch.clientY;
      animStateRef.current.velX = 0;
      animStateRef.current.velY = 0;
      updateNormalizedPointer(touch.clientX, touch.clientY);
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!animStateRef.current.isDragging || e.touches.length !== 1) return;
      const touch = e.touches[0];
      const dx = touch.clientX - animStateRef.current.prevX;
      const dy = touch.clientY - animStateRef.current.prevY;
      const stepY = dx * 0.011;
      const stepX = dy * 0.008;
      animStateRef.current.dragRotY += stepY;
      animStateRef.current.dragRotX = THREE.MathUtils.clamp(
        animStateRef.current.dragRotX + stepX,
        -Math.PI * 0.45,
        Math.PI * 0.45
      );
      animStateRef.current.velY = stepY;
      animStateRef.current.velX = stepX;
      animStateRef.current.prevX = touch.clientX;
      animStateRef.current.prevY = touch.clientY;
    };

    const handleTouchEnd = () => {
      animStateRef.current.isDragging = false;
    };

    const handleResize = () => {
      const rect = heroStageEl.getBoundingClientRect();
      const w = Math.max(1, rect.width);
      const h = Math.max(1, rect.height);
      const aspect = w / h;
      camera.aspect = aspect;
      camera.position.z = computeCameraZ(aspect);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    };

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(handleResize) : null;
    resizeObserver?.observe(heroStageEl);

    window.addEventListener('resize', handleResize);
    heroStageEl.addEventListener('mousemove', handleMouseMove);
    heroStageEl.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);
    heroStageEl.addEventListener('touchstart', handleTouchStart, { passive: true });
    heroStageEl.addEventListener('touchmove', handleTouchMove, { passive: true });
    heroStageEl.addEventListener('touchend', handleTouchEnd);

    // 7. Continuous In-Section 360° Interactive Animation Loop
    let frameId = 0;
    let disposed = false;
    let isVisible = true;
    const clock = new THREE.Clock();

    const visibilityObserver =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              const nowVisible = entries.some((entry) => entry.isIntersecting);
              if (nowVisible && !isVisible && !disposed) {
                isVisible = true;
                clock.getDelta();
                renderTick();
              } else {
                isVisible = nowVisible;
              }
            },
            { threshold: 0.01 }
          )
        : null;
    visibilityObserver?.observe(heroStageEl);

    function afterDraw(cb: () => void) {
      try {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        if (gl && typeof gl.fenceSync === 'function') {
          const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
          gl.flush();
          const poll = () => {
            if (disposed) {
              if (sync) gl.deleteSync(sync);
              return;
            }
            const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
            if (state === gl.UNSIGNALED) {
              frameId = window.setTimeout(poll, 5);
            } else {
              if (sync) gl.deleteSync(sync);
              frameId = window.setTimeout(cb, 80);
            }
          };
          frameId = window.setTimeout(poll, 5);
          return;
        }
      } catch {
        // Fallback below if fenceSync unsupported
      }
      frameId = window.setTimeout(cb, 65);
    }

    const scheduleNextFrame = () => {
      if (disposed || !isVisible) return;
      if (animStateRef.current.isSoftwareGl) {
        afterDraw(renderTick);
      } else {
        frameId = requestAnimationFrame(renderTick);
      }
    };

    const renderTick = () => {
      if (disposed || !isVisible) return;

      const delta = Math.min(clock.getDelta(), 0.05);
      const time = clock.getElapsedTime();
      const st = animStateRef.current;
      const speed = st.speed;

      for (let i = 0; i < solidLogoMats.length; i++) {
        solidLogoMats[i].wireframe = st.wireframe;
      }

      if (!st.isDragging && !st.reducedMotion) {
        if (st.autoSpin) {
          st.autoRotY += delta * 0.72 * speed;
        }
        st.dragRotY += st.velY;
        st.dragRotX = THREE.MathUtils.clamp(
          st.dragRotX + st.velX,
          -Math.PI * 0.45,
          Math.PI * 0.45
        );
        st.velY *= 0.94;
        st.velX *= 0.92;
      }

      const pointerTiltX = st.reducedMotion ? 0 : -st.pointerY * 0.16;
      const pointerTiltY = st.reducedMotion ? 0 : st.pointerX * 0.2;
      const subtlePitchWave = st.reducedMotion ? 0 : Math.sin(time * 0.8 * speed) * 0.08;

      const targetRotX = subtlePitchWave + pointerTiltX + st.dragRotX;
      const targetRotY = st.autoRotY + st.dragRotY + pointerTiltY;

      if (st.reducedMotion) {
        masterGroup.rotation.x = st.dragRotX;
        masterGroup.rotation.y = st.dragRotY;
      } else {
        masterGroup.rotation.x = THREE.MathUtils.damp(masterGroup.rotation.x, targetRotX, 6.0, delta);
        masterGroup.rotation.y = THREE.MathUtils.damp(masterGroup.rotation.y, targetRotY, 6.5, delta);
      }

      logoGroup.position.y = st.reducedMotion ? 0 : Math.sin(time * 1.2 * speed) * 0.06;

      const naturalTwinkle = st.reducedMotion
        ? 0.92
        : 0.82 +
          0.24 * Math.sin(time * 3.8 * speed) +
          0.14 * Math.sin(time * 8.7 * speed + 1.2);

      starCapMat.emissiveIntensity = 0.88 * naturalTwinkle;
      starLight.intensity = 2.6 * naturalTwinkle;

      const haloScale = st.reducedMotion ? 1.42 : 1.45 + 0.18 * Math.sin(time * 3.1 * speed);
      starHaloSprite.scale.set(haloScale, haloScale, 1);

      const flareScale = st.reducedMotion
        ? 1.45
        : 1.55 + 0.35 * Math.sin(time * 4.4 * speed + 0.6);
      starFlareSprite.scale.set(flareScale, flareScale, 1);
      flareMat.opacity = Math.min(
        1,
        0.7 + (st.reducedMotion ? 0.15 : 0.28 * Math.sin(time * 5.2 * speed))
      );
      flareMat.rotation = st.reducedMotion ? 0 : Math.sin(time * 0.6) * 0.12;

      sparkLayerA.mat.opacity = st.reducedMotion
        ? 0.6
        : 0.42 + 0.55 * (0.5 + 0.5 * Math.sin(time * 4.6 * speed));
      sparkLayerB.mat.opacity = st.reducedMotion
        ? 0.5
        : 0.35 + 0.6 * (0.5 + 0.5 * Math.cos(time * 6.3 * speed + 1.4));
      if (!st.reducedMotion) {
        sparkLayerA.pts.rotation.z = time * 0.12 * speed;
        sparkLayerB.pts.rotation.z = -time * 0.16 * speed;
        particleCloud.rotation.y = time * 0.06 * speed;
        particleCloud.rotation.x = Math.sin(time * 0.2) * 0.08;
      }

      renderer.render(scene, camera);
      scheduleNextFrame();
    };

    renderTick();

    // 8. Clean Disposal
    return () => {
      disposed = true;
      motionQuery.removeEventListener('change', handleMotionChange);
      resizeObserver?.disconnect();
      visibilityObserver?.disconnect();
      window.removeEventListener('resize', handleResize);
      heroStageEl.removeEventListener('mousemove', handleMouseMove);
      heroStageEl.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      heroStageEl.removeEventListener('touchstart', handleTouchStart);
      heroStageEl.removeEventListener('touchmove', handleTouchMove);
      heroStageEl.removeEventListener('touchend', handleTouchEnd);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);

      pillarGeo.dispose();
      roadGeo.dispose();
      starGeo.dispose();
      sparkLayerA.geo.dispose();
      sparkLayerA.mat.dispose();
      sparkLayerB.geo.dispose();
      sparkLayerB.mat.dispose();
      particleGeometry.dispose();
      groundShadowGeo.dispose();

      pillarCapMat.dispose();
      pillarSideMat.dispose();
      roadCapMat.dispose();
      roadSideMat.dispose();
      logoGradientTexture.dispose();
      starCapMat.dispose();
      starSideMat.dispose();
      haloMat.dispose();
      haloTexture.dispose();
      flareMat.dispose();
      flareTexture.dispose();
      starDotTexture.dispose();
      particleMaterial.dispose();
      groundShadowMat.dispose();
      shadowTexture.dispose();
      envTarget?.dispose();
      roomEnv?.dispose();
      pmremGenerator?.dispose();
      renderer.dispose();

      if (mountEl.contains(renderer.domElement)) {
        mountEl.removeChild(renderer.domElement);
      }
    };
  }, []);

  const handleResetOrientation = () => {
    animStateRef.current.dragRotX = 0;
    animStateRef.current.dragRotY = 0;
    animStateRef.current.velX = 0;
    animStateRef.current.velY = 0;
    animStateRef.current.autoRotY = 0;
  };

  if (webglFailed) {
    return (
      <div
        id="hero-3d-stage"
        ref={heroStageRef}
        className="relative w-full h-[380px] sm:h-[420px] md:h-[470px] rounded-3xl overflow-hidden bg-[#101010] border border-[#fbc04e]/25 shadow-2xl flex flex-col items-center justify-center gap-4"
      >
        <BrandLogo variant="emblem" size="xl" />
        <span className="text-2xl font-black tracking-widest text-white font-display">
          LAMPAYA
        </span>
      </div>
    );
  }

  return (
    <div
      id="hero-3d-stage"
      ref={heroStageRef}
      className="relative w-full h-[380px] sm:h-[420px] md:h-[470px] rounded-3xl overflow-hidden select-none cursor-grab active:cursor-grabbing bg-[#101010] border border-[#fbc04e]/20 shadow-2xl"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Subtle Obsidian Radial Lighting Layer */}
      <div
        className="absolute inset-0 rounded-3xl bg-radial from-[#5e3701]/25 via-[#101010]/40 to-[#101010] pointer-events-none"
        aria-hidden="true"
      />

      {/* In-Flow WebGL Canvas Container (Stays anchored inside this first section) */}
      <div ref={mountRef} className="relative z-10 w-full h-full" />

      {/* Floating 3D Interaction Helper Hint */}
      <div
        className={`absolute z-20 top-4 left-4 right-4 sm:right-auto transition-opacity duration-300 pointer-events-none ${
          isHovered ? 'opacity-100' : 'opacity-85'
        }`}
      >
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/80 border border-[#fbc04e]/25 text-[11px] font-medium text-[#ffedaa] shadow-xs max-w-full">
          <Sparkles className="w-3.5 h-3.5 text-[#fbc04e] shrink-0" />
          <span className="truncate">360° Interactive 3D LAMPAYA Logo · Drag to rotate</span>
        </div>
      </div>

      {/* Unified Bottom Control Dock (stops event propagation so clicks never drag 3D mesh) */}
      <div
        onMouseDown={(e) => e.stopPropagation()}
        onTouchStart={(e) => e.stopPropagation()}
        className="absolute z-20 bottom-4 left-1/2 -translate-x-1/2 max-w-[94%] w-auto"
      >
        <div className="flex items-center gap-1 sm:gap-2 p-1.5 rounded-2xl bg-black/80 border border-[#fbc04e]/25 shadow-lg overflow-x-auto">
          <button
            type="button"
            onClick={() => setIsAutoSpin((prev) => !prev)}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-medium text-amber-100/90 hover:text-white hover:bg-white/10 transition-all cursor-pointer shrink-0"
            title={isAutoSpin ? 'Pause 360° Rotation' : 'Resume 360° Rotation'}
          >
            {isAutoSpin ? (
              <Pause className="w-3.5 h-3.5 text-[#fbc04e]" />
            ) : (
              <Play className="w-3.5 h-3.5 text-[#fbc04e]" />
            )}
            <span className="whitespace-nowrap">{isAutoSpin ? '360° Spin' : 'Paused'}</span>
          </button>

          <button
            type="button"
            onClick={() => setWireframeMode((prev) => !prev)}
            className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-medium transition-all cursor-pointer shrink-0 ${
              wireframeMode
                ? 'bg-gradient-to-r from-[#f0912b] to-[#fbc04e] text-[#101010] font-semibold shadow-xs'
                : 'text-amber-100/80 hover:text-white hover:bg-white/10'
            }`}
            title="Toggle Wireframe Mesh"
          >
            <Layers className="w-3.5 h-3.5" />
            <span className="whitespace-nowrap">Wireframe</span>
          </button>

          <button
            type="button"
            onClick={() => setRotationSpeed((s) => (s === 1 ? 1.8 : s === 1.8 ? 0.4 : 1))}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-medium text-amber-100/80 hover:text-white hover:bg-white/10 transition-all cursor-pointer shrink-0"
            title="Cycle rotation speed"
          >
            <RotateCw className="w-3.5 h-3.5 text-[#fbc04e]" />
            <span className="whitespace-nowrap">
              {rotationSpeed === 1 ? '1x Speed' : rotationSpeed > 1 ? 'Fast' : 'Slow'}
            </span>
          </button>

          <button
            type="button"
            onClick={handleResetOrientation}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-medium text-amber-100/80 hover:text-white hover:bg-white/10 transition-all cursor-pointer shrink-0"
            title="Center 3D View"
          >
            <Eye className="w-3.5 h-3.5 text-[#fad96c]" />
            <span className="whitespace-nowrap">Center View</span>
          </button>
        </div>
      </div>
    </div>
  );
};
