import { levelSkill } from '@/data/ct';
import { lessonsForGrade } from '@/data/lessons';
import { ADVENTURE } from '@/data/adventure';

/** Game levels of a class with the thinking skill they practise. The Adventure is for Classes 5 to 8 together, so it is listed once, by chapter. */
export const levelsOfGrade = (g: number) => [
  ...lessonsForGrade(g).map(l => ({ title: l.title, skill: levelSkill(l.id) })),
  ...(g >= 5 ? [...new Map(ADVENTURE.map(l => [`${l.chapter}-${levelSkill(l.id)}`, { title: `Adventure chapter ${l.chapter}`, skill: levelSkill(l.id) }])).values()] : [])
];
