import type { Card } from '@/store/game';

/** Saving a postcard as a picture is web only for now (see shareCard.web.ts). */
export const canSaveCard = false;
export async function saveCard(_card: Card, _petName: string): Promise<'shared' | 'saved' | 'cancelled'> {
  return 'cancelled';
}
