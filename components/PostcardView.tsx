import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { CH } from '@/data/characters';
import { CITIES } from '@/data/cities';
import { OUTFITS } from '@/data/outfits';
import { canSaveCard, saveCard } from '@/lib/shareCard';
import { toast } from '@/store/actions';
import { useGame, type Card } from '@/store/game';
import { C } from '@/theme/tokens';
import { Postcard } from './Postcard';
import { Txt } from './Txt';
import { Btn } from './ui';

/** "부산에서 · 밀짚모자 쓰고" */
const captionOf = (card: Card) =>
  [`${CITIES[card.c].name}에서`, card.ch === 'dog' ? '' : CH[card.ch].name, OUTFITS[card.o].word].filter(Boolean).join(' · ');

/** A postcard to turn over and save, on a dark backdrop. Used for new mail and for reading the album again. */
export function PostcardView({ card, note, action }: { card: Card; note?: string; action?: ReactNode }) {
  const petName = useGame((s) => s.petName);
  const [flipped, setFlipped] = useState(false);
  const [busy, setBusy] = useState(false);
  const city = CITIES[card.c];

  const save = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const r = await saveCard(card, petName);
      if (r === 'saved') toast('엽서를 사진으로 저장했어요');
    } catch {
      toast('사진을 만들지 못했어요. 다시 눌러 주세요');
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={s.wrap}>
      <Postcard card={card} flipped={flipped} />
      <View style={{ marginTop: 18, alignItems: 'center' }}>
        <Txt w={600} size={15} color="#fff" center>
          {captionOf(card)}
        </Txt>
        {note ? (
          <Txt size={12.5} color="rgba(255,255,255,0.7)" center>
            {note}
          </Txt>
        ) : null}
      </View>
      <View style={s.actions}>
        <Btn title={flipped ? '앞면 보기' : '편지 읽기'} variant="ghost" small style={s.half} onPress={() => setFlipped((f) => !f)} />
        {canSaveCard ? <Btn title={busy ? '만드는 중…' : '사진으로 저장'} variant="ghost" small style={s.half} onPress={save} /> : null}
      </View>
      {action ? <View style={{ marginTop: 10 }}>{action}</View> : null}
      {city.places ? (
        <View style={[s.places, !flipped && { opacity: 0 }]} aria-hidden={!flipped}>
          <Txt w={700} size={13} style={{ marginBottom: 6 }}>
            다음에 같이 가 볼 곳 · {city.name}
          </Txt>
          {city.places.map(([k, v]) => (
            <View key={k} style={{ flexDirection: 'row', gap: 10 }}>
              <Txt w={600} size={13} color={C.ink2} lh={1.6} style={{ width: 82 }}>
                {k}
              </Txt>
              <Txt size={13} lh={1.6} style={{ flex: 1 }}>
                {v}
              </Txt>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { width: '100%', maxWidth: 480, alignSelf: 'center' },
  places: { backgroundColor: 'rgba(255,255,255,0.96)', borderRadius: 16, paddingVertical: 14, paddingHorizontal: 16, marginTop: 18 },
  actions: { flexDirection: 'row', gap: 10, marginTop: 18 },
  half: { flex: 1, width: undefined },
});
