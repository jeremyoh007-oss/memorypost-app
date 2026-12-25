import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { PET_NAME_IDEAS, PET_NAME_MAX } from '@/data/characters';
import { C, F } from '@/theme/tokens';
import { Txt } from './Txt';

/** Name input with a few ideas to tap. Used on the first run and in "이름 바꾸기". */
export function NameField({ value, onChange, onSubmit }: { value: string; onChange: (v: string) => void; onSubmit: () => void }) {
  return (
    <View>
      <TextInput
        value={value}
        onChangeText={onChange}
        onSubmitEditing={onSubmit}
        maxLength={PET_NAME_MAX}
        placeholder={PET_NAME_IDEAS[0]}
        placeholderTextColor={C.icon3}
        returnKeyType="done"
        autoCorrect={false}
        accessibilityLabel="강아지 이름"
        style={s.input}
      />
      <Txt size={12} color={C.ink3} center style={{ marginTop: 8 }}>
        {PET_NAME_MAX}글자까지 쓸 수 있어요
      </Txt>
      <View style={s.ideas}>
        {PET_NAME_IDEAS.map((n) => {
          const on = value.trim() === n;
          return (
            <Pressable key={n} onPress={() => onChange(n)} accessibilityRole="button" accessibilityState={{ selected: on }} style={[s.chip, on && s.on]}>
              <Txt w={600} size={14} color={on ? '#fff' : C.ink} center>
                {n}
              </Txt>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  input: {
    height: 56,
    borderBottomWidth: 2,
    borderBottomColor: C.ink,
    textAlign: 'center',
    fontFamily: F.bold,
    fontWeight: '700',
    fontSize: 24,
    color: C.ink,
    outlineWidth: 0,
  },
  ideas: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginTop: 14 },
  chip: { minHeight: 44, minWidth: 64, paddingHorizontal: 14, borderRadius: 14, backgroundColor: C.card, borderWidth: 1, borderColor: C.line, justifyContent: 'center' },
  on: { backgroundColor: C.ink, borderColor: C.ink },
});
