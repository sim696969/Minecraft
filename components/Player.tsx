import React, { useEffect, useRef, useState } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import { Vector3 } from 'three';
import { useStore } from '../store';

const JUMP_FORCE = 0.15;
const SPEED = 5;
const GRAVITY = 0.4;

export const Player = () => {
  const { camera } = useThree();
  const [velocity] = useState(() => new Vector3(0, 0, 0));
  const pos = useRef(new Vector3(0, 5, 0));
  
  // Input state
  const moveForward = useRef(false);
  const moveBackward = useRef(false);
  const moveLeft = useRef(false);
  const moveRight = useRef(false);
  const jump = useRef(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      switch (e.code) {
        case 'KeyW': moveForward.current = true; break;
        case 'KeyS': moveBackward.current = true; break;
        case 'KeyA': moveLeft.current = true; break;
        case 'KeyD': moveRight.current = true; break;
        case 'Space': jump.current = true; break;
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      switch (e.code) {
        case 'KeyW': moveForward.current = false; break;
        case 'KeyS': moveBackward.current = false; break;
        case 'KeyA': moveLeft.current = false; break;
        case 'KeyD': moveRight.current = false; break;
        case 'Space': jump.current = false; break;
      }
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('keyup', onKeyUp);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  useFrame((state, delta) => {
    // Basic movement logic
    // In a full physics engine we would use Raycasters to check collisions against the `cubes` in store
    // For this demo, we implement a simple "Creative Mode" flight/walk hybrid or simple floor collision
    
    // Direction vectors
    const frontVector = new Vector3(
      0,
      0,
      Number(moveBackward.current) - Number(moveForward.current)
    );
    const sideVector = new Vector3(
      Number(moveLeft.current) - Number(moveRight.current),
      0,
      0
    );

    const direction = new Vector3();
    direction
      .subVectors(frontVector, sideVector)
      .normalize()
      .multiplyScalar(SPEED * delta)
      .applyEuler(camera.rotation);

    pos.current.add(direction);

    // Simple Gravity / Jump (naive physics)
    // We assume a floor at y=0 for base, but we actually want to collide with blocks ideally.
    // For simplicity in this constraints-heavy format:
    // If y > 1, gravity applies. If y < 1, snap to 1.
    // Jump adds Y velocity.
    
    // Simple floor collision for demo smoothness
    if (pos.current.y > 1) {
        velocity.y -= GRAVITY * delta;
    } 
    
    if (jump.current && pos.current.y <= 1.5) {
        velocity.y = JUMP_FORCE;
    }

    pos.current.y += velocity.y;
    
    // Hard floor
    if (pos.current.y < 1) {
        pos.current.y = 1;
        velocity.y = 0;
    }

    camera.position.copy(pos.current);
  });

  return null;
};
