import { CH } from '@/data/characters';
import { CITIES } from '@/data/cities';
import type { Card } from '@/store/game';

/** Letter text for a postcard; for friends, "강아지" in the template becomes their name. */
export const letterFor = (t: Card): string => {
  const text = CITIES[t.c].letter[t.o];
  return t.ch === 'dog' ? text : text.replace(/강아지/g, CH[t.ch].name);
};
