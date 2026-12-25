import { DEMO, DEV_TOOLS } from '@/lib/devFlags';
import { Image } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';

import { IconTicket } from '@/components/Icons';
import { Txt } from '@/components/Txt';
import { nameOf } from '@/data/characters';
import { CITIES } from '@/data/cities';
import { IMAGES } from '@/data/images';
import { OUTFITS } from '@/data/outfits';
import { iGa } from '@/lib/korean';
import { arrive, CARE_TICKET_DAYS, openMail, openTravel } from '@/store/actions';
import { useGame } from '@/store/game';
import { C } from '@/theme/tokens';

/** Travel card: first trip or ticket → on trip ("바로 도착" in dev and ?demo) → postcard arrived → when the next ticket comes. */
export function EventCard() {
  const tickets = useGame((s) => s.tickets);
  const trip = useGame((s) => s.trip);
  const arrived = useGame((s) => s.arrived);
  const petName = useGame((s) => s.petName);
  const first = useGame((s) => s.tripN === 0);
  const careDays = useGame((s) => s.careDays);
  const canSkip = DEV_TOOLS || DEMO;

  if (arrived) {
    const c = CITIES[arrived.c];
    return (
      <Shell
        thumb={<Image source={IMAGES[c.bg]} style={StyleSheet.absoluteFill} contentFit="cover" />}
        small="엽서 도착"
        title={`${c.name}에서 엽서가 왔어요`}
        sub={`${iGa(nameOf(arrived.ch, petName))}${arrived.o === 'none' ? '' : ` ${OUTFITS[arrived.o].word}`} 다녀왔어요`}
        cta="열어 보기"
        onPress={openMail}
      />
    );
  }
  if (trip) {
    const c = CITIES[trip.c];
    return (
      <Shell
        thumb={<Image source={IMAGES[c.bg]} style={StyleSheet.absoluteFill} contentFit="cover" />}
        small="기다리는 엽서"
        title="돌아오면 여기에 엽서가 와요"
        sub={trip.d === '1m' ? '1분이면 와요. 잠깐만 기다려 주세요' : '앱을 닫아 두어도 여행은 계속돼요'}
        cta="바로 도착"
        ctaSub={canSkip ? '체험용' : undefined}
        onPress={canSkip ? () => arrive() : undefined}
      />
    );
  }
  if (first || tickets > 0) {
    return (
      <Shell
        thumb={<IconTicket size={30} color={C.ink} />}
        small={first ? '첫 여행' : tickets > 1 ? `여행 티켓 ${tickets}장` : '여행 티켓'}
        title={first ? '첫 여행을 보내 볼까요?' : '여행 티켓이 도착했어요'}
        sub={first ? '1분이면 엽서를 들고 돌아와요' : '옷과 도시를 골라 보내 주세요'}
        cta="보내기"
        onPress={openTravel}
      />
    );
  }
  return (
    <Shell
      thumb={<IconTicket size={30} color={C.icon3} />}
      small="여행 티켓"
      title="월요일에 새 티켓이 와요"
      sub={`오늘의 돌봄을 ${CARE_TICKET_DAYS - careDays}번 더 채우면 한 장 더 와요`}
    />
  );
}

function Shell({
  thumb,
  small,
  title,
  sub,
  cta,
  ctaSub,
  onPress,
}: {
  thumb: React.ReactNode;
  small: string;
  title: string;
  sub: string;
  cta?: string;
  ctaSub?: string;
  onPress?: () => void;
}) {
  return (
    <View style={s.wrap}>
      <View style={s.thumb}>{thumb}</View>
      <View style={s.tx}>
        <Txt w={600} size={12} color={C.ink3} lh={1.4}>
          {small}
        </Txt>
        <Txt w={700} size={15} lh={1.35} style={{ marginTop: 1, marginBottom: 2 }}>
          {title}
        </Txt>
        <Txt size={12.5} color={C.ink2} lh={1.4}>
          {sub}
        </Txt>
      </View>
      {onPress ? (
        <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [s.go, pressed && { opacity: 0.85 }]}>
          <Txt w={600} size={13} color="#fff" lh={1.25} center>
            {cta}
          </Txt>
          {ctaSub ? (
            <Txt w={500} size={12} color="rgba(255,255,255,0.75)" lh={1.2} center>
              {ctaSub}
            </Txt>
          ) : null}
        </Pressable>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { borderRadius: 20, padding: 14, flexDirection: 'row', gap: 14, alignItems: 'center', overflow: 'hidden', backgroundColor: C.card },
  thumb: {
    width: 56,
    height: 56,
    borderRadius: 14,
    backgroundColor: C.bg,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  tx: { flex: 1, minWidth: 0 },
  go: { backgroundColor: C.ink, borderRadius: 999, minHeight: 44, justifyContent: 'center', paddingVertical: 5, paddingHorizontal: 16 },
});
