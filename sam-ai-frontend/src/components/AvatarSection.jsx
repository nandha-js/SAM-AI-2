import React, { Suspense, useEffect, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, useGLTF, Environment, ContactShadows, Center } from '@react-three/drei';
import { EffectComposer, HueSaturation, BrightnessContrast, Bloom } from '@react-three/postprocessing';

// The Avatar Model Component
function Avatar() {
  // Load the model. Make sure 'humanoid_robot_ai_realistic.glb' is in the public folder.
  const { scene } = useGLTF('/humanoid_robot_ai_realistic.glb', true, undefined, (error) => {
    console.warn("Failed to load model, there might be an issue with the file.", error);
  });

  return (
    <Center position={[0, -1, 0]}>
      <primitive object={scene} scale={2} />
    </Center>
  );
}

// Fallback Loading Component
function Loader() {
  return (
    <mesh>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color="#3b82f6" wireframe />
    </mesh>
  );
}

// Dynamic Canvas Audio Visualizer
function AudioVisualizer({ isSpeaking }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let time = 0;

    const draw = () => {
      const width = canvas.width;
      const height = canvas.height;
      
      // Clear canvas
      ctx.clearRect(0, 0, width, height);

      const numBars = 64; 
      const centerX = width / 2;
      const centerY = height / 2;

      ctx.shadowBlur = isSpeaking ? 20 : 0;
      ctx.shadowColor = '#60a5fa'; // Blue glow
      ctx.lineCap = 'round';
      ctx.lineWidth = 3;

      for (let i = 0; i < numBars; i++) {
        // Calculate offset from center for mirror effect
        const dx = (i - numBars/2);
        
        let targetIntensity = 4;
        if (isSpeaking) {
           const noise = (Math.sin(time * 3 + i * 0.4) + Math.cos(time * 2 + i * 0.2)) * 0.5;
           const pulse = Math.random() * 0.3 + 0.7; // random jitter
           // Bell curve shape factor
           const bell = Math.exp(- (dx*dx) / 200); 
           targetIntensity = 8 + Math.abs(noise) * bell * 60 * pulse;
        }

        const x = centerX + dx * 10;

        // Ice blue gradient
        const gradient = ctx.createLinearGradient(0, centerY - targetIntensity, 0, centerY + targetIntensity);
        gradient.addColorStop(0, '#bfdbfe'); // lighter edge (light blue)
        gradient.addColorStop(0.5, '#3b82f6'); // darker core (blue)
        gradient.addColorStop(1, '#bfdbfe'); // lighter edge
        
        ctx.strokeStyle = gradient;

        ctx.beginPath();
        ctx.moveTo(x, centerY - targetIntensity);
        ctx.lineTo(x, centerY + targetIntensity);
        ctx.stroke();
      }

      time += 0.05;
      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [isSpeaking]);

  return (
    <div className="visualizer-overlay">
      <canvas 
        ref={canvasRef} 
        width={800} 
        height={100} 
        style={{ width: '100%', height: '100%', opacity: 0.9 }} 
      />
      {isSpeaking && (
        <div style={{ position: 'absolute', bottom: '-30px', left: '50%', transform: 'translateX(-50%)', color: '#93c5fd', fontSize: '0.85rem', display: 'flex', gap: '8px', alignItems: 'center', textShadow: '0 0 10px rgba(59, 130, 246, 0.8)' }}>
          <div className="status-dot tooltip"></div> AI is vocalizing...
        </div>
      )}
    </div>
  );
}

export default function AvatarSection({ isSpeaking }) {
  return (
    <>
      <div className="watermark">SAM AI</div>
      <div className="canvas-container">
        <Canvas camera={{ position: [0, 0, 4], fov: 45 }}>
          <ambientLight intensity={0.6} />
          {/* Replaced yellow lights with stark white and vibrant blue lights to emphasize the eyes and remove dull yellowness */}
         
          
          <Environment preset="night" />
          
          <Suspense fallback={<Loader />}>
            <Avatar />
            <ContactShadows position={[0, -1, 0]} opacity={0.6} scale={10} blur={2} far={4} color="#020617" />
            <EffectComposer>
              <HueSaturation saturation={0.2} hue={-0.05} />
              <BrightnessContrast brightness={0.0} contrast={0.1} />
              <Bloom luminanceThreshold={0.5} luminanceSmoothing={0.9} intensity={0.8} />
            </EffectComposer>
          </Suspense>

          <OrbitControls 
            enablePan={false}
            enableZoom={true}
            minDistance={2}
            maxDistance={8}
            maxPolarAngle={Math.PI / 2 + 0.1} // Prevent looking from below ground
          />
        </Canvas>
      </div>
      
      <AudioVisualizer isSpeaking={isSpeaking} />
    </>
  );
}

// Preload the model to avoid initial stutter
useGLTF.preload('/humanoid_robot_ai_realistic.glb');
