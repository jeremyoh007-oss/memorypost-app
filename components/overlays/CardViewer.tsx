import { BlurView } from 'expo-blur';
import { Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PostcardView } from '@/components/PostcardView';
import { Btn } from '@/components/ui';
import { cardKey } from '@/store/game';
import { setUI, useUI } from '@/store/ui';

/** A postcard taken out of the album: read the letter again, or save it as a picture. */
export function CardViewer() {
  const card = useUI((s) => s.viewCard);
  const insets = useSafeAreaInsets();
  if (!card) return null;
  const close = () => setUI({ viewCard: null });
  return (
    <View style={StyleSheet.absoluteFill}>
      {Platform.OS !== 'android' ? <BlurView intensity={25} tint="dark" style={StyleSheet.absoluteFill} /> : null}
      <Pressable style={[StyleSheet.absoluteFill, s.bg]} onPress={close} accessibilityLabel="닫기" />
      <ScrollView
        pointerEvents="box-none"
        contentContainerStyle={[s.scroll, { paddingTop: Math.max(insets.top, 20) + 24, paddingBottom: Math.max(insets.bottom, 16) + 20 }]}
        showsVerticalScrollIndicator={false}
      >
        <PostcardView key={cardKey(card)} card={card} action={<Btn title="닫기" variant="white" small onPress={close} />} />
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  bg: { backgroundColor: 'rgba(17,18,22,0.72)' },
  scroll: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 18 },
});
