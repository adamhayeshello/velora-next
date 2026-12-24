"use client";

import { useEffect, useRef } from "react";

interface ThreeMistProps {
  className?: string;
  /** 0–1, affects particle opacity and drift speed. */
  intensity?: number;
}

/**
 * Golden particle mist with slow glow rings, rendered with Three.js.
 * Client-only: three is dynamically imported inside the effect, so this is
 * safe to render during SSR and to load via next/dynamic. Renders nothing
 * (an empty, aria-hidden layer) when the user prefers reduced motion or
 * WebGL is unavailable.
 */
export default function ThreeMist({ className = "", intensity = 0.6 }: ThreeMistProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const intensityRef = useRef(intensity);

  useEffect(() => {
    intensityRef.current = Math.min(1, Math.max(0, intensity));
  }, [intensity]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let cancelled = false;
    let cleanup: (() => void) | null = null;

    (async () => {
      let THREE: typeof import("three");
      try {
        THREE = await import("three");
      } catch {
        return; // library failed to load — render nothing
      }
      if (cancelled || !hostRef.current) return;

      let renderer: import("three").WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
      } catch {
        return; // WebGL unavailable — render nothing
      }

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
      camera.position.set(0, 0, 7);

      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
      renderer.setClearColor(0x000000, 0);
      const canvas = renderer.domElement;
      canvas.style.display = "block";
      canvas.style.width = "100%";
      canvas.style.height = "100%";
      host.appendChild(canvas);

      /* ---- golden particle mist (~700 points, additive) ---- */
      const COUNT = 700;
      const positions = new Float32Array(COUNT * 3);
      for (let i = 0; i < COUNT; i++) {
        // Soft disc distribution, denser toward the centre.
        const radius = Math.pow(Math.random(), 0.6) * 4.4;
        const angle = Math.random() * Math.PI * 2;
        positions[i * 3] = Math.cos(angle) * radius;
        positions[i * 3 + 1] = Math.sin(angle) * radius * 0.72;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 2.4;
      }
      const particleGeo = new THREE.BufferGeometry();
      particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      const particleMat = new THREE.PointsMaterial({
        color: 0xc9974f,
        size: 0.045,
        transparent: true,
        opacity: 0.55,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        sizeAttenuation: true,
      });
      const mist = new THREE.Points(particleGeo, particleMat);
      scene.add(mist);

      /* ---- glow rings ---- */
      const rings: import("three").Mesh[] = [];
      const ringSpecs = [
        { radius: 2.15, tube: 0.012, tiltX: 1.18, tiltY: 0.25, opacity: 0.34, speed: 0.1 },
        { radius: 2.75, tube: 0.01, tiltX: 1.32, tiltY: -0.35, opacity: 0.22, speed: -0.07 },
        { radius: 1.55, tube: 0.014, tiltX: 1.02, tiltY: 0.55, opacity: 0.28, speed: 0.14 },
      ];
      for (const spec of ringSpecs) {
        const geo = new THREE.TorusGeometry(spec.radius, spec.tube, 8, 160);
        const mat = new THREE.MeshBasicMaterial({
          color: 0xb98a44,
          transparent: true,
          opacity: spec.opacity,
          wireframe: true,
          depthWrite: false,
        });
        const ring = new THREE.Mesh(geo, mat);
        ring.rotation.set(spec.tiltX, spec.tiltY, 0);
        ring.userData = { baseOpacity: spec.opacity, speed: spec.speed, tiltX: spec.tiltX };
        scene.add(ring);
        rings.push(ring);
      }

      /* ---- sizing ---- */
      const resize = () => {
        const w = host.clientWidth || 1;
        const h = host.clientHeight || 1;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      resize();
      const resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(host);

      /* ---- mouse parallax ---- */
      const pointer = { x: 0, y: 0 };
      const onPointerMove = (e: PointerEvent) => {
        pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
        pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
      };
      window.addEventListener("pointermove", onPointerMove, { passive: true });

      /* ---- pause when offscreen ---- */
      let visible = true;
      const io = new IntersectionObserver(
        (entries) => {
          visible = entries[0]?.isIntersecting ?? true;
        },
        { threshold: 0.02 },
      );
      io.observe(host);

      /* ---- animation loop ---- */
      let raf = 0;
      let last = performance.now();
      let elapsed = 0;
      const camTarget = { x: 0, y: 0 };

      const tick = (now: number) => {
        raf = requestAnimationFrame(tick);
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        if (!visible) return;

        const level = intensityRef.current;
        elapsed += dt * (0.45 + level * 0.9);

        particleMat.opacity = 0.16 + level * 0.58;
        mist.rotation.z = elapsed * 0.028;
        mist.rotation.y = Math.sin(elapsed * 0.16) * 0.14;
        mist.position.y = Math.sin(elapsed * 0.35) * 0.12;

        for (const ring of rings) {
          const mat = ring.material as import("three").MeshBasicMaterial;
          mat.opacity = (ring.userData.baseOpacity as number) * (0.35 + level * 0.85);
          ring.rotation.z += dt * (ring.userData.speed as number) * (0.4 + level);
          ring.rotation.x =
            (ring.userData.tiltX as number) + Math.sin(elapsed * 0.22 + ring.position.x) * 0.05;
        }

        camTarget.x += (pointer.x * 0.55 - camTarget.x) * 0.045;
        camTarget.y += (-pointer.y * 0.38 - camTarget.y) * 0.045;
        camera.position.x = camTarget.x;
        camera.position.y = camTarget.y;
        camera.lookAt(0, 0, 0);

        renderer.render(scene, camera);
      };
      raf = requestAnimationFrame(tick);

      cleanup = () => {
        cancelAnimationFrame(raf);
        io.disconnect();
        resizeObserver.disconnect();
        window.removeEventListener("pointermove", onPointerMove);
        particleGeo.dispose();
        particleMat.dispose();
        for (const ring of rings) {
          ring.geometry.dispose();
          (ring.material as import("three").Material).dispose();
        }
        scene.clear();
        renderer.dispose();
        renderer.forceContextLoss();
        canvas.remove();
      };
    })();

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, []);

  return <div ref={hostRef} aria-hidden="true" className={className} />;
}
