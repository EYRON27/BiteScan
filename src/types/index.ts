export interface FoodItem {
  id: string;
  name: string;
  category: string;
  origin: string;
  description: string;
  ingredients: string[];
  instructions: string[];
  prepTime: string;
  cookTime: string;
  servings: number;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  /** Keywords used to match Google Vision API labels to this food item */
  tags: string[];
}

export type RootStackParamList = {
  Home: undefined;
  Scanner: undefined;
  FoodDetail: { foodId: string };
  Database: undefined;
};
