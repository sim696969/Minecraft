export type BlockType = 'dirt' | 'grass' | 'glass' | 'wood' | 'log' | 'stone' | 'gold' | 'diamond';

export interface Cube {
  key: string;
  pos: [number, number, number];
  type: BlockType;
}

export interface ChatMessage {
  role: 'user' | 'model' | 'system';
  text: string;
}

export const TEXTURES: Record<BlockType, string> = {
  dirt: '#5d4037',
  grass: '#4caf50',
  glass: '#a5d6a7',
  wood: '#8d6e63',
  log: '#3e2723',
  stone: '#757575',
  gold: '#ffb300',
  diamond: '#00bcd4',
};

export const BLOCKS: BlockType[] = Object.keys(TEXTURES) as BlockType[];
