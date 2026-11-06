import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Eye, RotateCw, Sparkles, Layers } from 'lucide-react';

interface HeroScene3DProps {
  isDark?: boolean;
}

export const HeroScene3D: React.FC<HeroScene3DProps> = ({ isDark = false }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [wireframeMode, setWireframeMode] = useState<boolean>(false);
  const [rotationSpeed, setRotationSpeed] = useState<number>(1);
  const [activePreset, setActivePreset] = useState<'prism' | 'orbital' | 'constellation'>('prism');
  const [isHovered, setIsHovered] = useState<boolean>(false);

  // References to keep mutable state out of React re-renders
  const animStateRef = useRef({
    pointerX: 0,
    pointerY: 0,
    targetRotX: 0,
    targetRotY: 0,
    wireframe: false,
    speed: 1,
    isDragging: false,
    prevMouseX: 0,
    prevMouseY: 0,
    dragRotX: 0,
    dragRotY: 0,
    isSoftwareGl: false,
  });

  useEffect(() => {
    animStateRef.current.wireframe = wireframeMode;
  }, [wireframeMode]);

  useEffect(() => {
    animStateRef.current.speed = rotationSpeed;
  }, [rotationSpeed]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // 1. Detect software WebGL
    const isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();
    animStateRef.current.isSoftwareGl = isSoftwareGl;

    // 2. Initialize Three.js scene
    const scene = new THREE.Scene();

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 580;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0.5, 6.2);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.appendChild(renderer.domElement);

    // 3. Lighting Rig
    // Hemisphere light: warm top sky fill, cool subtle bounce
    const hemiLight = new THREE.HemisphereLight(0xfff7ed, 0xe2e8f0, 1.2);
    scene.add(hemiLight);

    // Warm Key Light (Electric Orange / Gold highlight)
    const keyLight = new THREE.DirectionalLight(0xff5500, 2.5);
    keyLight.position.set(4, 5, 4);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.width = 1024;
      keyLight.shadow.mapSize.height = 1024;
      keyLight.shadow.bias = -0.0005;
    }
    scene.add(keyLight);

    // Cool Rim Light
    const rimLight = new THREE.DirectionalLight(0x60a5fa, 1.5);
    rimLight.position.set(-4, 3, -3);
    scene.add(rimLight);

    // Ambient light
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);

    // 4. Procedural LAMPAYA Central Subject (Composite 3-12 part THREE.Group)
    const masterGroup = new THREE.Group();
    scene.add(masterGroup);

    // Part 1: Central Luminous Icosahedron Core (The "Light / Path / Maya" Beacon)
    const coreGeometry = new THREE.IcosahedronGeometry(1.05, 0);
    const coreMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xff5500,
      emissive: 0xff3b00,
      emissiveIntensity: 0.35,
      metalness: 0.85,
      roughness: 0.15,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
      wireframe: false,
    });
    const coreMesh = new THREE.Mesh(coreGeometry, coreMaterial);
    masterGroup.add(coreMesh);

    // Inner glowing sphere inside core
    const innerLightSphereGeo = new THREE.SphereGeometry(0.55, 24, 24);
    const innerLightMat = new THREE.MeshBasicMaterial({
      color: 0xffaa00,
      wireframe: false,
    });
    const innerLightMesh = new THREE.Mesh(innerLightSphereGeo, innerLightMat);
    coreMesh.add(innerLightMesh);

    // Part 2: Inner Faceted Crystal Cage (Subtle silver chrome)
    const cageGeo = new THREE.OctahedronGeometry(1.4, 0);
    const cageMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.95,
      roughness: 0.1,
      wireframe: true,
    });
    const cageMesh = new THREE.Mesh(cageGeo, cageMat);
    masterGroup.add(cageMesh);

    // Part 3 & 4: Dual Outer Gyroscopic Orbital Rings
    const ring1Geo = new THREE.TorusGeometry(1.85, 0.045, 16, 100);
    const ring1Mat = new THREE.MeshStandardMaterial({
      color: 0xff6a00,
      metalness: 0.9,
      roughness: 0.2,
    });
    const ring1Mesh = new THREE.Mesh(ring1Geo, ring1Mat);
    ring1Mesh.rotation.x = Math.PI / 3;
    masterGroup.add(ring1Mesh);

    const ring2Geo = new THREE.TorusGeometry(2.15, 0.035, 16, 100);
    const ring2Mat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      metalness: 0.95,
      roughness: 0.15,
    });
    const ring2Mesh = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2Mesh.rotation.y = Math.PI / 4;
    masterGroup.add(ring2Mesh);

    // Part 5: Floating Creative Screen Windows (Curved procedural cards)
    const cardGroup = new THREE.Group();
    masterGroup.add(cardGroup);

    const cardGeo = new THREE.BoxGeometry(0.7, 0.45, 0.02);
    const cardColors = [0xffffff, 0xf8fafc, 0xffedd5];

    const screenCards: THREE.Mesh[] = [];
    for (let i = 0; i < 3; i++) {
      const angle = (i * Math.PI * 2) / 3;
      const cardMat = new THREE.MeshStandardMaterial({
        color: cardColors[i],
        metalness: 0.4,
        roughness: 0.3,
      });
      const card = new THREE.Mesh(cardGeo, cardMat);
      card.position.set(Math.cos(angle) * 2.4, Math.sin(angle * 2) * 0.4, Math.sin(angle) * 2.4);
      card.lookAt(0, 0, 0);
      cardGroup.add(card);
      screenCards.push(card);
    }

    // Part 6: Floating Satellites / Crystal Orbs
    const orbGeo = new THREE.SphereGeometry(0.12, 16, 16);
    const orbMat = new THREE.MeshPhysicalMaterial({
      color: 0xff6a00,
      emissive: 0xff5500,
      emissiveIntensity: 0.4,
      metalness: 0.9,
      roughness: 0.1,
    });
    const satelliteOrbs: THREE.Mesh[] = [];
    for (let i = 0; i < 6; i++) {
      const orb = new THREE.Mesh(orbGeo, orbMat);
      orb.position.set(
        (Math.random() - 0.5) * 4.5,
        (Math.random() - 0.5) * 3,
        (Math.random() - 0.5) * 4.5
      );
      masterGroup.add(orb);
      satelliteOrbs.push(orb);
    }

    // Part 7: Swirling Particle Light Constellation
    const particleCount = 180;
    const particleGeometry = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);
    const particleScales = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      const radius = 1.8 + Math.random() * 2.8;
      const theta = Math.random() * Math.PI * 2;
      const phi = (Math.random() - 0.5) * Math.PI;

      particlePositions[i * 3] = radius * Math.cos(theta) * Math.cos(phi);
      particlePositions[i * 3 + 1] = radius * Math.sin(phi);
      particlePositions[i * 3 + 2] = radius * Math.sin(theta) * Math.cos(phi);
      particleScales[i] = Math.random() * 0.05 + 0.02;
    }

    particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    const particleMaterial = new THREE.PointsMaterial({
      color: 0xff7700,
      size: 0.065,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending,
    });
    const particleCloud = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particleCloud);

    // Part 8: Ground Contact Shadow Grounding Plane
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 128;
    shadowCanvas.height = 128;
    const shadowCtx = shadowCanvas.getContext('2d');
    if (shadowCtx) {
      const grad = shadowCtx.createRadialGradient(64, 64, 0, 64, 64, 64);
      grad.addColorStop(0, 'rgba(0, 0, 0, 0.25)');
      grad.addColorStop(0.5, 'rgba(0, 0, 0, 0.08)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      shadowCtx.fillStyle = grad;
      shadowCtx.fillRect(0, 0, 128, 128);
    }
    const shadowTexture = new THREE.CanvasTexture(shadowCanvas);
    const groundShadowGeo = new THREE.PlaneGeometry(4.2, 4.2);
    const groundShadowMat = new THREE.MeshBasicMaterial({
      map: shadowTexture,
      transparent: true,
      opacity: isDark ? 0.4 : 0.6,
      depthWrite: false,
    });
    const groundShadow = new THREE.Mesh(groundShadowGeo, groundShadowMat);
    groundShadow.rotation.x = -Math.PI / 2;
    groundShadow.position.y = -2.1;
    scene.add(groundShadow);

    // 5. Mouse Interaction Listeners
    const handlePointerMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      animStateRef.current.pointerX = x;
      animStateRef.current.pointerY = y;

      if (animStateRef.current.isDragging) {
        const deltaX = e.clientX - animStateRef.current.prevMouseX;
        const deltaY = e.clientY - animStateRef.current.prevMouseY;
        animStateRef.current.dragRotY += deltaX * 0.008;
        animStateRef.current.dragRotX += deltaY * 0.008;
        animStateRef.current.prevMouseX = e.clientX;
        animStateRef.current.prevMouseY = e.clientY;
      }
    };

    const handleMouseDown = (e: MouseEvent) => {
      animStateRef.current.isDragging = true;
      animStateRef.current.prevMouseX = e.clientX;
      animStateRef.current.prevMouseY = e.clientY;
    };

    const handleMouseUp = () => {
      animStateRef.current.isDragging = false;
    };

    const handleResize = () => {
      if (!container) return;
      const newWidth = container.clientWidth;
      const newHeight = container.clientHeight;
      camera.aspect = newWidth / newHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, newHeight);
    };

    window.addEventListener('resize', handleResize);
    container.addEventListener('mousemove', handlePointerMove);
    container.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);

    // 6. Animation Loop (with Software WebGL pacing if required)
    let animationFrameId: number;
    let clock = new THREE.Clock();

    const renderTick = () => {
      const delta = clock.getDelta();
      const time = clock.getElapsedTime();
      const speed = animStateRef.current.speed;

      // Update wireframe states if requested
      coreMaterial.wireframe = animStateRef.current.wireframe;

      // Smooth exponential damping to mouse position
      const targetX = animStateRef.current.pointerY * 0.35 + animStateRef.current.dragRotX;
      const targetY = animStateRef.current.pointerX * 0.6 + animStateRef.current.dragRotY;

      masterGroup.rotation.x = THREE.MathUtils.damp(masterGroup.rotation.x, targetX, 4, delta);
      masterGroup.rotation.y = THREE.MathUtils.damp(masterGroup.rotation.y, targetY + time * 0.25 * speed, 3, delta);

      // Rotate individual components
      coreMesh.rotation.x += 0.4 * delta * speed;
      coreMesh.rotation.y += 0.6 * delta * speed;

      cageMesh.rotation.x -= 0.3 * delta * speed;
      cageMesh.rotation.z += 0.2 * delta * speed;

      ring1Mesh.rotation.z += 0.5 * delta * speed;
      ring2Mesh.rotation.x -= 0.4 * delta * speed;

      // Pulse floating screen cards gently
      cardGroup.rotation.y = -time * 0.15 * speed;
      screenCards.forEach((card, idx) => {
        card.position.y = Math.sin(time * 1.5 + idx * 1.8) * 0.18;
      });

      // Pulse satellite orbs
      satelliteOrbs.forEach((orb, i) => {
        orb.position.y += Math.sin(time * 2 + i) * 0.003;
      });

      // Swirl constellation
      particleCloud.rotation.y = time * 0.08 * speed;
      particleCloud.rotation.x = Math.sin(time * 0.05) * 0.1;

      // Render scene
      renderer.render(scene, camera);

      if (animStateRef.current.isSoftwareGl) {
        // Safe paced tick for software WebGL
        animationFrameId = window.setTimeout(renderTick, 35);
      } else {
        animationFrameId = requestAnimationFrame(renderTick);
      }
    };

    renderTick();

    // 7. Cleanup on unmount
    return () => {
      window.removeEventListener('resize', handleResize);
      container.removeEventListener('mousemove', handlePointerMove);
      container.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      cancelAnimationFrame(animationFrameId);
      clearTimeout(animationFrameId);

      // Dispose Three.js objects
      coreGeometry.dispose();
      coreMaterial.dispose();
      innerLightSphereGeo.dispose();
      innerLightMat.dispose();
      cageGeo.dispose();
      cageMat.dispose();
      ring1Geo.dispose();
      ring1Mat.dispose();
      ring2Geo.dispose();
      ring2Mat.dispose();
      cardGeo.dispose();
      screenCards.forEach(c => (c.material as THREE.Material).dispose());
      orbGeo.dispose();
      orbMat.dispose();
      particleGeometry.dispose();
      particleMaterial.dispose();
      groundShadowGeo.dispose();
      groundShadowMat.dispose();
      shadowTexture.dispose();
      renderer.dispose();

      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [isDark]);

  const handleResetOrientation = () => {
    animStateRef.current.dragRotX = 0;
    animStateRef.current.dragRotY = 0;
  };

  return (
    <div 
      className="relative w-full h-[540px] md:h-[620px] rounded-3xl overflow-hidden select-none cursor-grab active:cursor-grabbing"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Three.js canvas mount container */}
      <div ref={mountRef} className="w-full h-full" />

      {/* Subtle ambient lighting vignette (Non-blocking) */}
      <div className="absolute inset-0 pointer-events-none bg-radial from-transparent via-transparent to-orange-500/5" />

      {/* Floating 3D Interaction Helper Hint */}
      <div className={`absolute top-4 left-4 transition-opacity duration-300 pointer-events-none ${isHovered ? 'opacity-90' : 'opacity-60'}`}>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-slate-200/80 dark:border-slate-800 text-[11px] font-medium text-slate-700 dark:text-slate-300 shadow-xs">
          <Sparkles className="w-3.5 h-3.5 text-orange-500" />
          <span>Interactive 3D Core · Drag to rotate · Move cursor to tilt</span>
        </div>
      </div>

      {/* Collapsible Unified Bottom Control Dock (Follows Section 5 of Three.js skill) */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 max-w-[94vw] w-auto">
        <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-white/85 dark:bg-slate-900/85 backdrop-blur-md border border-slate-200/80 dark:border-slate-800 shadow-md">
          {/* Wireframe / Solid toggle */}
          <button
            onClick={() => setWireframeMode(!wireframeMode)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
              wireframeMode 
                ? 'bg-orange-500 text-white shadow-xs' 
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
            title="Toggle Wireframe Architecture"
          >
            <Layers className="w-3.5 h-3.5" />
            <span className="whitespace-nowrap">Wireframe</span>
          </button>

          {/* Speed multiplier toggle */}
          <button
            onClick={() => setRotationSpeed(speed => (speed === 1 ? 1.8 : speed === 1.8 ? 0.4 : 1))}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
            title="Cycle rotation speed"
          >
            <RotateCw className="w-3.5 h-3.5 text-orange-500" />
            <span className="whitespace-nowrap">{rotationSpeed === 1 ? '1x Speed' : rotationSpeed > 1 ? 'Fast' : 'Slow'}</span>
          </button>

          {/* Reset position button */}
          <button
            onClick={handleResetOrientation}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
            title="Center 3D View"
          >
            <Eye className="w-3.5 h-3.5 text-slate-500" />
            <span className="whitespace-nowrap">Center View</span>
          </button>
        </div>
      </div>
    </div>
  );
};
