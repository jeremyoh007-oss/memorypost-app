import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { REGIONS, type RegionId } from '@/data/regions';
import { C } from '@/theme/tokens';
import { Txt } from './Txt';

const GAP = 8;

/** The 17 시·도 as chips. No GPS or location permission is used anywhere. */
export function RegionGrid({ value, onPick }: { value: RegionId | null; onPick: (id: RegionId) => void }) {
  const [w, setW] = useState(0);
  const chipW = w ? Math.floor(((w - GAP * 2) / 3) * 100) / 100 : ('31%' as const);
  return (
    <View style={s.grid} onLayout={(e) => setW(e.nativeEvent.layout.width)}>
      {REGIONS.map((r) => {
        const on = r.id === value;
        return (
          <Pressable
            key={r.id}
            onPress={() => onPick(r.id)}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            accessibilityLabel={r.full}
            style={[s.chip, { width: chipW }, on && s.on]}
          >
            <Txt w={600} size={14} color={on ? '#fff' : C.ink} center>
              {r.name}
            </Txt>
          </Pressable>
        );
      })}
    </View>
  );
}

const s = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: GAP },
  chip: { minHeight: 44, justifyContent: 'center', backgroundColor: C.card, borderRadius: 14, borderWidth: 1, borderColor: C.line },
  on: { backgroundColor: C.ink, borderColor: C.ink },
});
