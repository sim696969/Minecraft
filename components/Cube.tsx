import React, { useState } from 'react';
import { useStore } from '../store';
import { TEXTURES, BlockType } from '../types';
import { ThreeEvent } from '@react-three/fiber';

interface CubeProps {
  position: [number, number, number];
  type: BlockType;
}

export const CubeComponent: React.FC<CubeProps> = ({ position, type }) => {
  const [isHovered, setIsHovered] = useState(false);
  const { addCube, removeCube } = useStore();

  const color = TEXTURES[type];

  // Simple visual feedback on hover
  const materialColor = isHovered ? (type === 'glass' ? 'skyblue' : 'lightgray') : color;
  const opacity = type === 'glass' ? 0.6 : 1;
  const transparent = type === 'glass';

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    
    // 0 = Left Click (Add), 2 = Right Click (Remove) - actually standard gaming is Left=Break, Right=Place
    // e.button is not always reliable in R3F event propagation without looking at nativeEvent
    // But `onClick` is usually left, `onContextMenu` is right.
    
    if (e.altKey || e.metaKey) {
        // Alt+Click to Remove (simplified interaction for web)
        removeCube(...position);
        return;
    }

    // Default: Add block to the face we clicked
    if (!e.faceIndex) return;
    
    // Calculate new position based on face normal
    const { x, y, z } = e.object.position;
    // const face = Math.floor(e.faceIndex / 2); // simplistic mapping if using standard box
    // Better way: Look at the point or normal
    const normal = e.face!.normal;
    addCube(x + normal.x, y + normal.y, z + normal.z);
  };

  const handleRightClick = (e: ThreeEvent<MouseEvent>) => {
      e.stopPropagation();
      removeCube(...position);
  }

  return (
    <mesh
      position={position}
      onClick={handleClick}
      onContextMenu={handleRightClick} // Right click to delete
      onPointerMove={(e) => {
        e.stopPropagation();
        setIsHovered(true);
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        setIsHovered(false);
      }}
    >
      <boxGeometry />
      <meshStandardMaterial
        color={isHovered ? '#ffebd6' : color} // Highlight on hover
        opacity={opacity}
        transparent={transparent}
        attach="material"
      />
      {/* Wireframe overlay for "selection" feel */}
      {isHovered && (
          <lineSegments>
              <edgesGeometry args={[new THREE.BoxGeometry()]} />
              <lineBasicMaterial color="black" linewidth={2} />
          </lineSegments>
      )}
    </mesh>
  );
};

import * as THREE from 'three';
