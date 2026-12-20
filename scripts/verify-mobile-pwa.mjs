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
        if (text.includes('ERR_INTERNET_DISCONNECTED') || text.includes('Failed to load resource')) {
          return;
        }
        consoleErrors.push(text);
      }
    });
    page.on('pageerror', (err) => {
      pageErrors.push(err.message);
    });

    // 1. Load Home screen online
    await page.goto(URL, { waitUntil: 'networkidle' });
    await page.getByText('Konu seç').waitFor({ state: 'visible' });
    for (const code of ['G1', 'G2a', 'G2b', 'G3', 'S1', 'S2', 'S3', 'B1a', 'B1b']) {
      await page.getByTestId(`scenario-card-${code}`).waitFor({ state: 'visible' });
    }
    await assertNoHorizontalOverflow(page, 'home');
    pass('1. Home screen rendered all 3 topics & 9 scenarios (390x844) with no overflow');

    // 2. Manifest and icons return HTTP 200
    for (const rel of [
      './manifest.webmanifest',
      './icons/icon-192.png',
      './icons/icon-512.png',
      './icons/icon-maskable-512.png',
      './icons/apple-touch-icon.png',
    ]) {
      const target = new globalThis.URL(rel, URL).toString();
      const res = await page.request.get(target);
      assert.equal(res.status(), 200, `Expected HTTP 200 for ${target}, got ${res.status()}`);
    }
    pass('2. Manifest and all 4 PWA PNG icons returned HTTP 200');

    // 3. Open G1 and verify EXACTLY 2 bid options (3SA and 4♠) + hidden cards/scores
    await page.getByTestId('scenario-card-G1').click();
    await page.getByText('Kararın?').waitFor({ state: 'visible' });
    assert.equal(await page.getByRole('radio').count(), 2, 'G1 must expose exactly 2 bid choices');
    assert.equal(await page.getByRole('radio', { name: /3 Sanzatu/i }).count(), 1);
    assert.equal(await page.getByRole('radio', { name: /4 Pik/i }).count(), 1);
    assert.equal(await page.getByRole('radio', { name: /3 Pik/i }).count(), 0);
    assert.equal(await page.getByRole('radio', { name: /Pas/i }).count(), 0);
    await assertNoHorizontalOverflow(page, 'g1-initial');
    await page.screenshot({ path: `${SHOT_DIR}\\g1-rev-initial.png`, fullPage: true });
    const bodyText = await page.locator('body').innerText();
    assert.ok(!bodyText.includes('Kuzey — Ortağın Eli'), 'Partner hand must be hidden before reveal');
    assert.ok(!bodyText.includes('Batı (Rakip)'), 'West hand must be hidden before reveal');
    assert.ok(!bodyText.includes('+620'), 'Score +620 must be hidden before reveal');
    pass('3. G1 exposes only 3SA and 4♠ with partner/defender hands and scores hidden');

    // 4. Agreement drawer explains exercise assumption (not universal)
    await page.getByRole('button', { name: /Bu elde oynanan anlaşma/i }).click();
    await page.getByText(/evrensel bir anlamı yoktur/i).waitFor({ state: 'visible' });
    pass('4. Agreement drawer explains 3♦ is not universal and G1 stops not below game');

    // 5. Service Worker active & controlling after reload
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

    // 6. Select 4♠ + 1st reason, reload online, assert persistence
    await page.getByRole('radio', { name: /4 Pik/i }).click();
    await page.getByLabel(/♠K1084/i).check();
    await page.waitForTimeout(250);
    await page.reload({ waitUntil: 'networkidle' });
    await page.getByText('Kararın?').waitFor({ state: 'visible' });
    assert.equal(await page.getByRole('radio', { name: /4 Pik/i }).getAttribute('aria-checked'), 'true');
    assert.ok(await page.getByLabel(/♠K1084/i).isChecked());
    pass('6. In-progress selection persisted across online reload');

    // 7. Go OFFLINE, reload, assert cache & draft preserved
    await context.setOffline(true);
    await page.reload({ waitUntil: 'load' });
    await page.getByText('Kararın?').waitFor({ state: 'visible' });
    assert.ok(await page.getByText('Çevrimdışı mod').isVisible(), 'Expected offline badge');
    assert.equal(await page.getByRole('radio', { name: /4 Pik/i }).getAttribute('aria-checked'), 'true');
    pass('7. Offline reload succeeded from SW cache with draft preserved');

    // 8. Complete choose → submit offline; verify card-specific Hint stage only
    await page.getByLabel(/♣Q83 Batı atağına kırılgan/i).check();
    await page.getByRole('button', { name: 'Gönder' }).click();
    await page.getByTestId('hint-stage').waitFor({ state: 'visible' });
    const hintText = await page.getByTestId('hint-stage').innerText();
    assert.ok(hintText.includes('♣Q83'), 'Hint must be card-specific');
    const bodyHintText = await page.locator('body').innerText();
    assert.ok(!bodyHintText.includes('Kuzey — Ortağın Eli'));
    assert.ok(!bodyHintText.includes('+620'));
    pass('8. Offline submit reached card-specific Hint stage with hidden hands & scores');

    // 9. Second offline reload preserves Hint stage; reveal renders fixed deal analysis + illustration
    await page.waitForTimeout(250);
    await page.reload({ waitUntil: 'load' });
    await page.getByTestId('hint-stage').waitFor({ state: 'visible' });
    await page.getByRole('button', { name: 'Ayrıntıyı göster' }).click();
    await page.getByTestId('revealed-stage').waitFor({ state: 'visible' });
    assert.ok((await page.getByTestId('post-answer-disclaimer').innerText()).includes('g1-deal-v1'));
    const card4S = await page.getByTestId('comparison-4S').innerText();
    assert.ok(card4S.includes('Deklaran: Kuzey') && card4S.includes('+620'));
    const card3NT = await page.getByTestId('comparison-3NT').innerText();
    assert.ok(card3NT.includes('Deklaran: Güney') && card3NT.includes('+600') && card3NT.includes('−100'));
    const illus = await page.getByTestId('scoring-illustration').innerText();
    assert.ok(illus.includes('+630') && illus.includes('+620') && illus.includes('+140'));
    await assertNoHorizontalOverflow(page, 'g1-revealed');
    await page.screenshot({ path: `${SHOT_DIR}\\g1-rev-revealed.png`, fullPage: true });
    pass('9. Offline reveal rendered fixed-deal analysis, post-answer disclaimer, and +630 vs +620 illustration');

    // 10. Expand all 4 hands offline and confirm zero overflow
    await page.getByRole('button', { name: 'Tüm 4 eli göster' }).click();
    await page.getByText('Batı (Rakip)').waitFor({ state: 'visible' });
    await page.getByText('Doğu (Rakip)').waitFor({ state: 'visible' });
    await assertNoHorizontalOverflow(page, 'g1-all-hands');
    pass('10. All 4 hands expanded offline with no overflow');

    await context.setOffline(false);

    assert.equal(pageErrors.length, 0, `Uncaught page errors: ${pageErrors.join('; ')}`);
    assert.equal(consoleErrors.length, 0, `Unexpected console errors: ${consoleErrors.join('; ')}`);
    console.log('\nALL 10 REVISED G1 MOBILE PWA ONLINE/OFFLINE CHECKS PASSED.');
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error('\nFAIL:', err);
  process.exit(1);
});
