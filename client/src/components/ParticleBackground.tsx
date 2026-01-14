import { useEffect, useRef, useCallback } from 'react';
import * as THREE from 'three';

interface ParticleBackgroundProps {
  className?: string;
}

export default function ParticleBackground({ className }: ParticleBackgroundProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mouseRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 });
  const sceneRef = useRef<{
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    renderer: THREE.WebGLRenderer;
    particles: THREE.Points;
    connections: THREE.LineSegments;
    animationId: number;
  } | null>(null);

  const handleMouseMove = useCallback((event: MouseEvent) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (rect) {
      mouseRef.current.targetX = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouseRef.current.targetY = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    }
  }, []);

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    // Scene setup
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 1000);
    camera.position.z = 50;

    const renderer = new THREE.WebGLRenderer({ 
      antialias: true, 
      alpha: true,
      powerPreference: 'high-performance'
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    // Create elegant floating particles
    const particleCount = 150;
    const positions = new Float32Array(particleCount * 3);
    const velocities = new Float32Array(particleCount * 3);
    const sizes = new Float32Array(particleCount);
    const colors = new Float32Array(particleCount * 3);

    // Color palette - elegant blue/purple gradient
    const colorPalette = [
      new THREE.Color(0x3b82f6), // Blue
      new THREE.Color(0x6366f1), // Indigo
      new THREE.Color(0x8b5cf6), // Purple
      new THREE.Color(0x06b6d4), // Cyan
      new THREE.Color(0x0ea5e9), // Sky
    ];

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      
      // Spread particles in a spherical volume
      const radius = 25 + Math.random() * 25;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      
      positions[i3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i3 + 2] = radius * Math.cos(phi) - 20;
      
      // Slow, gentle velocities
      velocities[i3] = (Math.random() - 0.5) * 0.015;
      velocities[i3 + 1] = (Math.random() - 0.5) * 0.015;
      velocities[i3 + 2] = (Math.random() - 0.5) * 0.015;
      
      // Varied sizes - larger particles
      sizes[i] = 3 + Math.random() * 4;
      
      // Random color from palette
      const color = colorPalette[Math.floor(Math.random() * colorPalette.length)];
      colors[i3] = color.r;
      colors[i3 + 1] = color.g;
      colors[i3 + 2] = color.b;
    }

    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particleGeometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
    particleGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    // Elegant particle shader
    const particleMaterial = new THREE.ShaderMaterial({
      uniforms: {
        time: { value: 0 },
        pixelRatio: { value: renderer.getPixelRatio() },
      },
      vertexShader: `
        attribute float size;
        attribute vec3 color;
        varying vec3 vColor;
        varying float vAlpha;
        uniform float time;
        
        void main() {
          vColor = color;
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          
          // Distance-based alpha
          float dist = length(mvPosition.xyz);
          vAlpha = smoothstep(100.0, 20.0, dist) * 0.85;
          
          gl_PointSize = size * (40.0 / -mvPosition.z);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        varying float vAlpha;
        
        void main() {
          // Soft circular particle with glow
          vec2 center = gl_PointCoord - vec2(0.5);
          float dist = length(center);
          
          // Soft edge
          float alpha = smoothstep(0.5, 0.15, dist) * vAlpha;
          
          // Inner glow
          float glow = exp(-dist * 3.5) * 0.6;
          
          vec3 finalColor = vColor + vec3(glow * 0.3);
          gl_FragColor = vec4(finalColor, alpha + glow * 0.4);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const particles = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particles);

    // Create elegant connection lines
    const maxConnections = 300;
    const linePositions = new Float32Array(maxConnections * 6);
    const lineColors = new Float32Array(maxConnections * 6);
    
    const lineGeometry = new THREE.BufferGeometry();
    lineGeometry.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
    lineGeometry.setAttribute('color', new THREE.BufferAttribute(lineColors, 3));
    
    const lineMaterial = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.5,
      blending: THREE.AdditiveBlending,
      linewidth: 1.5,
    });
    
    const connections = new THREE.LineSegments(lineGeometry, lineMaterial);
    scene.add(connections);

    // Store refs
    sceneRef.current = { scene, camera, renderer, particles, connections, animationId: 0 };

    // Animation loop
    let time = 0;
    const animate = () => {
      time += 0.004;
      
      // Smooth mouse following
      mouseRef.current.x += (mouseRef.current.targetX - mouseRef.current.x) * 0.03;
      mouseRef.current.y += (mouseRef.current.targetY - mouseRef.current.y) * 0.03;
      
      const positionAttribute = particleGeometry.getAttribute('position') as THREE.BufferAttribute;
      const posArray = positionAttribute.array as Float32Array;
      
      // Update particle positions with gentle movement
      for (let i = 0; i < particleCount; i++) {
        const i3 = i * 3;
        
        // Add gentle floating motion
        posArray[i3] += velocities[i3] + Math.sin(time + i * 0.1) * 0.008;
        posArray[i3 + 1] += velocities[i3 + 1] + Math.cos(time + i * 0.1) * 0.008;
        posArray[i3 + 2] += velocities[i3 + 2];
        
        // Mouse influence - gentle attraction
        const mouseInfluence = 0.2;
        posArray[i3] += mouseRef.current.x * mouseInfluence * 0.08;
        posArray[i3 + 1] += mouseRef.current.y * mouseInfluence * 0.08;
        
        // Soft boundary - keep particles in view
        const maxRadius = 55;
        const dist = Math.sqrt(
          posArray[i3] ** 2 + 
          posArray[i3 + 1] ** 2 + 
          (posArray[i3 + 2] + 20) ** 2
        );
        
        if (dist > maxRadius) {
          const factor = 0.985;
          posArray[i3] *= factor;
          posArray[i3 + 1] *= factor;
          posArray[i3 + 2] = posArray[i3 + 2] * factor - 20 * (1 - factor);
        }
      }
      
      positionAttribute.needsUpdate = true;
      
      // Update connections
      const linePositionAttr = lineGeometry.getAttribute('position') as THREE.BufferAttribute;
      const lineColorAttr = lineGeometry.getAttribute('color') as THREE.BufferAttribute;
      const linePosArray = linePositionAttr.array as Float32Array;
      const lineColArray = lineColorAttr.array as Float32Array;
      
      let connectionIndex = 0;
      const connectionDistance = 18;
      
      for (let i = 0; i < particleCount && connectionIndex < maxConnections; i++) {
        for (let j = i + 1; j < particleCount && connectionIndex < maxConnections; j++) {
          const i3 = i * 3;
          const j3 = j * 3;
          
          const dx = posArray[i3] - posArray[j3];
          const dy = posArray[i3 + 1] - posArray[j3 + 1];
          const dz = posArray[i3 + 2] - posArray[j3 + 2];
          const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
          
          if (dist < connectionDistance) {
            const idx = connectionIndex * 6;
            const alpha = (1 - dist / connectionDistance) * 0.6;
            
            // Line start
            linePosArray[idx] = posArray[i3];
            linePosArray[idx + 1] = posArray[i3 + 1];
            linePosArray[idx + 2] = posArray[i3 + 2];
            
            // Line end
            linePosArray[idx + 3] = posArray[j3];
            linePosArray[idx + 4] = posArray[j3 + 1];
            linePosArray[idx + 5] = posArray[j3 + 2];
            
            // Colors with alpha fade - gradient from blue to purple
            const gradientColor = new THREE.Color().lerpColors(
              new THREE.Color(0x3b82f6),
              new THREE.Color(0x8b5cf6),
              (i + j) / (particleCount * 2)
            );
            lineColArray[idx] = gradientColor.r * alpha;
            lineColArray[idx + 1] = gradientColor.g * alpha;
            lineColArray[idx + 2] = gradientColor.b * alpha;
            lineColArray[idx + 3] = gradientColor.r * alpha;
            lineColArray[idx + 4] = gradientColor.g * alpha;
            lineColArray[idx + 5] = gradientColor.b * alpha;
            
            connectionIndex++;
          }
        }
      }
      
      // Clear unused connections
      for (let i = connectionIndex * 6; i < maxConnections * 6; i++) {
        linePosArray[i] = 0;
        lineColArray[i] = 0;
      }
      
      linePositionAttr.needsUpdate = true;
      lineColorAttr.needsUpdate = true;
      lineGeometry.setDrawRange(0, connectionIndex * 2);
      
      // Update shader uniforms
      (particleMaterial.uniforms.time as { value: number }).value = time;
      
      // Gentle camera movement based on mouse
      camera.position.x += (mouseRef.current.x * 5 - camera.position.x) * 0.015;
      camera.position.y += (mouseRef.current.y * 5 - camera.position.y) * 0.015;
      camera.lookAt(0, 0, -20);
      
      // Slow rotation of entire particle system
      particles.rotation.y = time * 0.05;
      particles.rotation.x = Math.sin(time * 0.3) * 0.05;
      connections.rotation.y = time * 0.05;
      connections.rotation.x = Math.sin(time * 0.3) * 0.05;
      
      renderer.render(scene, camera);
      sceneRef.current!.animationId = requestAnimationFrame(animate);
    };
    
    animate();

    // Event listeners
    window.addEventListener('mousemove', handleMouseMove);
    
    const handleResize = () => {
      if (!containerRef.current) return;
      const newWidth = containerRef.current.clientWidth;
      const newHeight = containerRef.current.clientHeight;
      
      camera.aspect = newWidth / newHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, newHeight);
    };
    
    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      
      if (sceneRef.current) {
        cancelAnimationFrame(sceneRef.current.animationId);
        sceneRef.current.renderer.dispose();
        sceneRef.current.particles.geometry.dispose();
        (sceneRef.current.particles.material as THREE.Material).dispose();
        sceneRef.current.connections.geometry.dispose();
        (sceneRef.current.connections.material as THREE.Material).dispose();
      }
      
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [handleMouseMove]);

  return (
    <div 
      ref={containerRef} 
      className={`absolute inset-0 ${className || ''}`}
      style={{ 
        background: 'radial-gradient(ellipse at center, rgba(15, 23, 42, 0.4) 0%, rgba(5, 5, 16, 0.95) 70%)',
      }}
    />
  );
}
