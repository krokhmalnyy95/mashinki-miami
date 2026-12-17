// Список машинок Давида. Ключ — id для кода, name — подпись в игре (украинской).
import { buildDefender } from './defender.js';
import { buildGladiator } from './gladiator.js';
import { buildFoodtruck } from './foodtruck.js';
import { buildPolice } from './police.js';

export const CARS = {
  defender: { name: 'Ровер Девіда', build: buildDefender },
  gladiator: { name: 'Джип тата', build: buildGladiator },
  foodtruck: { name: 'Фудтрак', build: buildFoodtruck },
  police: { name: 'Поліція', build: buildPolice },
};
