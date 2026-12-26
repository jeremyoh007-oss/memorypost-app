import { Image } from 'expo-image';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { NameField } from '@/components/NameField';
import { RegionGrid } from '@/components/RegionGrid';
import { Txt } from '@/components/Txt';
import { Btn } from '@/components/ui';
import { CHAR_ASPECT, IMAGES, type ImageKey } from '@/data/images';
import type { RegionId } from '@/data/regions';
import { euro, waGwa } from '@/lib/korean';
import { finishWelcome } from '@/store/actions';
import { useGame } from '@/store/game';
import { C } from '@/theme/tokens';

type Step = 'hello' | 'name' | 'region';
const PIC: Record<Step, ImageKey> = { hello: 'pet_wave', name: 'pet_idle', region: 'pet_happy' };

/** First run: meet the dog → name it → pick a region. Shown once, until `onboarded`. */
export function WelcomeOverlay() {
  const onboarded = useGame((s) => s.onboarded);
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const [step, setStep] = useState<Step>('hello');
  const [name, setName] = useState('');
  const [region, setRegion] = useState<RegionId | null>(null);
  const [was, setWas] = useState(onboarded);
  if (onboarded !== was) {
    setWas(onboarded);
    if (!onboarded) {
      setStep('hello');
      setName('');
      setRegion(null);
    }
  }
  if (onboarded) return null;

  const clean = name.trim();
  const toRegion = () => setStep('region');
  const picH = step === 'hello' ? Math.min(320, height * 0.4) : Math.min(170, height * 0.2);

  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: C.bg }]}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={[s.body, { paddingTop: Math.max(insets.top, 20) + 16 }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Image source={IMAGES[PIC[step]]} style={{ height: picH, aspectRatio: CHAR_ASPECT }} contentFit="contain" transition={0} accessibilityLabel="강아지" />
          {step === 'hello' ? (
            <View style={s.copy}>
              <Txt w={700} size={32} ls={-0.03} lh={1.3} center>
                어서 와요!
              </Txt>
              <Txt size={15} color={C.ink2} lh={1.6} center style={{ marginTop: 10 }}>
                {'오늘부터 함께할 강아지예요.\n날마다 인사하고, 여행을 보내면\n엽서를 들고 돌아와요.'}
              </Txt>
            </View>
          ) : step === 'name' ? (
            <View style={s.copy}>
              <Txt w={700} size={24} ls={-0.03} lh={1.3} center style={{ marginBottom: 16 }}>
                이름을 지어 주세요
              </Txt>
              <NameField value={name} onChange={setName} onSubmit={() => clean && toRegion()} />
            </View>
          ) : (
            <View style={s.copy}>
              <Txt w={700} size={24} ls={-0.03} lh={1.3} center>
                어디에 사세요?
              </Txt>
              <Txt size={13} color={C.ink2} center style={{ marginTop: 4, marginBottom: 14 }}>
                위치 권한 없이, 고른 지역의 날씨만 알려 드려요.
              </Txt>
              <RegionGrid value={region} onPick={setRegion} />
            </View>
          )}
        </ScrollView>
        <View style={[s.foot, { paddingBottom: Math.max(insets.bottom, 12) + 12 }]}>
          {step === 'hello' ? (
            <Btn title="만나러 가기" onPress={() => setStep('name')} />
          ) : step === 'name' ? (
            <>
              <Btn title={clean ? `${euro(clean)} 할게요` : '이름을 적어 주세요'} disabled={!clean} onPress={toRegion} />
              <Pressable onPress={() => { setName(''); toRegion(); }} accessibilityRole="button" style={s.skip}>
                <Txt w={500} size={14} color={C.ink2} center>
                  나중에 지을게요
                </Txt>
              </Pressable>
            </>
          ) : (
            <Btn
              title={region ? (clean ? `${waGwa(clean)} 시작하기` : '시작하기') : '지역을 골라 주세요'}
              disabled={!region}
              onPress={() => region && finishWelcome(clean, region)}
            />
          )}
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const s = StyleSheet.create({
  body: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 22, paddingBottom: 16 },
  copy: { width: '100%', maxWidth: 420, marginTop: 18 },
  foot: { width: '100%', maxWidth: 464, alignSelf: 'center', paddingHorizontal: 22, paddingTop: 8 },
  skip: { minHeight: 44, justifyContent: 'center', marginTop: 4 },
});
