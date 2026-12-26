import { useState } from 'react';

import { NameField } from '@/components/NameField';
import { Sheet } from '@/components/Sheet';
import { Btn } from '@/components/ui';
import { euro } from '@/lib/korean';
import { renamePet } from '@/store/actions';
import { useGame } from '@/store/game';
import { setUI, useUI } from '@/store/ui';

/** 이름 바꾸기, opened from the dog's card on the friends tab. */
export function NameSheet() {
  const visible = useUI((s) => s.sheet === 'name');
  const saved = useGame((s) => s.petName);
  const [name, setName] = useState(saved);
  const [was, setWas] = useState(visible);
  if (visible !== was) {
    setWas(visible);
    if (visible) setName(saved);
  }
  const clean = name.trim();
  const save = () => {
    if (clean) renamePet(clean);
  };
  return (
    <Sheet
      visible={visible}
      onClose={() => setUI({ sheet: null })}
      title="이름 바꾸기"
      sub="엽서 끝에도 이 이름으로 적혀요."
      footer={<Btn title={clean ? `${euro(clean)} 할게요` : '이름을 적어 주세요'} disabled={!clean} onPress={save} />}
    >
      <NameField value={name} onChange={setName} onSubmit={save} />
    </Sheet>
  );
}
