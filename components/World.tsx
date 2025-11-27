import React, { useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { Sky, PointerLockControls, Stars, AmbientLight } from '@react-three/drei';
import { useStore } from '../store';
import { CubeComponent } from './Cube';
import { Player } from './Player';

export const World = () => {
  const { cubes, resetWorld } = useStore();

  useEffect(() => {
    resetWorld();
  }, []);

  return (
    <Canvas shadows className="w-full h-full">
      <Sky sunPosition={[100, 20, 100]} />
      <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} intensity={1} castShadow />
      
      {/* Main Physics/Player Controller */}
      <Player />
      
      {/* Voxel Rendering */}
      {/* Note: In a production App, we would use <Instances> for performance. 
          For this generated code, individual meshes are easier to manage dynamic state. */}
      <group>
        {cubes.map((cube) => (
          <CubeComponent key={cube.key} position={cube.pos} type={cube.type} />
        ))}
      </group>

      <PointerLockControls />
    </Canvas>
  );
};
