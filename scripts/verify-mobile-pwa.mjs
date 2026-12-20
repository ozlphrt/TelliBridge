import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const URL = process.env.PREVIEW_URL || 'http://localhost:4177/';
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const SHOT_DIR = 'C:\\Users\\ozalp\\.gemini\\antigravity\\brain\\2fc65896-8e46-4d1d-b23a-fcc31bae0c8e\\scratch';

function pass(label) {
  console.log(`PASS: ${label}`);
}

async function assertNoHorizontalOverflow(page, stageName) {
  const { scrollWidth, innerWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  assert.ok(
    scrollWidth <= innerWidth,
    `Horizontal overflow at "${stageName}": scrollWidth=${scrollWidth} > innerWidth=${innerWidth}`,
  );
}

async function main() {
  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
  });

  const consoleErrors = [];
  const pageErrors = [];

  try {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
      locale: 'tr-TR',
    });
    const page = await context.newPage();

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        const text = msg.text();
        // Offline reload intentionally triggers a failed network fetch before SW falls back to cached index.html
        if (text.includes('ERR_INTERNET_DISCONNECTED') || text.includes('Failed to load resource')) {
          return;
        }
        consoleErrors.push(text);
      }
    });
    page.on('pageerror', (err) => {
      pageErrors.push(err.message);
    });

    // 1. Load initial screen online
    await page.goto(URL, { waitUntil: 'networkidle' });
    await page.getByText('Kararın ne olur?').waitFor({ state: 'visible' });
    await assertNoHorizontalOverflow(page, 'initial');
    await page.screenshot({ path: `${SHOT_DIR}\\after-mobile-initial.png`, fullPage: true });
    pass('1. Initial mobile screen loaded (390x844) with no horizontal overflow');

    // 2. Manifest and icons return HTTP 200
    const manifestHref = await page.locator('link[rel="manifest"]').getAttribute('href');
    assert.ok(manifestHref, 'Missing <link rel="manifest">');
    const assetPaths = [
      './manifest.webmanifest',
      './icons/icon-192.png',
      './icons/icon-512.png',
      './icons/icon-maskable-512.png',
      './icons/apple-touch-icon.png',
    ];
    for (const rel of assetPaths) {
      const target = new globalThis.URL(rel, URL).toString();
      const res = await page.request.get(target);
      assert.equal(res.status(), 200, `Expected HTTP 200 for ${target}, got ${res.status()}`);
    }
    pass('2. Manifest and all 4 PWA PNG icons returned HTTP 200');

    // 3. Initial Turkish UI & hidden state checks
    const bodyText = await page.locator('body').innerText();
    for (const expected of [
      'Briç Karar Laboratuvarı',
      'G1 • Zon',
      'İnceleme bekliyor (taslak)',
      'Sıra: Güney (Sen)',
      'K-G Zonda',
      'D-B Zonsuz',
      '1♣ – Pas – 1♠ – Pas – 2♠ – Pas – 3♦ – Pas – ?',
    ]) {
      assert.ok(bodyText.includes(expected), `Missing initial UI text: "${expected}"`);
    }
    assert.equal(await page.getByTestId('hand-stats').count(), 0, 'HCP stats should be hidden by default');
    assert.ok(!bodyText.includes('Kuzey — Ortağın Eli'), 'Partner hand must be hidden before reveal');
    assert.ok(!bodyText.includes('+620'), 'Score +620 must be hidden before reveal');
    assert.ok(!bodyText.includes('+600'), 'Score +600 must be hidden before reveal');
    pass('3. Turkish UI, auction, vulnerability, turn banner, and hidden partner/scores verified');

    // 4. Agreement drawer opens on one tap
    await page.getByRole('button', { name: /Bu elde oynanan anlaşma/i }).click();
    await page.getByText(/evrensel bir anlamı yoktur/i).waitFor({ state: 'visible' });
    pass('4. Agreement drawer opens on one tap and states 3♦ is not universal');

    // 5. Service Worker registers, activates, and controls after reload
    await page.evaluate(async () => {
      const reg = await navigator.serviceWorker.ready;
      if (!reg.active) throw new Error('Service Worker did not become active');
    });
    await page.reload({ waitUntil: 'networkidle' });
    const hasController = await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
      return navigator.serviceWorker.controller !== null;
    });
    assert.ok(hasController, 'Service Worker did not take control after reload');
    pass('5. Service Worker registered, activated, and controls page after online reload');

    // 6. Select 4♠ + 1st reason (no submit), reload online, assert persistence
    await page.getByRole('radio', { name: /4 Pik/i }).click();
    const reason1 = page.getByLabel(/14 HCP ile 2♠ üst sınırındayım/i);
    await reason1.check();
    await page.waitForTimeout(250);

    await page.reload({ waitUntil: 'networkidle' });
    await page.getByText('Kararın ne olur?').waitFor({ state: 'visible' });
    assert.equal(
      await page.getByRole('radio', { name: /4 Pik/i }).getAttribute('aria-checked'),
      'true',
      'Selected bid 4♠ should persist across online reload',
    );
    assert.ok(await reason1.isChecked(), 'Selected reason 1 should persist across online reload');
    pass('6. In-progress selection (4♠ + 1 reason) persisted across online reload');

    // 7. Go OFFLINE, reload, verify app loads from cache and draft persists
    await context.setOffline(true);
    await page.reload({ waitUntil: 'load' });
    await page.getByText('Kararın ne olur?').waitFor({ state: 'visible' });
    const offlinePill = await page.getByText('Çevrimdışı mod').isVisible();
    assert.ok(offlinePill, 'Connection pill should show "Çevrimdışı mod" when offline');
    assert.equal(
      await page.getByRole('radio', { name: /4 Pik/i }).getAttribute('aria-checked'),
      'true',
      'Selected bid 4♠ should persist across offline reload',
    );
    assert.ok(await page.getByLabel(/14 HCP ile 2♠ üst sınırındayım/i).isChecked(), 'Reason 1 should persist offline');
    pass('7. Offline reload succeeded from SW cache with "Çevrimdışı mod" and draft preserved');

    // 8. Complete choose → submit while offline; verify Hint stage only
    await page.getByLabel(/1♣ açışı sinek keseri vadetmez/i).check();
    await page.getByRole('button', { name: 'Kararımı gönder' }).click();
    await page.getByTestId('hint-stage').waitFor({ state: 'visible' });
    await page.screenshot({ path: `${SHOT_DIR}\\after-mobile-hint.png`, fullPage: true });
    const hintText = await page.locator('body').innerText();
    assert.ok(!hintText.includes('Kuzey — Ortağın Eli'), 'Partner hand must remain hidden in Hint stage');
    assert.ok(!hintText.includes('+620'), 'Score +620 must remain hidden in Hint stage');
    assert.ok(!hintText.includes('+600'), 'Score +600 must remain hidden in Hint stage');
    pass('8. Offline submit reached Hint stage with partner hand and scores still hidden');

    // 9. Reload again while STILL offline; verify Hint stage persists
    await page.waitForTimeout(250);
    await page.reload({ waitUntil: 'load' });
    await page.getByTestId('hint-stage').waitFor({ state: 'visible' });
    pass('9. Second offline reload preserved Hint stage');

    // 10. Reveal detailed explanation while offline
    await page.getByRole('button', { name: 'Ayrıntıyı göster' }).click();
    await page.getByTestId('revealed-stage').waitFor({ state: 'visible' });
    const revealedText = await page.getByTestId('revealed-stage').innerText();
    for (const expected of [
      '1. Bölüm',
      'Karar Anında Bilinenler',
      'Tercih edilen',
      'Temel unsurları kapsıyor',
      '2. Bölüm',
      'Sonradan Öğrenilenler',
      'Kuzey — Ortağın Eli (13 kart)',
      'matchpoints',
      'yüzdesi gösterilmemektedir',
    ]) {
      assert.ok(
        revealedText.toLocaleLowerCase('tr-TR').includes(expected.toLocaleLowerCase('tr-TR')),
        `Missing revealed text: "${expected}"`,
      );
    }
    const card4S = await page.getByTestId('comparison-4S').innerText();
    assert.ok(card4S.includes('Deklaran: Kuzey'), '4♠ declarer must be Kuzey');
    assert.ok(card4S.includes('+620'), '4♠ must show +620');

    const card3NT = await page.getByTestId('comparison-3NT').innerText();
    assert.ok(card3NT.includes('Deklaran: Güney'), '3SA declarer must be Güney');
    assert.ok(card3NT.includes('+600'), '3SA must show +600');
    assert.ok(card3NT.includes('−100'), '3SA must show −100');

    await assertNoHorizontalOverflow(page, 'revealed');
    await page.screenshot({ path: `${SHOT_DIR}\\after-mobile-revealed.png`, fullPage: true });
    pass('10. Offline reveal rendered both sections, partner hand, 4♠/3SA comparison, and no overflow');

    await context.setOffline(false);

    assert.equal(pageErrors.length, 0, `Uncaught page errors: ${pageErrors.join('; ')}`);
    assert.equal(consoleErrors.length, 0, `Unexpected console errors: ${consoleErrors.join('; ')}`);
    console.log('\nALL 10 MOBILE PWA ONLINE/OFFLINE CHECKS PASSED.');
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error('\nFAIL:', err);
  process.exit(1);
});
