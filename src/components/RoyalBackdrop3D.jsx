import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

export default function RoyalBackdrop3D() {
  const containerRef = useRef(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    let renderer;
    let animationFrameId;

    try {
      const scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2(0x050814, 0.032);

      const camera = new THREE.PerspectiveCamera(
        58,
        window.innerWidth / window.innerHeight,
        0.1,
        140
      );
      camera.position.set(0, 5.8, 18);
      camera.lookAt(0, 0, 0);

      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setClearColor(0x050814, 0);
      container.appendChild(renderer.domElement);

      // 1. Flowing Royal Wave Mesh (Midnight Sapphire + Gold Wire Crest)
      const waveGeo = new THREE.PlaneGeometry(54, 34, 68, 42);
      waveGeo.rotateX(-Math.PI / 2.25);

      const waveMat = new THREE.MeshBasicMaterial({
        color: 0x1d4ed8,
        wireframe: true,
        transparent: true,
        opacity: 0.16,
      });
      const waveMesh = new THREE.Mesh(waveGeo, waveMat);
      waveMesh.position.set(0, -4.6, -4);
      scene.add(waveMesh);

      const goldWaveGeo = new THREE.PlaneGeometry(54, 34, 34, 22);
      goldWaveGeo.rotateX(-Math.PI / 2.25);
      const goldWaveMat = new THREE.MeshBasicMaterial({
        color: 0xd4af37,
        wireframe: true,
        transparent: true,
        opacity: 0.075,
      });
      const goldWaveMesh = new THREE.Mesh(goldWaveGeo, goldWaveMat);
      goldWaveMesh.position.set(0, -4.52, -4);
      scene.add(goldWaveMesh);

      // Store original Z/Y base coordinates for wave animation
      const wavePos = waveGeo.attributes.position;
      const baseWaveY = new Float32Array(wavePos.count);
      for (let i = 0; i < wavePos.count; i += 1) {
        baseWaveY[i] = wavePos.getY(i);
      }

      const goldPos = goldWaveGeo.attributes.position;
      const baseGoldY = new Float32Array(goldPos.count);
      for (let i = 0; i < goldPos.count; i += 1) {
        baseGoldY[i] = goldPos.getY(i);
      }

      // 2. Glowing Ambient Royal Gold & Sapphire Particles
      const createParticleLayer = (count, colorHex, size, spreadY, opacity) => {
        const geo = new THREE.BufferGeometry();
        const positions = new Float32Array(count * 3);
        const speeds = new Float32Array(count);

        for (let i = 0; i < count; i += 1) {
          positions[i * 3] = (Math.random() - 0.5) * 44;
          positions[i * 3 + 1] = (Math.random() - 0.5) * spreadY + 2;
          positions[i * 3 + 2] = (Math.random() - 0.5) * 28 - 2;
          speeds[i] = 0.25 + Math.random() * 0.65;
        }

        geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        const mat = new THREE.PointsMaterial({
          color: colorHex,
          size,
          transparent: true,
          opacity,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });

        return { points: new THREE.Points(geo, mat), geo, speeds };
      };

      const goldParticles = createParticleLayer(140, 0xf3d37a, 0.14, 18, 0.72);
      const sapphireParticles = createParticleLayer(190, 0x60a5fa, 0.11, 20, 0.55);
      scene.add(goldParticles.points);
      scene.add(sapphireParticles.points);

      const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
      const onPointerMove = (e) => {
        pointer.targetX = (e.clientX / window.innerWidth - 0.5) * 2;
        pointer.targetY = (e.clientY / window.innerHeight - 0.5) * 2;
      };
      window.addEventListener('pointermove', onPointerMove, { passive: true });

      const onResize = () => {
        if (!renderer) return;
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
      };
      window.addEventListener('resize', onResize);

      const clock = new THREE.Clock();

      const animate = () => {
        animationFrameId = requestAnimationFrame(animate);
        const t = clock.getElapsedTime();

        // Smooth camera parallax
        pointer.x += (pointer.targetX - pointer.x) * 0.04;
        pointer.y += (pointer.targetY - pointer.y) * 0.04;
        camera.position.x = pointer.x * 1.4;
        camera.position.y = 5.8 - pointer.y * 0.7;
        camera.lookAt(0, -0.5, 0);

        // Animate sapphire wave mesh
        for (let i = 0; i < wavePos.count; i += 1) {
          const x = wavePos.getX(i);
          const z = wavePos.getZ(i);
          const wave =
            Math.sin(x * 0.22 + t * 0.85) * 0.68 +
            Math.cos(z * 0.28 + t * 0.65) * 0.52;
          wavePos.setY(i, baseWaveY[i] + wave);
        }
        wavePos.needsUpdate = true;

        // Animate gold crest mesh
        for (let i = 0; i < goldPos.count; i += 1) {
          const x = goldPos.getX(i);
          const z = goldPos.getZ(i);
          const wave =
            Math.sin(x * 0.22 + t * 0.85 + 0.35) * 0.68 +
            Math.cos(z * 0.28 + t * 0.65 + 0.35) * 0.52;
          goldPos.setY(i, baseGoldY[i] + wave);
        }
        goldPos.needsUpdate = true;

        // Drift luminous particles gently upward
        const updateParticles = (layer, driftSpeed) => {
          const attr = layer.geo.attributes.position;
          for (let i = 0; i < attr.count; i += 1) {
            let y = attr.getY(i) + layer.speeds[i] * driftSpeed;
            if (y > 12) y = -8;
            attr.setY(i, y);
          }
          attr.needsUpdate = true;
          layer.points.rotation.y = t * 0.02;
        };

        updateParticles(goldParticles, 0.008);
        updateParticles(sapphireParticles, 0.006);

        renderer.render(scene, camera);
      };

      animate();

      return () => {
        cancelAnimationFrame(animationFrameId);
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('resize', onResize);
        waveGeo.dispose();
        waveMat.dispose();
        goldWaveGeo.dispose();
        goldWaveMat.dispose();
        goldParticles.geo.dispose();
        sapphireParticles.geo.dispose();
        renderer.dispose();
        if (renderer.domElement && renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      };
    } catch {
      setWebglFailed(true);
      return undefined;
    }
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#050814]">
      {/* Deep Royal Ambient Radial Gradients */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 18% 15%, rgba(37, 99, 235, 0.22) 0%, transparent 45%), radial-gradient(circle at 82% 20%, rgba(212, 175, 55, 0.14) 0%, transparent 42%), radial-gradient(circle at 50% 90%, rgba(13, 27, 72, 0.72) 0%, rgba(5, 8, 20, 0.96) 72%)',
        }}
      />
      {!webglFailed && <div ref={containerRef} className="absolute inset-0" />}
    </div>
  );
}
