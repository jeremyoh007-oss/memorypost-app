import { RegionGrid } from '@/components/RegionGrid';
import { Sheet } from '@/components/Sheet';
import { useGame } from '@/store/game';
import { setUI, useUI } from '@/store/ui';

/** Pick one of the 17 시·도 for weather. No GPS or location permission. */
export function RegionSheet() {
  const visible = useUI((s) => s.sheet === 'region');
  const region = useGame((s) => s.weatherRegion);
  const set = useGame((s) => s.set);
  return (
    <Sheet visible={visible} onClose={() => setUI({ sheet: null })} title="지역 고르기" sub="위치 권한 없이, 고른 지역의 날씨만 보여 드려요.">
      <RegionGrid
        value={region}
        onPick={(id) => {
          if (id !== region) {
            set({ weatherRegion: id });
            setUI({ weather: null, weatherFailed: false });
          }
          setUI({ sheet: null });
        }}
      />
    </Sheet>
  );
}
