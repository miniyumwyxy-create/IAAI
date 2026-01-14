import { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface ParticleBackgroundProps {
  className?: string;
}

export default function ParticleBackground({ className }: ParticleBackgroundProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mouseRef = useRef({ x: 0, y: 0 });
  const targetMouseRef = useRef({ x: 0, y: 0 });
  const mouseVelocityRef = useRef({ x: 0, y: 0 });
  const lastMouseRef = useRef({ x: 0, y: 0 });
  const isMouseDownRef = useRef(false);
  const clickWaveRef = useRef({ active: false, time: 0, x: 0, y: 0 });

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    // Scene setup
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
    camera.position.z = 60;

    const renderer = new THREE.WebGLRenderer({ 
      antialias: true, 
      alpha: true,
      powerPreference: 'high-performance'
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // ============ PARTICLE SYSTEM ============
    const particleCount = 80000;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const sizes = new Float32Array(particleCount);
    const originalPositions = new Float32Array(particleCount * 3);

    // Premium color palette - deep space with vibrant accents
    const colorPalette = [
      new THREE.Color(0x0066ff), // Electric blue
      new THREE.Color(0x00d4ff), // Cyan
      new THREE.Color(0x7c3aed), // Violet
      new THREE.Color(0xa855f7), // Purple
      new THREE.Color(0x06b6d4), // Teal
      new THREE.Color(0x3b82f6), // Blue
      new THREE.Color(0x8b5cf6), // Indigo
      new THREE.Color(0x14b8a6), // Emerald
    ];

    // Mathematical curve functions - enhanced for more dramatic effects
    const curves = {
      // Neural network pattern
      neural: (t: number, scale: number) => {
        const layers = 5;
        const nodesPerLayer = 8;
        const layer = Math.floor((t / (Math.PI * 20)) * layers);
        const nodeInLayer = (t * nodesPerLayer) % nodesPerLayer;
        return {
          x: (layer - layers / 2) * scale * 0.8,
          y: (nodeInLayer - nodesPerLayer / 2) * scale * 0.4 + Math.sin(t * 3) * scale * 0.2,
          z: Math.sin(t * 2 + layer) * scale * 0.3
        };
      },
      // DNA helix
      dna: (t: number, scale: number) => {
        const strand = Math.floor(t * 2) % 2;
        const offset = strand * Math.PI;
        return {
          x: Math.cos(t * 4 + offset) * scale * 0.5,
          y: t * 0.3 - 15,
          z: Math.sin(t * 4 + offset) * scale * 0.5
        };
      },
      // Galaxy spiral with arms
      galaxy: (t: number, scale: number) => {
        const arms = 4;
        const arm = Math.floor(Math.random() * arms);
        const armOffset = (arm * Math.PI * 2) / arms;
        const r = Math.pow(t * 0.15, 0.8);
        const theta = t * 0.8 + armOffset + r * 0.3;
        const spread = Math.random() * 0.5;
        return {
          x: (r * Math.cos(theta) + spread * Math.cos(theta + Math.PI/2)) * scale * 0.4,
          y: (r * Math.sin(theta) + spread * Math.sin(theta + Math.PI/2)) * scale * 0.4,
          z: (Math.random() - 0.5) * scale * 0.15 * Math.exp(-r * 0.05)
        };
      },
      // Torus knot
      torusKnot: (t: number, scale: number) => {
        const p = 3, q = 2;
        const r = Math.cos(q * t) + 2;
        return {
          x: r * Math.cos(p * t) * scale * 0.35,
          y: r * Math.sin(p * t) * scale * 0.35,
          z: -Math.sin(q * t) * scale * 0.35
        };
      },
      // Cosmic web / filaments
      cosmicWeb: (t: number, scale: number) => {
        const node = Math.floor(t / 2);
        const progress = (t % 2) / 2;
        const angle1 = node * 2.39996; // Golden angle
        const angle2 = (node + 1) * 2.39996;
        const r1 = Math.sqrt(node) * 2;
        const r2 = Math.sqrt(node + 1) * 2;
        return {
          x: (r1 * Math.cos(angle1) * (1 - progress) + r2 * Math.cos(angle2) * progress) * scale * 0.15,
          y: (r1 * Math.sin(angle1) * (1 - progress) + r2 * Math.sin(angle2) * progress) * scale * 0.15,
          z: Math.sin(t * 0.5) * scale * 0.2
        };
      },
      // Quantum field fluctuations
      quantum: (t: number, scale: number) => {
        const wave1 = Math.sin(t * 3) * Math.cos(t * 2);
        const wave2 = Math.cos(t * 4) * Math.sin(t * 1.5);
        return {
          x: wave1 * scale * 0.6 + Math.sin(t * 0.5) * scale * 0.3,
          y: wave2 * scale * 0.6 + Math.cos(t * 0.7) * scale * 0.3,
          z: Math.sin(t * 2.5) * Math.cos(t * 1.8) * scale * 0.4
        };
      },
      // Infinity symbol / Lemniscate
      infinity: (t: number, scale: number) => {
        const a = scale * 0.8;
        return {
          x: a * Math.cos(t) / (1 + Math.sin(t) * Math.sin(t)),
          y: a * Math.sin(t) * Math.cos(t) / (1 + Math.sin(t) * Math.sin(t)),
          z: Math.sin(t * 3) * scale * 0.25
        };
      },
    };

    const curveNames = Object.keys(curves) as (keyof typeof curves)[];
    let currentCurveIndex = 0;
    let transitionProgress = 1;
    let lastCurveIndex = 0;

    // Initialize particles
    for (let i = 0; i < particleCount; i++) {
      const t = (i / particleCount) * Math.PI * 20;
      const curve = curves[curveNames[currentCurveIndex]];
      const pos = curve(t, 25);
      
      positions[i * 3] = pos.x + (Math.random() - 0.5) * 3;
      positions[i * 3 + 1] = pos.y + (Math.random() - 0.5) * 3;
      positions[i * 3 + 2] = pos.z + (Math.random() - 0.5) * 3;

      originalPositions[i * 3] = positions[i * 3];
      originalPositions[i * 3 + 1] = positions[i * 3 + 1];
      originalPositions[i * 3 + 2] = positions[i * 3 + 2];

      const color = colorPalette[Math.floor(Math.random() * colorPalette.length)];
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;

      sizes[i] = Math.random() * 3 + 1.5; // Larger particles
    }

    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particleGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    particleGeometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    // Enhanced shader material with more effects
    const particleMaterial = new THREE.ShaderMaterial({
      uniforms: {
        time: { value: 0 },
        mouseX: { value: 0 },
        mouseY: { value: 0 },
        mouseVelX: { value: 0 },
        mouseVelY: { value: 0 },
        clickWave: { value: 0 },
        clickX: { value: 0 },
        clickY: { value: 0 },
        resolution: { value: new THREE.Vector2(width, height) },
      },
      vertexShader: `
        attribute float size;
        attribute vec3 color;
        varying vec3 vColor;
        varying float vAlpha;
        varying float vGlow;
        uniform float time;
        uniform float mouseX;
        uniform float mouseY;
        uniform float mouseVelX;
        uniform float mouseVelY;
        uniform float clickWave;
        uniform float clickX;
        uniform float clickY;
        
        void main() {
          vColor = color;
          
          vec3 pos = position;
          
          // Calculate distance from mouse in 3D space
          vec2 mousePos = vec2(mouseX * 30.0, mouseY * 30.0);
          float mouseDist = length(pos.xy - mousePos);
          
          // Mouse attraction/repulsion based on velocity
          float mouseSpeed = length(vec2(mouseVelX, mouseVelY));
          float attractionStrength = 8.0 * (1.0 - smoothstep(0.0, 25.0, mouseDist));
          
          // Particles follow mouse with trail effect
          vec2 toMouse = normalize(mousePos - pos.xy);
          pos.x += toMouse.x * attractionStrength * mouseSpeed * 0.5;
          pos.y += toMouse.y * attractionStrength * mouseSpeed * 0.5;
          
          // Swirl effect around mouse
          float swirlAngle = atan(pos.y - mouseY * 30.0, pos.x - mouseX * 30.0);
          float swirlStrength = 3.0 * (1.0 - smoothstep(0.0, 20.0, mouseDist));
          pos.x += cos(swirlAngle + 1.57) * swirlStrength * sin(time * 2.0);
          pos.y += sin(swirlAngle + 1.57) * swirlStrength * sin(time * 2.0);
          
          // Click wave effect
          if (clickWave > 0.0) {
            vec2 clickPos = vec2(clickX * 30.0, clickY * 30.0);
            float clickDist = length(pos.xy - clickPos);
            float waveRadius = clickWave * 50.0;
            float waveWidth = 10.0;
            float waveEffect = exp(-pow(clickDist - waveRadius, 2.0) / (2.0 * waveWidth * waveWidth));
            pos.z += waveEffect * 5.0 * (1.0 - clickWave);
            pos.xy += normalize(pos.xy - clickPos) * waveEffect * 3.0 * (1.0 - clickWave);
          }
          
          // Organic wave motion - more pronounced
          pos.x += sin(time * 0.4 + position.y * 0.08 + position.z * 0.05) * 1.2;
          pos.y += cos(time * 0.3 + position.x * 0.08 + position.z * 0.05) * 1.2;
          pos.z += sin(time * 0.35 + position.x * 0.04 + position.y * 0.04) * 0.8;
          
          // Breathing effect
          float breathe = sin(time * 0.5) * 0.1 + 1.0;
          pos *= breathe;
          
          vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
          
          // Distance-based effects
          float dist = length(mvPosition.xyz);
          vAlpha = smoothstep(120.0, 30.0, dist) * 0.9;
          
          // Glow intensity based on mouse proximity
          vGlow = 1.0 + attractionStrength * 0.5 + mouseSpeed * 0.3;
          
          // Larger point size with mouse influence
          float mouseSize = 1.0 + attractionStrength * 0.3;
          gl_PointSize = size * mouseSize * (60.0 / -mvPosition.z);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        varying float vAlpha;
        varying float vGlow;
        
        void main() {
          vec2 center = gl_PointCoord - vec2(0.5);
          float dist = length(center);
          
          if (dist > 0.5) discard;
          
          // Multi-layer glow effect
          float innerGlow = smoothstep(0.5, 0.0, dist);
          float outerGlow = smoothstep(0.5, 0.2, dist) * 0.5;
          float coreGlow = smoothstep(0.2, 0.0, dist) * 0.8;
          
          float alpha = (innerGlow + outerGlow + coreGlow) * vAlpha;
          
          // Enhanced color with glow
          vec3 glowColor = vColor * vGlow;
          glowColor += vec3(0.1, 0.15, 0.3) * coreGlow; // Blue-ish core
          
          gl_FragColor = vec4(glowColor, alpha);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const particles = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particles);

    // ============ CONNECTION LINES ============
    const lineCount = 3000;
    const linePositions = new Float32Array(lineCount * 6); // 2 points per line
    const lineColors = new Float32Array(lineCount * 6);
    
    const lineGeometry = new THREE.BufferGeometry();
    lineGeometry.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
    lineGeometry.setAttribute('color', new THREE.BufferAttribute(lineColors, 3));

    const lineMaterial = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.4,
      blending: THREE.AdditiveBlending,
      linewidth: 2, // Note: linewidth > 1 only works in some browsers
    });

    const lines = new THREE.LineSegments(lineGeometry, lineMaterial);
    scene.add(lines);

    // ============ GLOW RING EFFECT ============
    const ringGeometry = new THREE.RingGeometry(18, 22, 64);
    const ringMaterial = new THREE.ShaderMaterial({
      uniforms: {
        time: { value: 0 },
        mouseX: { value: 0 },
        mouseY: { value: 0 },
      },
      vertexShader: `
        varying vec2 vUv;
        uniform float time;
        uniform float mouseX;
        uniform float mouseY;
        
        void main() {
          vUv = uv;
          vec3 pos = position;
          
          // Distort ring based on mouse
          float angle = atan(pos.y, pos.x);
          float distortion = sin(angle * 4.0 + time) * 0.5;
          distortion += sin(angle * 2.0 - time * 0.5) * 0.3;
          
          // Mouse influence
          pos.x += mouseX * 2.0;
          pos.y += mouseY * 2.0;
          
          float r = length(pos.xy);
          pos.x = cos(angle) * (r + distortion);
          pos.y = sin(angle) * (r + distortion);
          
          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        }
      `,
      fragmentShader: `
        varying vec2 vUv;
        uniform float time;
        
        void main() {
          float pulse = sin(time * 2.0) * 0.3 + 0.7;
          vec3 color = mix(
            vec3(0.0, 0.4, 1.0),
            vec3(0.5, 0.0, 1.0),
            sin(vUv.x * 6.28 + time) * 0.5 + 0.5
          );
          
          float alpha = 0.15 * pulse;
          gl_FragColor = vec4(color, alpha);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });

    const ring = new THREE.Mesh(ringGeometry, ringMaterial);
    ring.position.z = -5;
    scene.add(ring);

    // ============ FLOATING ORBS ============
    const orbCount = 8;
    const orbs: THREE.Mesh[] = [];
    
    for (let i = 0; i < orbCount; i++) {
      const orbGeometry = new THREE.SphereGeometry(0.8 + Math.random() * 0.5, 32, 32);
      const orbMaterial = new THREE.ShaderMaterial({
        uniforms: {
          time: { value: 0 },
          color1: { value: colorPalette[i % colorPalette.length] },
          color2: { value: colorPalette[(i + 1) % colorPalette.length] },
        },
        vertexShader: `
          varying vec3 vNormal;
          varying vec3 vPosition;
          
          void main() {
            vNormal = normalize(normalMatrix * normal);
            vPosition = position;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform float time;
          uniform vec3 color1;
          uniform vec3 color2;
          varying vec3 vNormal;
          varying vec3 vPosition;
          
          void main() {
            float fresnel = pow(1.0 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.0);
            vec3 color = mix(color1, color2, sin(time + vPosition.y * 2.0) * 0.5 + 0.5);
            float alpha = fresnel * 0.8;
            gl_FragColor = vec4(color * 1.5, alpha);
          }
        `,
        transparent: true,
        blending: THREE.AdditiveBlending,
      });
      
      const orb = new THREE.Mesh(orbGeometry, orbMaterial);
      const angle = (i / orbCount) * Math.PI * 2;
      const radius = 25 + Math.random() * 10;
      orb.position.set(
        Math.cos(angle) * radius,
        Math.sin(angle) * radius,
        (Math.random() - 0.5) * 20
      );
      orb.userData = { angle, radius, speed: 0.1 + Math.random() * 0.1, offset: Math.random() * Math.PI * 2 };
      orbs.push(orb);
      scene.add(orb);
    }

    // ============ EVENT HANDLERS ============
    const handleMouseMove = (event: MouseEvent) => {
      const newX = (event.clientX / window.innerWidth) * 2 - 1;
      const newY = -(event.clientY / window.innerHeight) * 2 + 1;
      
      mouseVelocityRef.current.x = newX - lastMouseRef.current.x;
      mouseVelocityRef.current.y = newY - lastMouseRef.current.y;
      
      lastMouseRef.current.x = newX;
      lastMouseRef.current.y = newY;
      
      targetMouseRef.current.x = newX;
      targetMouseRef.current.y = newY;
    };

    const handleMouseDown = (event: MouseEvent) => {
      isMouseDownRef.current = true;
      clickWaveRef.current = {
        active: true,
        time: 0,
        x: (event.clientX / window.innerWidth) * 2 - 1,
        y: -(event.clientY / window.innerHeight) * 2 + 1
      };
    };

    const handleMouseUp = () => {
      isMouseDownRef.current = false;
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);

    // Curve transition timer
    let curveTransitionTimer = 0;
    const curveTransitionInterval = 10000; // 10 seconds per curve

    // Animation loop
    let animationId: number;
    const clock = new THREE.Clock();

    const animate = () => {
      animationId = requestAnimationFrame(animate);
      
      const delta = clock.getDelta();
      const elapsed = clock.getElapsedTime();

      // Smooth mouse following with momentum
      mouseRef.current.x += (targetMouseRef.current.x - mouseRef.current.x) * 0.08;
      mouseRef.current.y += (targetMouseRef.current.y - mouseRef.current.y) * 0.08;

      // Update click wave
      if (clickWaveRef.current.active) {
        clickWaveRef.current.time += delta * 1.5;
        if (clickWaveRef.current.time > 1) {
          clickWaveRef.current.active = false;
        }
      }

      // Update particle uniforms
      particleMaterial.uniforms.time.value = elapsed;
      particleMaterial.uniforms.mouseX.value = mouseRef.current.x;
      particleMaterial.uniforms.mouseY.value = mouseRef.current.y;
      particleMaterial.uniforms.mouseVelX.value = mouseVelocityRef.current.x;
      particleMaterial.uniforms.mouseVelY.value = mouseVelocityRef.current.y;
      particleMaterial.uniforms.clickWave.value = clickWaveRef.current.active ? clickWaveRef.current.time : 0;
      particleMaterial.uniforms.clickX.value = clickWaveRef.current.x;
      particleMaterial.uniforms.clickY.value = clickWaveRef.current.y;

      // Update ring uniforms
      ringMaterial.uniforms.time.value = elapsed;
      ringMaterial.uniforms.mouseX.value = mouseRef.current.x;
      ringMaterial.uniforms.mouseY.value = mouseRef.current.y;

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
        transitionProgress += delta * 0.25;
        transitionProgress = Math.min(transitionProgress, 1);

        const positionAttribute = particleGeometry.attributes.position as THREE.BufferAttribute;
        const currentCurve = curves[curveNames[currentCurveIndex]];
        const lastCurve = curves[curveNames[lastCurveIndex]];

        for (let i = 0; i < particleCount; i++) {
          const t = (i / particleCount) * Math.PI * 20;
          
          const lastPos = lastCurve(t, 25);
          const currentPos = currentCurve(t, 25);
          
          const ease = transitionProgress * transitionProgress * (3 - 2 * transitionProgress);
          
          positionAttribute.array[i * 3] = lastPos.x + (currentPos.x - lastPos.x) * ease + (Math.random() - 0.5) * (1 - ease) * 0.3;
          positionAttribute.array[i * 3 + 1] = lastPos.y + (currentPos.y - lastPos.y) * ease + (Math.random() - 0.5) * (1 - ease) * 0.3;
          positionAttribute.array[i * 3 + 2] = lastPos.z + (currentPos.z - lastPos.z) * ease + (Math.random() - 0.5) * (1 - ease) * 0.3;
        }
        
        positionAttribute.needsUpdate = true;
      }

      // Update connection lines
      const posAttr = particleGeometry.attributes.position as THREE.BufferAttribute;
      const linePositionAttr = lineGeometry.attributes.position as THREE.BufferAttribute;
      const lineColorAttr = lineGeometry.attributes.color as THREE.BufferAttribute;
      
      let lineIndex = 0;
      const connectionDistance = 8;
      const sampleStep = Math.floor(particleCount / 500);
      
      for (let i = 0; i < particleCount && lineIndex < lineCount; i += sampleStep) {
        for (let j = i + sampleStep; j < particleCount && lineIndex < lineCount; j += sampleStep) {
          const dx = posAttr.array[i * 3] - posAttr.array[j * 3];
          const dy = posAttr.array[i * 3 + 1] - posAttr.array[j * 3 + 1];
          const dz = posAttr.array[i * 3 + 2] - posAttr.array[j * 3 + 2];
          const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
          
          if (dist < connectionDistance) {
            const alpha = 1 - dist / connectionDistance;
            
            linePositionAttr.array[lineIndex * 6] = posAttr.array[i * 3];
            linePositionAttr.array[lineIndex * 6 + 1] = posAttr.array[i * 3 + 1];
            linePositionAttr.array[lineIndex * 6 + 2] = posAttr.array[i * 3 + 2];
            linePositionAttr.array[lineIndex * 6 + 3] = posAttr.array[j * 3];
            linePositionAttr.array[lineIndex * 6 + 4] = posAttr.array[j * 3 + 1];
            linePositionAttr.array[lineIndex * 6 + 5] = posAttr.array[j * 3 + 2];
            
            const color = colorPalette[Math.floor(elapsed) % colorPalette.length];
            lineColorAttr.array[lineIndex * 6] = color.r * alpha;
            lineColorAttr.array[lineIndex * 6 + 1] = color.g * alpha;
            lineColorAttr.array[lineIndex * 6 + 2] = color.b * alpha;
            lineColorAttr.array[lineIndex * 6 + 3] = color.r * alpha;
            lineColorAttr.array[lineIndex * 6 + 4] = color.g * alpha;
            lineColorAttr.array[lineIndex * 6 + 5] = color.b * alpha;
            
            lineIndex++;
          }
        }
      }
      
      linePositionAttr.needsUpdate = true;
      lineColorAttr.needsUpdate = true;
      lineGeometry.setDrawRange(0, lineIndex * 2);

      // Update orbs
      orbs.forEach((orb, i) => {
        const data = orb.userData;
        data.angle += data.speed * delta;
        
        orb.position.x = Math.cos(data.angle) * data.radius + mouseRef.current.x * 5;
        orb.position.y = Math.sin(data.angle) * data.radius + mouseRef.current.y * 5;
        orb.position.z = Math.sin(elapsed * 0.5 + data.offset) * 5;
        
        (orb.material as THREE.ShaderMaterial).uniforms.time.value = elapsed;
      });

      // Rotate entire particle system
      particles.rotation.z += 0.0003;
      particles.rotation.y = mouseRef.current.x * 0.15;
      particles.rotation.x = mouseRef.current.y * 0.15;

      // Ring rotation
      ring.rotation.z = elapsed * 0.1;
      ring.rotation.x = mouseRef.current.y * 0.2;
      ring.rotation.y = mouseRef.current.x * 0.2;

      renderer.render(scene, camera);
      
      // Decay mouse velocity
      mouseVelocityRef.current.x *= 0.95;
      mouseVelocityRef.current.y *= 0.95;
    };

    animate();

    // Handle resize
    const handleResize = () => {
      const newWidth = container.clientWidth;
      const newHeight = container.clientHeight;
      
      camera.aspect = newWidth / newHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, newHeight);
      particleMaterial.uniforms.resolution.value.set(newWidth, newHeight);
    };

    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationId);
      container.removeChild(renderer.domElement);
      particleGeometry.dispose();
      particleMaterial.dispose();
      lineGeometry.dispose();
      lineMaterial.dispose();
      ringGeometry.dispose();
      ringMaterial.dispose();
      orbs.forEach(orb => {
        orb.geometry.dispose();
        (orb.material as THREE.Material).dispose();
      });
      renderer.dispose();
    };
  }, []);

  return (
    <div 
      ref={containerRef} 
      className={`absolute inset-0 ${className || ''}`}
      style={{ 
        background: 'radial-gradient(ellipse at 30% 20%, #0a1628 0%, #050a15 40%, #020408 100%)',
        cursor: 'none'
      }}
    />
  );
}
