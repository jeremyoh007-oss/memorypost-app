import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { CharId } from '@/data/characters';
import type { CityId, DurId, TravelRegion } from '@/data/cities';
import type { OutfitId } from '@/data/outfits';
import type { RegionId } from '@/data/regions';
import type { Tod } from '@/data/tod';
import { DEMO } from '@/lib/devFlags';
import { addDays, dayKey, weekKey } from '@/lib/time';

export type CareKey = 'hi' | 'pat' | 'feed';
export const CARE_KEYS: CareKey[] = ['hi', 'pat', 'feed'];

/** A postcard: city × outfit × character. */
export type Card = { c: CityId; o: OutfitId; ch: CharId };
export type Trip = Card & { d: DurId; startedAt: number; endsAt: number };
export type Arrived = Trip & { reward: number; doubled: boolean };

export const cardKey = (x: Card) => `${x.c}|${x.ch}|${x.o}`;

export type DevState = {
  /** Forces time of day; null = follow the clock. */
  todOverride: Tod | null;
  /** Simulated days added to the clock. */
  dayOffset: number;
  /** Show the prototype's sample schedule instead of the device calendar. */
  sampleSchedule: boolean;
};

export type GameData = {
  /** False until the first-run steps (name, region) are done. */
  onboarded: boolean;
  /** Name given to the dog; '' = not named. */
  petName: string;
  /** Trips sent so far. The first one takes a minute and costs no ticket. */
  tripN: number;
  /** Days with all three cares done, toward the next bonus ticket (0–6). */
  careDays: number;
  coins: number;
  outfit: OutfitId;
  owned: Partial<Record<OutfitId, true>>;
  bond: number;
  lv: number;
  chars: Partial<Record<CharId, true>>;
  active: CharId;
  startedDay: string;
  care: Partial<Record<CareKey, true>>;
  careDay: string;
  tickets: number;
  ticketWeek: string;
  trip: Trip | null;
  arrived: Arrived | null;
  cards: Card[];
  newCard: Card | null;
  friendNew: boolean;
  pick: { region: TravelRegion; city: CityId; dur: DurId; wear: OutfitId };
  weatherRegion: RegionId;
  lastSeenDay: string | null;
  dev: DevState;
};

type GameStore = GameData & {
  set: (patch: Partial<GameData> | ((s: GameData) => Partial<GameData>)) => void;
  setPick: (patch: Partial<GameData['pick']>) => void;
  setDev: (patch: Partial<DevState>) => void;
  reset: () => void;
};

/** A new game: day 1, Lv.1, an empty album and one travel ticket. */
export const seed = (now = Date.now()): GameData => {
  const today = dayKey(now);
  return {
    onboarded: false,
    petName: '',
    tripN: 0,
    careDays: 0,
    coins: 0,
    outfit: 'none',
    owned: { none: true, straw: true, beret: true },
    bond: 0,
    lv: 1,
    chars: { dog: true },
    active: 'dog',
    startedDay: today,
    care: {},
    careDay: today,
    tickets: 1,
    ticketWeek: weekKey(now),
    trip: null,
    arrived: null,
    cards: [],
    newCard: null,
    friendNew: false,
    pick: { region: '국내', city: 'busan', dur: '1h', wear: 'straw' },
    weatherRegion: 'seoul',
    lastSeenDay: null,
    dev: { todOverride: null, dayOffset: 0, sampleSchedule: false },
  };
};

/**
 * `?demo`: 23 days in, Lv.4 and five postcards. Finishing today's care reaches Lv.5 (the cat comes),
 * and the next postcard is the sixth (the fox comes), so a visitor sees both within a minute or two.
 */
export const demoSeed = (now = Date.now()): GameData => ({
  ...seed(now),
  onboarded: true,
  petName: '콩이',
  tripN: 5,
  careDays: 4,
  bond: 90,
  lv: 4,
  startedDay: addDays(dayKey(now), -22),
  cards: [
    { c: 'busan', o: 'straw', ch: 'dog' },
    { c: 'paris', o: 'beret', ch: 'dog' },
    { c: 'seoul', o: 'none', ch: 'dog' },
    { c: 'newyork', o: 'beret', ch: 'dog' },
    { c: 'seoul', o: 'beanie', ch: 'dog' },
  ],
  pick: { region: '국내', city: 'seoul', dur: '3h', wear: 'straw' },
});

const start = DEMO ? demoSeed : seed;

export const useGame = create<GameStore>()(
  persist(
    (set) => ({
      ...start(),
      set: (patch) => set((s) => (typeof patch === 'function' ? patch(s) : patch)),
      setPick: (patch) => set((s) => ({ pick: { ...s.pick, ...patch } })),
      setDev: (patch) => set((s) => ({ dev: { ...s.dev, ...patch } })),
      reset: () => set(start()),
    }),
    {
      name: DEMO ? 'memorypost-demo' : 'memorypost-v1',
      version: 2,
      // v1 saves come from people who already used the app: keep their game and skip the first-run steps.
      migrate: (old, from) => {
        const s = old as Partial<GameData>;
        return (from < 2 ? { ...s, onboarded: true, petName: '', tripN: s.cards?.length || 1, careDays: 0 } : s) as GameStore;
      },
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ set: _s, setPick: _p, setDev: _d, reset: _r, ...data }) => data,
    },
  ),
);

export const game = () => useGame.getState();
