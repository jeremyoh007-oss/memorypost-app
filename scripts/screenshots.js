// Takes the pictures in docs/screens from the built web app (390×844), first run included.
// Usage: npm run export:web
//        node scripts/serve-dist.js <absolute path of dist> 8081        (leave it running)
//        node scripts/screenshots.js docs/screens
// Needs Chrome and puppeteer-core. If it is installed elsewhere, set PUPPETEER to that folder and CHROME to chrome.exe.
const puppeteer = require(process.env.PUPPETEER || 'puppeteer-core');
const path = require('path');

const OUT = path.resolve(process.argv[2] || 'docs/screens');
const BASE = process.argv[3] || 'http://localhost:8081';
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/** A fresh visitor whose clock reads `hour`:20 today. */
async function visitor(browser, hour, height = 844) {
  const page = await (await browser.createBrowserContext()).newPage();
  await page.setViewport({ width: 390, height, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await page.emulateTimezone('Asia/Seoul');
  await page.evaluateOnNewDocument((h) => {
    const Real = Date;
    const n = new Real();
    const off = new Real(n.getFullYear(), n.getMonth(), n.getDate(), h, 20).getTime() - Real.now();
    window.Date = class extends Real {
      constructor(...a) {
        if (a.length) super(...a);
        else super(Real.now() + off);
      }
      static now() {
        return Real.now() + off;
      }
    };
  }, hour);
  page.on('pageerror', (e) => console.log('pageerror:', e.message));
  return page;
}

/** Taps a button or tab by its text or label. The last match is the one on top. */
async function tap(page, text, after = 900) {
  const at = await page.evaluate((t) => {
    const list = [...document.querySelectorAll('[role=button],[role=tab]')].filter((e) => {
      const name = `${e.getAttribute('aria-label') || ''}|${(e.innerText || '').trim()}`;
      return e.getBoundingClientRect().width > 0 && name.split('|').some((x) => x === t || (t.endsWith('…') && x.startsWith(t.slice(0, -1))) || (t.startsWith('…') && x.endsWith(t.slice(1))));
    });
    const e = list[list.length - 1];
    if (!e) return null;
    e.scrollIntoView({ block: 'center' });
    const r = e.getBoundingClientRect();
    return [r.x + r.width / 2, r.y + r.height / 2];
  }, text);
  if (!at) throw new Error(`button not found: ${text}`);
  await wait(120);
  await page.touchscreen.tap(...at);
  await wait(after);
}

(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--lang=ko-KR'] });
  const shot = async (page, name) => {
    await page.screenshot({ path: path.join(OUT, `${name}.png`) });
    console.log('shot', name);
  };
  const open = async (page, url) => {
    await page.goto(BASE + url, { waitUntil: 'networkidle2', timeout: 90_000 });
    await wait(2500);
  };

  // first run, on a new save
  const a = await visitor(browser, 14);
  await open(a, '/');
  await shot(a, '01-first-hello');
  await tap(a, '만나러 가기');
  await tap(a, '보리');
  await shot(a, '02-first-name');
  await tap(a, '보리로 할게요');
  await tap(a, '경기도');
  await shot(a, '03-first-region');
  await tap(a, '보리와 시작하기', 4500);
  await shot(a, '04-home-first-day');

  // the lived-in state (?demo): a trip, its postcard, the hidden friend
  const b = await visitor(browser, 14);
  await open(b, '/?demo');
  await shot(b, '10-home-day');
  await tap(b, '보내기');
  await shot(b, '11-travel-sheet');
  await tap(b, '…로 보내기', 1300);
  await shot(b, '12-depart');
  await wait(3200);
  await shot(b, '13-on-trip');
  await tap(b, '바로 도착…', 1300);
  await shot(b, '14-arrived');
  await tap(b, '열어 보기');
  await shot(b, '15-envelope');
  await tap(b, '봉투 열기', 1600);
  await shot(b, '16-postcard-front');
  await tap(b, '편지 읽기', 1200);
  await shot(b, '17-postcard-back');
  await tap(b, '엽서함에 넣기', 3800);
  await shot(b, '18-new-friend');
  await tap(b, '나중에');
  await tap(b, '엽서함', 1300);
  await shot(b, '20-album');
  await tap(b, '옷장', 1300);
  await shot(b, '21-wardrobe');
  await tap(b, '친구들', 1300);
  await shot(b, '22-friends');
  await tap(b, '4,400원');
  await shot(b, '23-store-sheet');

  const c = await visitor(browser, 22);
  await open(c, '/?demo');
  await shot(c, '30-home-night');

  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
