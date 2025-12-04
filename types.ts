export enum MealType {
  BREAKFAST = 'Breakfast',
  LUNCH = 'Lunch',
  DINNER = 'Dinner',
  SNACK = 'Snack'
}

export interface MacroNutrients {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface FoodItem extends MacroNutrients {
  id: string;
  name: string;
  portion: string;
  mealType: MealType;
  timestamp: number;
  imageUrl?: string; // Optional base64 of the food
  healthScore?: number; // 1-10 rating
  vitamins?: string[]; // List of vitamins/minerals
}

export interface DailyGoal {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface DayLog {
  date: string; // YYYY-MM-DD
  items: FoodItem[];
}

export enum ActivityLevel {
  SEDENTARY = 'Sedentary',
  LIGHT = 'Lightly Active',
  MODERATE = 'Moderately Active',
  ACTIVE = 'Very Active'
}

export interface UserInfo {
  height: number; // cm
  weight: number; // kg
  age: number;
  gender: 'male' | 'female';
  activityLevel: ActivityLevel;
}

export interface NutrientInfo {
  name: string;
  unit: string;
  rdi: number; // Recommended Daily Intake
  description: string;
  sources: string[];
  category: 'Vitamin' | 'Mineral';
}