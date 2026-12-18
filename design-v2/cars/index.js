// Список машинок Давида. Ключ — id для кода, name — подпись в игре (украинской).
import { buildDefender } from './defender.js';
import { buildGladiator } from './gladiator.js';
import { buildFoodtruck } from './foodtruck.js';
import { buildPolice } from './police.js';
import { buildFiretruck } from './firetruck.js';
import { buildAmbulance } from './ambulance.js';
import { buildBronco } from './bronco.js';
import { buildMama } from './mama.js';

// scale — общий масштаб, чтобы машинки были соразмерны друг другу (1 единица ≈ 1 метр):
// кроссовер ниже джипов, фургоны выше, пожежна — самая большая. Колёса остаются на земле (y = 0).
const sized = (fn, k) => (M) => { const g = fn(M); g.scale.setScalar(k); g.userData.scale = k; return g; };
const list = {
  defender: ['Ровер Девіда', buildDefender, 1.06],
  gladiator: ['Джип тата', buildGladiator, 1.03],
  foodtruck: ['Фудтрак', buildFoodtruck, 1.2],
  police: ['Поліція', buildPolice, 1.05],
  firetruck: ['Пожежна', buildFiretruck, 1.36],
  ambulance: ['Швидка', buildAmbulance, 1.12],
  bronco: ['Бронко', buildBronco, 0.95],
  mama: ['Мама', buildMama, 0.92],
};
export const CARS = Object.fromEntries(Object.entries(list).map(([id, [name, fn, k]]) => [id, { name, scale: k, build: sized(fn, k) }]));
