export type DrinkId = 'latte' | 'matcha' | 'iced-latte' | 'chai' | 'hot-choc' | 'strawberry' | 'boba' | 'americano';
export type FoodId = 'croissant' | 'cookie' | 'cake' | 'cinnamon' | 'mochi' | 'toast' | 'donut' | 'muffin';

export interface Drink {
  id: DrinkId;
  name: string;
  blurb: string;
  vessel: 'mug' | 'glass';
  liquid: string;
  foam?: string;
  ice?: boolean;
  pearls?: boolean;
  art?: boolean;
}

export const DRINKS: Drink[] = [
  { id: 'latte', name: 'oat latte', blurb: 'heart latte art, obviously', vessel: 'mug', liquid: '#C08A5B', foam: '#F3E2C9', art: true },
  { id: 'matcha', name: 'matcha latte', blurb: 'earthy, green, main character', vessel: 'mug', liquid: '#8DB36B', foam: '#DCEBC8', art: true },
  { id: 'iced-latte', name: 'iced vanilla latte', blurb: 'cold brew energy', vessel: 'glass', liquid: '#C9986B', ice: true },
  { id: 'chai', name: 'dirty chai', blurb: 'spiced & cozy', vessel: 'mug', liquid: '#B57A4C', foam: '#EFD5B6' },
  { id: 'hot-choc', name: 'hot chocolate', blurb: 'with tiny marshmallows', vessel: 'mug', liquid: '#6B3F2A', foam: '#FFF6EE' },
  { id: 'strawberry', name: 'strawberry milk', blurb: 'pink and unbothered', vessel: 'glass', liquid: '#F4A6B4', ice: true },
  { id: 'boba', name: 'brown sugar boba', blurb: 'chewy pearls, no thoughts', vessel: 'glass', liquid: '#D9B48F', pearls: true },
  { id: 'americano', name: 'americano', blurb: 'for the 1am chapter', vessel: 'mug', liquid: '#3B2418' },
];

export interface Food {
  id: FoodId;
  name: string;
  emoji: string;
}

export const FOODS: Food[] = [
  { id: 'croissant', name: 'butter croissant', emoji: '🥐' },
  { id: 'cookie', name: 'choc chip cookie', emoji: '🍪' },
  { id: 'cake', name: 'strawberry shortcake', emoji: '🍰' },
  { id: 'cinnamon', name: 'cinnamon roll', emoji: '🥮' },
  { id: 'mochi', name: 'mochi trio', emoji: '🍡' },
  { id: 'toast', name: 'avo toast', emoji: '🥑' },
  { id: 'donut', name: 'glazed donut', emoji: '🍩' },
  { id: 'muffin', name: 'blueberry muffin', emoji: '🧁' },
];

export const drinkById = (id: DrinkId) => DRINKS.find((d) => d.id === id) ?? DRINKS[0];
export const foodById = (id?: FoodId) => FOODS.find((f) => f.id === id);
