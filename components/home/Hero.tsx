import { DEV_TOOLS } from '@/lib/devFlags';
import { Image } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SkyIcon } from '@/components/Icons';
import { Txt } from '@/components/Txt';
import { nameOf } from '@/data/characters';
import { CITIES } from '@/data/cities';
import { HEAD, IMAGES } from '@/data/images';
import { OUTFITS } from '@/data/outfits';
import { TOD, type Tod } from '@/data/tod';
import { useFrame } from '@/lib/frame';
import { eulReul, waGwa } from '@/lib/korean';
import { outfitImage, poseImage, type Pose } from '@/lib/pet';
import { dateLabel, daysBetween, dayKey, isDark, remainLabel } from '@/lib/time';
import { bondInfo, nextEvent, nowMs, petTap, scheduleEvents, scheduleKnown, wornOutfit } from '@/store/actions';
import { useGame } from '@/store/game';
import { setUI, useUI } from '@/store/ui';
import { SKY_LABEL } from '@/services/weather';
import { C } from '@/theme/tokens';
import { BondPill } from './BondRing';
import { Bubble } from './Bubble';
import { Hearts, Pet } from './Pet';

export const HERO_H = 400;

/** The room: greeting, date, brief, bond ring, and the pet (or the "on a trip" card). */
export function Hero({ tod, now, minute }: { tod: Tod; now: number; minute: number }) {
  const { width } = useFrame();
  const insets = useSafeAreaInsets();
  const g = useGame();
  const bubble = useUI((s) => s.bubble);
  const tempPose = useUI((s) => s.tempPose);
  const sad = useUI((s) => s.sad);
  const weather = useUI((s) => s.weather);
  useUI((s) => s.events); // re-render when the calendar loads
  useUI((s) => s.calStatus);
  const night = tod === 'night';

  const petW = width * 0.44;
  const petH = petW * (635 / 470);
  const pose: Pose = tempPose ?? (sad ? 'sad' : night ? 'sleep' : 'idle');
  const worn = wornOutfit(g);
  const img = poseImage(g.active, pose, worn);
  const bubbleBottom = 34 + petH * (HEAD[img] ?? 0.8) + (worn === 'none' ? 10 : 15); // hats reach a little higher
  const days = daysBetween(g.startedDay, dayKey(now)) + 1;

  const known = scheduleKnown();
  const nx = nextEvent(scheduleEvents(), minute);
  const briefTemp = weather ? (night ? weather.nightTemp ?? weather.temp : weather.temp) : null;
  const top = Math.max(insets.top, 20) + 8;
  const onLongPressDate = DEV_TOOLS ? () => setUI({ sheet: 'debug' }) : undefined;

  const trip = g.trip;
  const name = nameOf(g.active, g.petName);

  return (
    <View style={[s.hero, { height: HERO_H + Math.max(0, top - 56), backgroundColor: night ? C.night : C.bg }]}>

      <View style={[s.hello, { top }]}>
        <View style={s.helloRow}>
          <View style={{ flexShrink: 1 }}>
            <Pressable onLongPress={onLongPressDate} delayLongPress={600} accessibilityHint={DEV_TOOLS ? '길게 누르면 개발자 메뉴가 열려요' : undefined}>
              <Txt w={500} size={13} color={night ? 'rgba(255,255,255,0.6)' : C.ink3}>
                {dateLabel(now)}
              </Txt>
            </Pressable>
            <Txt w={700} size={26} lh={1.3} ls={-0.03} color={night ? '#fff' : C.ink} style={{ marginTop: 2 }}>
              {TOD[tod].greet}
            </Txt>
          </View>
          <BondPill lv={g.lv} bond={g.bond} label={g.petName ? `${waGwa(g.petName)} ${days}일째` : `함께한 지 ${days}일`} night={night} onPress={bondInfo} />
        </View>
        <View style={s.brief}>
          {weather && briefTemp !== null ? (
            <>
              <SkyIcon sky={weather.sky} night={night || isDark(Math.floor(minute / 60))} size={16} />
              <Txt w={500} size={13} color={night ? 'rgba(255,255,255,0.9)' : C.ink}>
                {briefTemp}° {SKY_LABEL[weather.sky]}
              </Txt>
              {known && <View style={[s.dot, { backgroundColor: night ? '#fff' : C.ink }]} />}
            </>
          ) : null}
          {known && (
            <Txt w={500} size={13} color={night ? 'rgba(255,255,255,0.9)' : C.ink} numberOfLines={1} style={{ flexShrink: 1 }}>
              {nx ? `${nx.start} ${nx.title}` : '남은 일정 없음'}
            </Txt>
          )}
        </View>
      </View>

      {trip ? (
        <View style={s.awayWrap}>
          <View style={s.away}>
            <Image source={IMAGES[outfitImage(trip.ch, trip.o)]} style={{ width: 52, aspectRatio: 470 / 635 }} contentFit="contain" />
            <View style={{ flex: 1 }}>
              <Txt w={700} size={15} lh={1.3}>
                {CITIES[trip.c].name} 여행 중
              </Txt>
              <Txt size={12.5} color={C.ink2}>
                {nameOf(trip.ch, g.petName)}
                {trip.o !== 'none' ? ` · ${OUTFITS[trip.o].name}` : ''} · 돌아오기까지{' '}
                {remainLabel(trip.endsAt - Math.max(now, nowMs()))}
              </Txt>
            </View>
          </View>
        </View>
      ) : (
        <>
          <Bubble text={bubble.text} k={bubble.key} bottom={bubbleBottom} />
          <View style={[s.petWrap, { left: (width - petW) / 2 }]}>
            <Pet img={img} width={petW} onPress={petTap} label={`${eulReul(name)} 쓰다듬기`} />
          </View>
          <Hearts x={width / 2} y={HERO_H - 34 - petH * 0.7 + Math.max(0, top - 56)} spread={petW} />
        </>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  hero: { position: 'relative', overflow: 'hidden' },
  hello: { position: 'absolute', left: 18, right: 18, zIndex: 3 },
  helloRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 },
  brief: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  dot: { width: 3, height: 3, borderRadius: 2, opacity: 0.4 },
  petWrap: { position: 'absolute', bottom: 34, zIndex: 2 },
  awayWrap: { position: 'absolute', left: 0, right: 0, bottom: 70, alignItems: 'center', zIndex: 3 },
  away: {
    width: '72%',
    backgroundColor: C.card,
    borderRadius: 22,
    paddingVertical: 14,
    paddingHorizontal: 16,
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
});
