import { create } from 'zustand';
import { nanoid } from 'nanoid';
import { Cube, BlockType } from './types';
import { noise2D } from './utils/noise';

interface GameState {
  texture: BlockType;
  cubes: Cube[];
  addCube: (x: number, y: number, z: number) => void;
  removeCube: (x: number, y: number, z: number) => void;
  setTexture: (texture: BlockType) => void;
  saveWorld: () => void;
  loadWorld: () => void;
  resetWorld: () => void;
  generateStructure: (cubes: Cube[]) => void;
}

export const useStore = create<GameState>((set) => ({
  texture: 'dirt',
  cubes: [], // Initial empty, filled by resetWorld

  addCube: (x, y, z) => {
    set((state) => ({
      cubes: [
        ...state.cubes,
        {
          key: nanoid(),
          pos: [x, y, z],
          type: state.texture,
        },
      ],
    }));
  },

  removeCube: (x, y, z) => {
    set((state) => ({
      cubes: state.cubes.filter((cube) => {
        const [cx, cy, cz] = cube.pos;
        return cx !== x || cy !== y || cz !== z;
      }),
    }));
  },

  setTexture: (texture) => {
    set(() => ({ texture }));
  },

  saveWorld: () => {
    set((state) => {
      localStorage.setItem('voxel-world', JSON.stringify(state.cubes));
      return state;
    });
  },

  loadWorld: () => {
    const saved = localStorage.getItem('voxel-world');
    if (saved) {
      set(() => ({ cubes: JSON.parse(saved) }));
    }
  },

  resetWorld: () => {
    set(() => {
      const cubes: Cube[] = [];
      const size = 20; // Generate a 20x20 area
      for (let x = -size; x < size; x++) {
        for (let z = -size; z < size; z++) {
          // Simple terrain generation
          const y = Math.floor(noise2D(x * 0.1, z * 0.1) * 4);
          cubes.push({
            key: nanoid(),
            pos: [x, y, z],
            type: y < -1 ? 'stone' : y === 0 ? 'grass' : 'dirt',
          });
          // Add bedrock/deep stone
          if (y > -3) {
             cubes.push({ key: nanoid(), pos: [x, y - 1, z], type: 'stone' });
          }
        }
      }
      return { cubes };
    });
  },

  generateStructure: (newCubes) => {
    set((state) => ({
      cubes: [...state.cubes, ...newCubes]
    }));
  }
}));
