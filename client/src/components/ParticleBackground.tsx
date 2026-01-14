import { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface ParticleBackgroundProps {
  className?: string;
}

export default function ParticleBackground({ className }: ParticleBackgroundProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mouseRef = useRef({ x: 0, y: 0 });
  const targetMouseRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    // Scene setup
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
    camera.position.z = 50;

    const renderer = new THREE.WebGLRenderer({ 
      antialias: true, 
      alpha: true,
      powerPreference: 'high-performance'
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // Particle count - optimized for performance while maintaining visual impact
    const particleCount = 150000;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const sizes = new Float32Array(particleCount);
    const velocities = new Float32Array(particleCount * 3);

    // Color palette - deep space colors
    const colorPalette = [
      new THREE.Color(0x1a237e), // Deep blue
      new THREE.Color(0x0d47a1), // Blue
      new THREE.Color(0x1565c0), // Light blue
      new THREE.Color(0x4527a0), // Deep purple
      new THREE.Color(0x6a1b9a), // Purple
      new THREE.Color(0x00838f), // Cyan
      new THREE.Color(0x00695c), // Teal
    ];

    // Mathematical curve functions
    const curves = {
      // Koch-like spiral
      koch: (t: number, scale: number) => ({
        x: Math.cos(t * 6) * scale * (1 + 0.3 * Math.sin(t * 18)),
        y: Math.sin(t * 6) * scale * (1 + 0.3 * Math.cos(t * 18)),
        z: Math.sin(t * 3) * scale * 0.5
      }),
      // Heart curve (cardioid)
      heart: (t: number, scale: number) => ({
        x: scale * 16 * Math.pow(Math.sin(t), 3) * 0.1,
        y: scale * (13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t)) * 0.1,
        z: Math.sin(t * 2) * scale * 0.3
      }),
      // Butterfly curve
      butterfly: (t: number, scale: number) => {
        const exp = Math.exp(Math.cos(t)) - 2 * Math.cos(4*t) - Math.pow(Math.sin(t/12), 5);
        return {
          x: Math.sin(t) * exp * scale * 0.3,
          y: Math.cos(t) * exp * scale * 0.3,
          z: Math.sin(t * 0.5) * scale * 0.2
        };
      },
      // Archimedean spiral
      archimedes: (t: number, scale: number) => ({
        x: t * Math.cos(t * 4) * scale * 0.02,
        y: t * Math.sin(t * 4) * scale * 0.02,
        z: Math.sin(t * 0.1) * scale * 0.3
      }),
      // Rose curve
      rose: (t: number, scale: number) => {
        const k = 5;
        const r = Math.cos(k * t);
        return {
          x: r * Math.cos(t) * scale,
          y: r * Math.sin(t) * scale,
          z: Math.sin(t * 2) * scale * 0.2
        };
      },
      // Lemniscate (figure-8)
      lemniscate: (t: number, scale: number) => ({
        x: scale * Math.cos(t) / (1 + Math.sin(t) * Math.sin(t)),
        y: scale * Math.sin(t) * Math.cos(t) / (1 + Math.sin(t) * Math.sin(t)),
        z: Math.sin(t * 3) * scale * 0.2
      }),
      // Vortex/Galaxy spiral
      vortex: (t: number, scale: number) => {
        const arm = Math.floor(Math.random() * 3);
        const armOffset = (arm * Math.PI * 2) / 3;
        const r = t * 0.5;
        const theta = t * 2 + armOffset;
        return {
          x: r * Math.cos(theta) * scale * 0.3,
          y: r * Math.sin(theta) * scale * 0.3,
          z: (Math.random() - 0.5) * scale * 0.1 * Math.exp(-t * 0.1)
        };
      }
    };

    const curveNames = Object.keys(curves) as (keyof typeof curves)[];
    let currentCurveIndex = 0;
    let transitionProgress = 1;
    let lastCurveIndex = 0;

    // Initialize particles
    for (let i = 0; i < particleCount; i++) {
      const t = (i / particleCount) * Math.PI * 20;
      const curve = curves[curveNames[currentCurveIndex]];
      const pos = curve(t, 20);
      
      // Add some randomness for depth
      positions[i * 3] = pos.x + (Math.random() - 0.5) * 2;
      positions[i * 3 + 1] = pos.y + (Math.random() - 0.5) * 2;
      positions[i * 3 + 2] = pos.z + (Math.random() - 0.5) * 2;

      // Random velocities for organic movement
      velocities[i * 3] = (Math.random() - 0.5) * 0.02;
      velocities[i * 3 + 1] = (Math.random() - 0.5) * 0.02;
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.02;

      // Color based on position
      const color = colorPalette[Math.floor(Math.random() * colorPalette.length)];
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;

      sizes[i] = Math.random() * 1.5 + 0.5;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    // Custom shader material for glow effect
    const material = new THREE.ShaderMaterial({
      uniforms: {
        time: { value: 0 },
        mouseX: { value: 0 },
        mouseY: { value: 0 },
      },
      vertexShader: `
        attribute float size;
        attribute vec3 color;
        varying vec3 vColor;
        varying float vAlpha;
        uniform float time;
        uniform float mouseX;
        uniform float mouseY;
        
        void main() {
          vColor = color;
          
          vec3 pos = position;
          
          // Mouse influence
          float mouseInfluence = 0.3;
          pos.x += mouseX * mouseInfluence * (1.0 - length(position) / 50.0);
          pos.y += mouseY * mouseInfluence * (1.0 - length(position) / 50.0);
          
          // Organic wave motion
          pos.x += sin(time * 0.5 + position.y * 0.1) * 0.5;
          pos.y += cos(time * 0.3 + position.x * 0.1) * 0.5;
          pos.z += sin(time * 0.4 + position.x * 0.05 + position.y * 0.05) * 0.3;
          
          vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
          
          // Distance-based alpha
          float dist = length(mvPosition.xyz);
          vAlpha = smoothstep(100.0, 20.0, dist) * 0.8;
          
          gl_PointSize = size * (50.0 / -mvPosition.z);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        varying float vAlpha;
        
        void main() {
          // Circular point with soft edge (glow effect)
          vec2 center = gl_PointCoord - vec2(0.5);
          float dist = length(center);
          
          if (dist > 0.5) discard;
          
          // Soft glow
          float alpha = smoothstep(0.5, 0.0, dist) * vAlpha;
          
          // Add slight bloom
          vec3 glowColor = vColor * 1.5;
          
          gl_FragColor = vec4(glowColor, alpha);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const particles = new THREE.Points(geometry, material);
    particles.position.y = 5; // Move particles up slightly
    scene.add(particles);

    // Mouse movement handler
    const handleMouseMove = (event: MouseEvent) => {
      targetMouseRef.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      targetMouseRef.current.y = -(event.clientY / window.innerHeight) * 2 + 1;
    };

    window.addEventListener('mousemove', handleMouseMove);

    // Curve transition timer
    let curveTransitionTimer = 0;
    const curveTransitionInterval = 8000; // 8 seconds per curve

    // Animation loop
    let animationId: number;
    const clock = new THREE.Clock();

    const animate = () => {
      animationId = requestAnimationFrame(animate);
      
      const delta = clock.getDelta();
      const elapsed = clock.getElapsedTime();

      // Smooth mouse following
      mouseRef.current.x += (targetMouseRef.current.x - mouseRef.current.x) * 0.05;
      mouseRef.current.y += (targetMouseRef.current.y - mouseRef.current.y) * 0.05;

      // Update uniforms
      material.uniforms.time.value = elapsed;
      material.uniforms.mouseX.value = mouseRef.current.x * 10;
      material.uniforms.mouseY.value = mouseRef.current.y * 10;

      // Curve transition logic
      curveTransitionTimer += delta * 1000;
      if (curveTransitionTimer > curveTransitionInterval) {
        curveTransitionTimer = 0;
        lastCurveIndex = currentCurveIndex;
        currentCurveIndex = (currentCurveIndex + 1) % curveNames.length;
        transitionProgress = 0;
      }

      // Smooth transition between curves
      if (transitionProgress < 1) {
        transitionProgress += delta * 0.3; // Transition speed
        transitionProgress = Math.min(transitionProgress, 1);

        const positionAttribute = geometry.attributes.position as THREE.BufferAttribute;
        const currentCurve = curves[curveNames[currentCurveIndex]];
        const lastCurve = curves[curveNames[lastCurveIndex]];

        for (let i = 0; i < particleCount; i++) {
          const t = (i / particleCount) * Math.PI * 20;
          
          const lastPos = lastCurve(t, 20);
          const currentPos = currentCurve(t, 20);
          
          // Smooth interpolation with easing
          const ease = transitionProgress * transitionProgress * (3 - 2 * transitionProgress);
          
          positionAttribute.array[i * 3] = lastPos.x + (currentPos.x - lastPos.x) * ease + (Math.random() - 0.5) * (1 - ease) * 0.5;
          positionAttribute.array[i * 3 + 1] = lastPos.y + (currentPos.y - lastPos.y) * ease + (Math.random() - 0.5) * (1 - ease) * 0.5;
          positionAttribute.array[i * 3 + 2] = lastPos.z + (currentPos.z - lastPos.z) * ease + (Math.random() - 0.5) * (1 - ease) * 0.5;
        }
        
        positionAttribute.needsUpdate = true;
      }

      // Rotate particles slowly
      particles.rotation.z += 0.0005;
      particles.rotation.y = mouseRef.current.x * 0.1;
      particles.rotation.x = mouseRef.current.y * 0.1;

      renderer.render(scene, camera);
    };

    animate();

    // Handle resize
    const handleResize = () => {
      const newWidth = container.clientWidth;
      const newHeight = container.clientHeight;
      
      camera.aspect = newWidth / newHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, newHeight);
    };

    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationId);
      container.removeChild(renderer.domElement);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div 
      ref={containerRef} 
      className={`absolute inset-0 ${className || ''}`}
      style={{ 
        background: 'radial-gradient(ellipse at center, #0a0a1a 0%, #050510 50%, #020208 100%)'
      }}
    />
  );
}
