
export type GameGenre = 'FPS' | 'RPG' | 'Cozy' | 'Rhythm' | 'Horror' | 'Strategy';
export type Intensity = 'Casual' | 'Hardcore' | 'Competitive';
export type Flavor = 'Sweet' | 'Savory' | 'Spicy';

export interface SnackRecipe {
  name: string;
  description: string;
  ingredients: string[];
  instructions: string[];
  gamingUtility: string;
}

export interface GeneratedSnack {
  recipe: SnackRecipe;
  imageUrl?: string;
  audioData?: string;
}
