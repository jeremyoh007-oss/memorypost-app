import { nameOf } from '@/data/characters';
import { CITIES } from '@/data/cities';
import { IMAGES, type ImageKey } from '@/data/images';
import { iGa } from '@/lib/korean';
import { letterFor } from '@/lib/letter';
import { outfitImage } from '@/lib/pet';
import type { Card } from '@/store/game';
import { C } from '@/theme/tokens';

export const canSaveCard = true;

const W = 1080;
const H = 1350;
const LETTER = '"Gowun Batang", serif';
const SANS = '"Pretendard Variable", Pretendard, "Noto Sans KR", sans-serif';

// On web, Metro turns `require('x.webp')` into { uri, width, height }.
const srcOf = (k: ImageKey) => (IMAGES[k] as unknown as { uri: string }).uri;
const load = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const i = new window.Image();
    i.onload = () => resolve(i);
    i.onerror = () => reject(new Error(`image ${src}`));
    i.src = src;
  });

/** Breaks a line between words so it fits `max` pixels (Korean keeps words whole). */
function wrap(x: CanvasRenderingContext2D, text: string, max: number): string[] {
  const out: string[] = [];
  let line = '';
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (line && x.measureText(next).width > max) {
      out.push(line);
      line = word;
    } else line = next;
  }
  if (line) out.push(line);
  return out;
}

/** The postcard (picture side) above its letter, as one 1080×1350 picture. */
export async function drawCard(card: Card, petName: string): Promise<Blob> {
  const letter = letterFor(card);
  const [bg, pet] = await Promise.all([load(srcOf(CITIES[card.c].bg)), load(srcOf(outfitImage(card.ch, card.o)))]);
  await Promise.all([document.fonts.load(`42px ${LETTER}`, letter), document.fonts.load(`600 28px ${SANS}`, `추억 우체국 · AI로 그린 그림 ${CITIES[card.c].name}에서 보냄`)]).catch(() => {});

  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const x = cv.getContext('2d');
  if (!x) throw new Error('no canvas');
  x.fillStyle = C.card;
  x.fillRect(0, 0, W, H);

  // paper
  const p = { x: 56, y: 56, w: W - 112, h: H - 112 };
  x.save();
  x.shadowColor = 'rgba(0,0,0,0.12)';
  x.shadowBlur = 40;
  x.shadowOffsetY = 14;
  x.fillStyle = C.paper;
  x.fillRect(p.x, p.y, p.w, p.h);
  x.restore();

  // picture: background cover-fitted, the friend standing on the bottom edge
  const s = { x: p.x + 24, y: p.y + 24, w: p.w - 48, h: Math.round(((p.w - 48) * 640) / 900) };
  x.save();
  x.beginPath();
  x.rect(s.x, s.y, s.w, s.h);
  x.clip();
  const k = Math.max(s.w / bg.width, s.h / bg.height);
  x.drawImage(bg, s.x + (s.w - bg.width * k) / 2, s.y + (s.h - bg.height * k) / 2, bg.width * k, bg.height * k);
  const ph = s.h * 0.76;
  const pw = (ph * pet.width) / pet.height;
  const cx = s.x + s.w / 2;
  const base = s.y + s.h * 0.98;
  x.save();
  x.translate(cx, base - 4);
  x.scale(1, 0.16);
  const g = x.createRadialGradient(0, 0, 0, 0, 0, pw * 0.34);
  g.addColorStop(0, 'rgba(0,0,0,0.35)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g;
  x.fillRect(-pw / 2, -pw / 2, pw, pw);
  x.restore();
  x.drawImage(pet, cx - pw / 2, base - ph, pw, ph);
  x.restore();

  const lx = p.x + 64;
  const lw = p.w - 128;
  const top = s.y + s.h;

  // stamp: on the letter side, like a real postcard
  const st = { w: 104, h: 128 };
  x.save();
  x.translate(lx + lw - st.w / 2 - 6, top + 26 + st.h / 2);
  x.rotate((3 * Math.PI) / 180);
  x.shadowColor = 'rgba(0,0,0,0.2)';
  x.shadowBlur = 8;
  x.shadowOffsetY = 3;
  x.fillStyle = C.paper;
  x.fillRect(-st.w / 2, -st.h / 2, st.w, st.h);
  x.shadowColor = 'transparent';
  x.fillStyle = '#E9D9C4';
  x.fillRect(-st.w / 2 + 8, -st.h / 2 + 8, st.w - 16, st.h - 16);
  const sh = st.h - 22;
  const sw = (sh * pet.width) / pet.height;
  x.drawImage(pet, -sw / 2, st.h / 2 - 8 - sh, sw, sh);
  x.restore();

  // letter
  let y = top + 100;
  x.fillStyle = C.letterInk;
  x.textBaseline = 'alphabetic';
  x.font = `42px ${LETTER}`;
  x.fillText('보고 싶은 주인님께,', lx, y);
  // one sentence per line where it fits; a short letter starts lower, clear of the stamp
  const lines = letter.split(/(?<=[.!?])\s+/).flatMap((t) => wrap(x, t, lw));
  y += lines.length > 3 ? 98 : 114;
  for (const line of lines) {
    x.fillText(line, lx, y);
    y += 62;
  }
  x.textAlign = 'right';
  x.fillText(`— ${iGa(nameOf(card.ch, petName))}`, lx + lw, p.y + p.h - 132);

  // foot
  x.strokeStyle = C.letterLine;
  x.lineWidth = 2;
  x.beginPath();
  x.moveTo(lx, p.y + p.h - 92);
  x.lineTo(lx + lw, p.y + p.h - 92);
  x.stroke();
  x.fillStyle = C.ink3;
  x.font = `600 28px ${SANS}`;
  x.fillText(`${CITIES[card.c].name}에서 보냄`, lx + lw, p.y + p.h - 44);
  x.textAlign = 'left';
  x.fillText('추억 우체국 · AI로 그린 그림', lx, p.y + p.h - 44);

  return new Promise((resolve, reject) => cv.toBlob((b) => (b ? resolve(b) : reject(new Error('no blob'))), 'image/png'));
}

/** Phones: the system share sheet. Elsewhere: a download. */
export async function saveCard(card: Card, petName: string): Promise<'shared' | 'saved' | 'cancelled'> {
  const blob = await drawCard(card, petName);
  const file = new File([blob], `추억우체국_${CITIES[card.c].name}.png`, { type: 'image/png' });
  const touch = window.matchMedia('(pointer: coarse)').matches;
  if (touch && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return 'shared';
    } catch (e) {
      if ((e as Error).name === 'AbortError') return 'cancelled';
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
  return 'saved';
}
