import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { BrandLogo } from '../common/BrandLogo';

interface HeroScene3DProps {
  isDark?: boolean;
  navEmblemRef?: React.RefObject<HTMLDivElement | null>;
  slotWrapRef?: React.RefObject<HTMLDivElement | null>;
}

const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = THREE.MathUtils.clamp((x - edge0) / Math.max(0.0001, edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
};

const smootherstep = (edge0: number, edge1: number, x: number) => {
  const t = THREE.MathUtils.clamp((x - edge0) / Math.max(0.0001, edge1 - edge0), 0, 1);
  return t * t * t * (t * (t * 6 - 15) + 10);
};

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

export const HeroScene3D: React.FC<HeroScene3DProps> = ({ navEmblemRef, slotWrapRef }) => {
  const heroStageRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const portalBoxRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const navEmblemLatestRef = useRef<React.RefObject<HTMLDivElement | null> | undefined>(navEmblemRef);
  navEmblemLatestRef.current = navEmblemRef;
  const slotWrapLatestRef = useRef<React.RefObject<HTMLDivElement | null> | undefined>(slotWrapRef);
  slotWrapLatestRef.current = slotWrapRef;

  const [webglFailed, setWebglFailed] = useState<boolean>(false);
  const [portalMounted, setPortalMounted] = useState<boolean>(false);

  useEffect(() => {
    setPortalMounted(true);
  }, []);

  const animStateRef = useRef({
    pointerX: 0,
    pointerY: 0,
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
    const heroStageEl = heroStageRef.current;
    const mountEl = mountRef.current;
    const portalBoxEl = portalBoxRef.current;
    if (!heroStageEl || !mountEl || !portalBoxEl || !portalMounted) return;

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

    // 6. Pointer, Mouse Drag (360° Free Orbit + Inertia) & Axis-Locked Touch Listeners
    const updateNormalizedPointer = (clientX: number, clientY: number) => {
      const rect = heroStageEl.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      animStateRef.current.pointerX = ((clientX - rect.left) / rect.width) * 2 - 1;
      animStateRef.current.pointerY = -(((clientY - rect.top) / rect.height) * 2 - 1);
    };

    let touchMode: 'undecided' | 'orbit' | 'scroll' = 'undecided';
    let touchStartX = 0;
    let touchStartY = 0;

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
      touchMode = 'undecided';
      touchStartX = touch.clientX;
      touchStartY = touch.clientY;
      animStateRef.current.prevX = touch.clientX;
      animStateRef.current.prevY = touch.clientY;
      animStateRef.current.velX = 0;
      animStateRef.current.velY = 0;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      const touch = e.touches[0];

      // Determine intent once: horizontal swipe orbits logo, vertical swipe scrolls cleanly
      if (touchMode === 'undecided') {
        const totalDx = Math.abs(touch.clientX - touchStartX);
        const totalDy = Math.abs(touch.clientY - touchStartY);
        if (totalDx < 6 && totalDy < 6) return;
        touchMode = totalDx > totalDy * 1.15 ? 'orbit' : 'scroll';
        if (touchMode === 'orbit') {
          animStateRef.current.isDragging = true;
          animStateRef.current.prevX = touch.clientX;
          animStateRef.current.prevY = touch.clientY;
        }
      }

      if (touchMode !== 'orbit' || !animStateRef.current.isDragging) return;

      const dx = touch.clientX - animStateRef.current.prevX;
      const dy = touch.clientY - animStateRef.current.prevY;
      const stepY = dx * 0.011;
      const stepX = dy * 0.006;
      animStateRef.current.dragRotY += stepY;
      animStateRef.current.dragRotX = THREE.MathUtils.clamp(
        animStateRef.current.dragRotX + stepX,
        -Math.PI * 0.4,
        Math.PI * 0.4
      );
      animStateRef.current.velY = stepY;
      animStateRef.current.velX = stepX;
      animStateRef.current.prevX = touch.clientX;
      animStateRef.current.prevY = touch.clientY;
    };

    const handleTouchEnd = () => {
      touchMode = 'undecided';
      animStateRef.current.isDragging = false;
    };

    // 7. GPU-Composited Scroll Docking State (zero WebGL buffer reallocation during scroll)
    let frameId = 0;
    let disposed = false;
    let isDocked = false;
    let targetRawP = 0;
    let smoothP = 0;
    let cachedDocTop = 0;
    let cachedStageLeft = 0;
    let cachedStageW = initW;
    let cachedStageH = initH;
    let cachedSlotHeight = initH;
    let cachedTargetCx = 44;
    let cachedTargetCy = 32;
    let cachedTargetSize = 40;
    let cachedLogoPixelH = 180;
    let lastViewportW = window.innerWidth;
    let cachedViewportH = window.innerHeight || 740;
    const LOGO_WORLD_HEIGHT = 2.28;
    const clock = new THREE.Clock();

    const measureStageAndTarget = (forceResizeRenderer: boolean) => {
      const heroRect = heroStageEl.getBoundingClientRect();
      const scrollY = window.scrollY;
      cachedDocTop = heroRect.top + scrollY;
      cachedStageLeft = heroRect.left;
      cachedStageW = Math.max(1, heroRect.width);
      cachedStageH = Math.max(1, heroRect.height);

      const slotEl = slotWrapLatestRef.current?.current;
      cachedSlotHeight = slotEl ? Math.max(cachedStageH, slotEl.offsetHeight) : cachedStageH;

      // Update fixed WebGL box size ONLY on initial mount or actual width/orientation change
      if (forceResizeRenderer) {
        cachedViewportH = window.innerHeight || 740;
        portalBoxEl.style.width = `${cachedStageW}px`;
        portalBoxEl.style.height = `${cachedStageH}px`;
        const aspect = cachedStageW / cachedStageH;
        const camZ = computeCameraZ(aspect);
        camera.aspect = aspect;
        camera.position.z = camZ;
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
        renderer.setSize(cachedStageW, cachedStageH, true);

        // Compute rendered logo height in screen pixels at scale=1 for exact handoff match
        const visibleWorldH = 2 * camZ * Math.tan(THREE.MathUtils.degToRad(CAMERA_FOV / 2));
        cachedLogoPixelH = Math.max(1, (LOGO_WORLD_HEIGHT / visibleWorldH) * cachedStageH);
      }

      const navEl = navEmblemLatestRef.current?.current;
      if (navEl) {
        const navRect = navEl.getBoundingClientRect();
        if (navRect.width > 0 && navRect.height > 0) {
          cachedTargetSize = navRect.width;
          cachedTargetCx = navRect.left + navRect.width / 2;
          cachedTargetCy = navRect.top + navRect.height / 2;
        }
      }
    };

    const computeRawScrollProgress = () => {
      const scrollY = window.scrollY;
      const isCompact = lastViewportW < 1024;
      if (isCompact) {
        const startScroll = Math.max(8, Math.min(cachedDocTop - cachedViewportH * 0.85, 160));
        const travelDist = Math.max(240, Math.min(400, cachedStageH * 1.08));
        return THREE.MathUtils.clamp((scrollY - startScroll) / travelDist, 0, 1);
      }
      const startScroll = Math.max(12, cachedDocTop - 210);
      const travelDist = Math.max(240, cachedStageH * 0.9);
      return THREE.MathUtils.clamp((scrollY - startScroll) / travelDist, 0, 1);
    };

    const applyDockTransform = (p: number) => {
      const isCompact = lastViewportW < 1024;
      const eased = isCompact ? smootherstep(0, 1, p) : smoothstep(0, 1, p);
      const scrollY = window.scrollY;

      // On mobile & tablet (<1024px), smoothly collapse the pedestal space so the marquee + next content cover it
      const slotEl = slotWrapLatestRef.current?.current;
      if (slotEl) {
        if (isCompact) {
          const collapsePx = eased * cachedSlotHeight;
          slotEl.style.marginBottom = collapsePx > 0.05 ? `-${collapsePx.toFixed(1)}px` : '0px';
        } else {
          slotEl.style.marginBottom = '0px';
        }
      }

      // Current visual center of the hero stage without forced layout reflow
      const heroCx = cachedStageLeft + cachedStageW / 2;
      const heroCy = cachedDocTop - scrollY + cachedStageH / 2;

      // Interpolate center smoothly along straight arc to navbar emblem center
      const cx = THREE.MathUtils.lerp(heroCx, cachedTargetCx, eased);
      const cy = THREE.MathUtils.lerp(heroCy, cachedTargetCy, eased);

      // Exponential scale interpolation keeps perceived shrink speed silky and uniform
      const endScale = THREE.MathUtils.clamp(
        (cachedTargetSize * 0.9) / Math.max(1, cachedLogoPixelH),
        0.08,
        0.48
      );
      const scale = Math.exp(THREE.MathUtils.lerp(0, Math.log(endScale), eased));

      // Single pure GPU-composited transform (never resizes canvas or triggers layout reflow)
      const tx = cx - cachedStageW / 2;
      const ty = cy - cachedStageH / 2;
      portalBoxEl.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;

      // Fade out pedestal backdrop cleanly on scroll so it vanishes gracefully behind the rising content
      const bgFade = isCompact ? 1 - smootherstep(0.06, 0.65, p) : 1 - smoothstep(0.04, 0.62, p);
      if (backdropRef.current) {
        backdropRef.current.style.opacity = bgFade.toFixed(3);
        backdropRef.current.style.visibility = bgFade <= 0.002 ? 'hidden' : 'visible';
        if (isCompact) {
          const bgScale = THREE.MathUtils.lerp(1, 0.95, smootherstep(0.06, 0.65, p));
          backdropRef.current.style.transform = `scale(${bgScale.toFixed(4)})`;
        } else {
          backdropRef.current.style.transform = 'none';
        }
      }

      // Fade stage dust, ground shadow & additive star flares out well before reaching light navbar
      const envFade = 1 - smoothstep(0.04, 0.45, p);
      const glowFade = isCompact ? 1 - smootherstep(0.15, 0.72, p) : 1 - smoothstep(0.18, 0.72, p);
      particleMaterial.opacity = 0.65 * envFade;
      groundShadowMat.opacity = 0.72 * envFade;
      stageEnvGroup.visible = envFade > 0.01;
      haloMat.opacity = 0.92 * glowFade;
      starHaloSprite.visible = glowFade > 0.01;
      starFlareSprite.visible = glowFade > 0.01;
      sparkLayerA.pts.visible = glowFade > 0.01;
      sparkLayerB.pts.visible = glowFade > 0.01;

      // Cross-fade 3D WebGL logo seamlessly into crisp 2D navbar PNG emblem
      const portalOpacity = isCompact ? 1 - smootherstep(0.82, 0.985, p) : 1 - smoothstep(0.84, 0.985, p);
      const navOpacity = isCompact ? smootherstep(0.78, 0.95, p) : smoothstep(0.8, 0.95, p);
      portalBoxEl.style.opacity = portalOpacity.toFixed(3);
      portalBoxEl.style.visibility = portalOpacity <= 0.002 ? 'hidden' : 'visible';

      const navEl = navEmblemLatestRef.current?.current;
      if (navEl) {
        navEl.style.opacity = navOpacity.toFixed(3);
      }
    };

    const wakeLoopIfNeeded = () => {
      if (disposed) return;
      if (isDocked && targetRawP < 0.996) {
        isDocked = false;
        portalBoxEl.style.visibility = 'visible';
        clock.getDelta();
        renderTick();
      }
    };

    const handleScrollDock = () => {
      targetRawP = computeRawScrollProgress();
      wakeLoopIfNeeded();
    };

    const handleWindowResize = () => {
      const nextW = window.innerWidth;
      // Ignore mobile browser URL-bar height-only changes that cause mid-scroll teleport jumps
      if (Math.abs(nextW - lastViewportW) < 2) {
        const navEl = navEmblemLatestRef.current?.current;
        if (navEl) {
          const navRect = navEl.getBoundingClientRect();
          if (navRect.width > 0 && navRect.height > 0) {
            cachedTargetSize = navRect.width;
            cachedTargetCx = navRect.left + navRect.width / 2;
            cachedTargetCy = navRect.top + navRect.height / 2;
          }
        }
        return;
      }
      lastViewportW = nextW;
      measureStageAndTarget(true);
      targetRawP = computeRawScrollProgress();
      smoothP = targetRawP;
      applyDockTransform(smoothP);
      wakeLoopIfNeeded();
    };

    measureStageAndTarget(true);
    targetRawP = computeRawScrollProgress();
    smoothP = targetRawP;
    applyDockTransform(smoothP);

    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (disposed) return;
        measureStageAndTarget(true);
        targetRawP = computeRawScrollProgress();
        smoothP = targetRawP;
        applyDockTransform(smoothP);
      });
    }

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            const rect = heroStageEl.getBoundingClientRect();
            if (
              Math.abs(rect.width - cachedStageW) > 2 ||
              Math.abs(rect.height - cachedStageH) > 2
            ) {
              measureStageAndTarget(true);
              targetRawP = computeRawScrollProgress();
              smoothP = targetRawP;
              applyDockTransform(smoothP);
            }
          })
        : null;
    resizeObserver?.observe(heroStageEl);

    window.addEventListener('scroll', handleScrollDock, { passive: true });
    window.addEventListener('resize', handleWindowResize, { passive: true });
    heroStageEl.addEventListener('mousemove', handleMouseMove);
    heroStageEl.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);
    heroStageEl.addEventListener('touchstart', handleTouchStart, { passive: true });
    heroStageEl.addEventListener('touchmove', handleTouchMove, { passive: true });
    heroStageEl.addEventListener('touchend', handleTouchEnd, { passive: true });
    heroStageEl.addEventListener('touchcancel', handleTouchEnd, { passive: true });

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
      if (disposed || isDocked) return;
      if (animStateRef.current.isSoftwareGl) {
        afterDraw(renderTick);
      } else {
        frameId = requestAnimationFrame(renderTick);
      }
    };

    const renderTick = () => {
      if (disposed) return;

      const delta = Math.min(clock.getDelta(), 0.05);
      const time = clock.getElapsedTime();
      const st = animStateRef.current;

      // Refresh target scroll progress & apply silky responsive damping (eliminates touch/wheel jitter)
      targetRawP = computeRawScrollProgress();
      const isCompact = lastViewportW < 1024;
      const dampLambda = isCompact ? 9.5 : 14;
      smoothP = THREE.MathUtils.damp(smoothP, targetRawP, dampLambda, delta);
      if (Math.abs(smoothP - targetRawP) < 0.0005) {
        smoothP = targetRawP;
      }

      // Snap cleanly when fully docked to free GPU while keeping navbar emblem solid
      if (targetRawP >= 0.999 && smoothP >= 0.9985) {
        smoothP = 1;
        applyDockTransform(1);
        isDocked = true;
        return;
      }

      const motionWeight = 1 - smoothstep(0.05, 0.68, smoothP);

      if (!st.isDragging && !st.reducedMotion) {
        if (motionWeight > 0.05) {
          st.autoRotY += delta * 0.72 * motionWeight;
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

      // Keep rotation smoothly facing forward (nearest 2π turn!) so it aligns cleanly with the 2D emblem
      const rawSpinY = st.autoRotY + st.dragRotY;
      const nearestFrontY = Math.round(rawSpinY / (Math.PI * 2)) * Math.PI * 2;
      const pointerTiltX = st.reducedMotion ? 0 : -st.pointerY * 0.16 * motionWeight;
      const pointerTiltY = st.reducedMotion ? 0 : st.pointerX * 0.2 * motionWeight;
      const subtlePitchWave = st.reducedMotion
        ? 0
        : Math.sin(time * 0.8) * 0.08 * motionWeight;

      const targetRotX = (subtlePitchWave + pointerTiltX + st.dragRotX) * motionWeight;
      const targetRotY = THREE.MathUtils.lerp(nearestFrontY, rawSpinY + pointerTiltY, motionWeight);

      if (st.reducedMotion) {
        masterGroup.rotation.x = st.dragRotX * motionWeight;
        masterGroup.rotation.y = targetRotY;
      } else {
        const rotLambda = THREE.MathUtils.lerp(12, 6.5, motionWeight);
        masterGroup.rotation.x = THREE.MathUtils.damp(masterGroup.rotation.x, targetRotX, rotLambda, delta);
        masterGroup.rotation.y = THREE.MathUtils.damp(masterGroup.rotation.y, targetRotY, rotLambda, delta);
      }

      logoGroup.position.y = st.reducedMotion
        ? 0
        : Math.sin(time * 1.2) * 0.06 * motionWeight;

      const naturalTwinkle = st.reducedMotion
        ? 0.92
        : 0.82 +
          0.24 * Math.sin(time * 3.8) +
          0.14 * Math.sin(time * 8.7 + 1.2);

      const glowFade = 1 - smoothstep(0.18, 0.72, smoothP);
      starCapMat.emissiveIntensity = 0.88 * naturalTwinkle * Math.max(0.45, glowFade);
      starLight.intensity = 2.6 * naturalTwinkle * glowFade;

      const haloScale = st.reducedMotion ? 1.42 : 1.45 + 0.18 * Math.sin(time * 3.1);
      starHaloSprite.scale.set(haloScale, haloScale, 1);

      const flareScale = st.reducedMotion
        ? 1.45
        : 1.55 + 0.35 * Math.sin(time * 4.4 + 0.6);
      starFlareSprite.scale.set(flareScale, flareScale, 1);
      flareMat.opacity =
        glowFade *
        Math.min(1, 0.7 + (st.reducedMotion ? 0.15 : 0.28 * Math.sin(time * 5.2)));
      flareMat.rotation = st.reducedMotion ? 0 : Math.sin(time * 0.6) * 0.12;

      sparkLayerA.mat.opacity =
        glowFade *
        (st.reducedMotion ? 0.6 : 0.42 + 0.55 * (0.5 + 0.5 * Math.sin(time * 4.6)));
      sparkLayerB.mat.opacity =
        glowFade *
        (st.reducedMotion ? 0.5 : 0.35 + 0.6 * (0.5 + 0.5 * Math.cos(time * 6.3 + 1.4)));
      if (!st.reducedMotion) {
        sparkLayerA.pts.rotation.z = time * 0.12;
        sparkLayerB.pts.rotation.z = -time * 0.16;
        particleCloud.rotation.y = time * 0.06;
        particleCloud.rotation.x = Math.sin(time * 0.2) * 0.08;
      }

      applyDockTransform(smoothP);
      renderer.render(scene, camera);
      scheduleNextFrame();
    };

    renderTick();

    // 8. Clean Disposal & Restore Navbar Emblem Visibility
    return () => {
      disposed = true;
      motionQuery.removeEventListener('change', handleMotionChange);
      resizeObserver?.disconnect();
      window.removeEventListener('scroll', handleScrollDock);
      window.removeEventListener('resize', handleWindowResize);
      heroStageEl.removeEventListener('mousemove', handleMouseMove);
      heroStageEl.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      heroStageEl.removeEventListener('touchstart', handleTouchStart);
      heroStageEl.removeEventListener('touchmove', handleTouchMove);
      heroStageEl.removeEventListener('touchend', handleTouchEnd);
      heroStageEl.removeEventListener('touchcancel', handleTouchEnd);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);

      const navEl = navEmblemLatestRef.current?.current;
      if (navEl) {
        navEl.style.opacity = '1';
      }
      const slotEl = slotWrapLatestRef.current?.current;
      if (slotEl) {
        slotEl.style.marginBottom = '0px';
      }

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
  }, [portalMounted]);

  if (webglFailed) {
    return (
      <div
        id="hero-3d-stage"
        ref={heroStageRef}
        className="relative w-full h-[240px] sm:h-[320px] md:h-[390px] rounded-[24px] overflow-hidden bg-[#14161A] border border-[#F6B042]/25 shadow-xl flex items-center justify-center"
      >
        <BrandLogo variant="emblem" size="xl" />
      </div>
    );
  }

  return (
    <>
      <div
        id="hero-3d-stage"
        ref={heroStageRef}
        className="relative w-full h-[240px] sm:h-[320px] md:h-[390px] rounded-[24px] overflow-hidden select-none cursor-grab active:cursor-grabbing touch-pan-y"
        aria-label="Interactive 3D LAMPAYA Logo"
      >
        {/* Sculpted Studio Pedestal Backdrop (fades cleanly on scroll as the 3D emblem lifts to the navbar) */}
        <div
          ref={backdropRef}
          className="absolute inset-0 rounded-[24px] bg-[#14161A] border border-[#F6B042]/22 shadow-inner pointer-events-none will-change-[opacity,transform] overflow-hidden"
          aria-hidden="true"
        >
          {/* Warm studio radial bloom */}
          <div className="absolute inset-0 bg-radial from-[#DC6D10]/28 via-[#5E3701]/14 to-transparent" />
          {/* Delicate concentric orbital halo rings */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-[74%] aspect-square rounded-full border border-[#F6B042]/12" />
            <div className="absolute w-[52%] aspect-square rounded-full border border-dashed border-[#DCD0FA]/16" />
          </div>
          {/* Architectural corner ticks */}
          <span className="absolute top-3 left-3 w-3.5 h-3.5 border-t border-l border-[#F6B042]/45 rounded-tl-sm" />
          <span className="absolute top-3 right-3 w-3.5 h-3.5 border-t border-r border-[#F6B042]/45 rounded-tr-sm" />
          <span className="absolute bottom-3 left-3 w-3.5 h-3.5 border-b border-l border-[#F6B042]/45 rounded-bl-sm" />
          <span className="absolute bottom-3 right-3 w-3.5 h-3.5 border-b border-r border-[#F6B042]/45 rounded-br-sm" />
          {/* Subtle bottom pedestal label (PC only) */}
          <div className="hidden lg:flex absolute bottom-3 inset-x-0 justify-center">
            <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#C8C3B8]/65">
              Interactive 3D Emblem
            </span>
          </div>
        </div>
      </div>

      {/* Scroll-Responsive Fixed WebGL Layer (pure GPU transform/scale from hero stage to navbar emblem slot) */}
      {portalMounted &&
        createPortal(
          <div
            ref={portalBoxRef}
            className="fixed top-0 left-0 z-[55] pointer-events-none origin-center will-change-transform"
            style={{ width: 0, height: 0, opacity: 1, backfaceVisibility: 'hidden' }}
            aria-hidden="true"
          >
            <div ref={mountRef} className="w-full h-full" />
          </div>,
          document.body
        )}
    </>
  );
};
