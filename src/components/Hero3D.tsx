import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

/**
 * Interactive Three.js hero: a glowing torus-knot "booking orb" wrapped in a
 * particle network, with mouse parallax. Performance safeguards:
 * - capped pixel ratio, pauses when off-screen or tab hidden
 * - static single frame when prefers-reduced-motion
 * - CSS gradient fallback when WebGL is unavailable
 */
export default function Hero3D() {
  const mountRef = useRef<HTMLDivElement>(null);
  const [fallback] = useState(() => {
    try {
      const canvas = document.createElement('canvas');
      return !(canvas.getContext('webgl2') || canvas.getContext('webgl'));
    } catch {
      return true;
    }
  });

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (fallback) return;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.set(0, 0, 7.2);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    mount.appendChild(renderer.domElement);
    renderer.domElement.setAttribute('aria-hidden', 'true');

    const group = new THREE.Group();
    scene.add(group);

    const knot = new THREE.Mesh(
      new THREE.TorusKnotGeometry(1.35, 0.42, 220, 36),
      new THREE.MeshStandardMaterial({
        color: 0x7c5cff,
        metalness: 0.85,
        roughness: 0.18,
        emissive: 0x1a0b4d,
      }),
    );
    group.add(knot);

    const wire = new THREE.Mesh(
      new THREE.IcosahedronGeometry(2.35, 1),
      new THREE.MeshBasicMaterial({ color: 0x00d4ff, wireframe: true, transparent: true, opacity: 0.16 }),
    );
    group.add(wire);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(2.7, 0.015, 8, 160),
      new THREE.MeshBasicMaterial({ color: 0x00ffa3, transparent: true, opacity: 0.55 }),
    );
    ring.rotation.x = Math.PI / 2.4;
    group.add(ring);

    // Particle network
    const count = 420;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 2.6 + Math.random() * 2.4;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particles = new THREE.Points(
      particleGeo,
      new THREE.PointsMaterial({ color: 0x9fd8ff, size: 0.035, transparent: true, opacity: 0.85 }),
    );
    group.add(particles);

    scene.add(new THREE.AmbientLight(0x8899ff, 0.7));
    const key = new THREE.PointLight(0x00d4ff, 60);
    key.position.set(4, 3, 5);
    scene.add(key);
    const rim = new THREE.PointLight(0xff5ca8, 45);
    rim.position.set(-5, -2, 3);
    scene.add(rim);
    const fill = new THREE.PointLight(0x00ffa3, 25);
    fill.position.set(0, -4, 4);
    scene.add(fill);

    const resize = () => {
      const w = mount.clientWidth || 480;
      const h = mount.clientHeight || 420;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(mount);

    let targetX = 0;
    let targetY = 0;
    const onPointer = (e: PointerEvent) => {
      const rect = mount.getBoundingClientRect();
      targetY = ((e.clientX - rect.left) / rect.width - 0.5) * 0.9;
      targetX = ((e.clientY - rect.top) / rect.height - 0.5) * 0.6;
    };
    mount.addEventListener('pointermove', onPointer);

    let raf = 0;
    let visible = true;
    const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
    io.observe(mount);

    const clock = new THREE.Clock();
    const render = () => {
      const t = clock.getElapsedTime();
      knot.rotation.x = t * 0.22;
      knot.rotation.y = t * 0.3;
      wire.rotation.y = -t * 0.08;
      wire.rotation.z = t * 0.05;
      ring.rotation.z = t * 0.18;
      particles.rotation.y = t * 0.045;
      group.position.y = Math.sin(t * 0.9) * 0.12;
      group.rotation.x += (targetX - group.rotation.x) * 0.045;
      group.rotation.y += (targetY - group.rotation.y) * 0.045;
      renderer.render(scene, camera);
    };

    if (reduced) {
      render(); // single static frame
    } else {
      const loop = () => {
        raf = requestAnimationFrame(loop);
        if (visible && !document.hidden) render();
      };
      loop();
    }

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      mount.removeEventListener('pointermove', onPointer);
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
          obj.geometry.dispose();
          (obj.material as THREE.Material).dispose();
        }
      });
      renderer.dispose();
      mount.removeChild(renderer.domElement);
    };
  }, [fallback]);

  if (fallback) {
    return <div className="hero3d hero3d--fallback" role="img" aria-label="Abstrakte leuchtende Buchungskugel" />;
  }
  return <div className="hero3d" ref={mountRef} role="img" aria-label="Interaktive 3D-Buchungskugel. Bewegen Sie den Zeiger, um sie zu neigen." />;
}
