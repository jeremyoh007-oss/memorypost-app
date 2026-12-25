import { Image } from 'expo-image';
import { usePathname } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

import { Txt } from '@/components/Txt';
import { Btn } from '@/components/ui';
import { CH } from '@/data/characters';
import { CHAR_ASPECT, IMAGES } from '@/data/images';
import { useFrame } from '@/lib/frame';
import { switchCharAndGoHome } from '@/store/actions';
import { game } from '@/store/game';
import { setUI, useUI } from '@/store/ui';
import { C } from '@/theme/tokens';

/**
 * Night sky behind a new friend: two layers of small stars that twinkle in turn.
 * No light rays or sunburst shapes here (jeremy's design rule).
 */
type Star = { x: number; y: number; r: number; o: number };
const makeStars = (count: number, seed: number): Star[] => {
  // Small seeded generator so the sky is the same on every open.
  let n = seed;
  const next = () => {
    n = (n * 16807) % 2147483647;
    return n / 2147483647;
  };
  return Array.from({ length: count }, () => ({ x: next(), y: next(), r: 0.7 + next() * 1.3, o: 0.25 + next() * 0.5 }));
};
const SKY_A = makeStars(34, 20261);
const SKY_B = makeStars(26, 71117);

function Stars({ stars, width, height }: { stars: Star[]; width: number; height: number }) {
  return (
    <Svg width={width} height={height}>
      {stars.map((st, i) => (
        <Circle key={i} cx={st.x * width} cy={st.y * height} r={st.r} fill="#fff" opacity={st.o} />
      ))}
    </Svg>
  );
}

/** "새 친구가 생겼어요!" / "구매 완료!" full-screen celebration. */
export function NewFriendOverlay() {
  const nf = useUI((s) => s.newFriend);
  const pathname = usePathname();
  const close = () => {
    setUI({ newFriend: null });
    if (pathname === '/friends') game().set({ friendNew: false });
  };
  const { width, height } = useFrame();
  const twinkle = useSharedValue(0);
  const pop = useSharedValue(0);

  useEffect(() => {
    if (!nf) return;
    twinkle.set(0);
    twinkle.set(withRepeat(withTiming(1, { duration: 2600, easing: Easing.inOut(Easing.quad) }), -1, true));
    pop.set(0);
    pop.set(withTiming(1, { duration: 700, easing: Easing.bezier(0.2, 1.5, 0.4, 1) }));
  }, [nf, twinkle, pop]);

  const skyA = useAnimatedStyle(() => ({ opacity: 0.45 + 0.55 * twinkle.value }));
  const skyB = useAnimatedStyle(() => ({ opacity: 1 - 0.55 * twinkle.value }));
  const popSt = useAnimatedStyle(() => ({
    opacity: Math.min(1, pop.value * 1.5),
    transform: [{ translateY: (1 - pop.value) * 0.3 * width * 0.62 * 1.35 }, { scale: 0.3 + 0.7 * pop.value }],
  }));

  if (!nf) return null;
  const c = CH[nf.ch];
  const buy = nf.mode === 'buy';
  const cx = width / 2;
  const cy = height * 0.42;

  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: C.night }]}>
      <Svg style={StyleSheet.absoluteFill} width={width} height={height}>
        <Defs>
          <RadialGradient id="nfbg" cx={cx} cy={cy} r={Math.max(width, height) * 0.7} gradientUnits="userSpaceOnUse">
            <Stop offset="0" stopColor="#2C2D33" />
            <Stop offset="0.7" stopColor={C.night} />
          </RadialGradient>
        </Defs>
        <Rect x={0} y={0} width={width} height={height} fill="url(#nfbg)" />
      </Svg>
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, skyA]}>
        <Stars stars={SKY_A} width={width} height={height} />
      </Animated.View>
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, skyB]}>
        <Stars stars={SKY_B} width={width} height={height} />
      </Animated.View>
      <View style={s.center}>
        <Txt w={600} size={14} color="rgba(255,255,255,0.85)">
          {buy ? '구매 완료!' : '새 친구가 생겼어요!'}
        </Txt>
        <Animated.View style={[{ width: width * 0.62, marginTop: 10, marginBottom: 4 }, popSt]}>
          <Image source={IMAGES[c.idle]} style={{ width: '100%', aspectRatio: CHAR_ASPECT }} contentFit="contain" />
        </Animated.View>
        <Txt w={700} size={28} ls={-0.03} color="#fff" lh={1.3}>
          {c.name}
        </Txt>
        <Txt size={13} color="rgba(255,255,255,0.75)" style={{ marginTop: 4 }}>
          {nf.why}
        </Txt>
        <View style={s.actions}>
          <Btn title="나중에" variant="ghost" small style={{ flex: 1, width: undefined }} onPress={close} />
          <Btn
            title={buy ? '이제 같이 해 봐요!' : '지금 함께하기'}
            variant="white"
            small
            style={{ flex: 1, width: undefined }}
            onPress={() => {
              close();
              switchCharAndGoHome(nf.ch);
            }}
          />
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 60, paddingHorizontal: 18, paddingBottom: 30 },
  actions: { flexDirection: 'row', gap: 8, width: '100%', marginTop: 24 },
});
