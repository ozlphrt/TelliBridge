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

    // 1. Load Home screen online and verify Option C logo image loaded
    await page.goto(URL, { waitUntil: 'networkidle' });
    await page.getByText('Konu seç').waitFor({ state: 'visible' });
    const logoOk = await page.evaluate(() => {
      const img = document.querySelector('.brand-logo-img');
      return img instanceof HTMLImageElement && img.complete && img.naturalWidth >= 192;
    });
    assert.ok(logoOk, 'Option C header logo failed to load or is below 192px');
    await assertNoHorizontalOverflow(page, 'home');
    pass('1. Home screen & Option C header logo loaded cleanly (390x844)');

    // 2. Service Worker + icons HTTP 200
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
    pass('2. Manifest, all 4 icons HTTP 200, and SW active & controlling');

    // 3. Open G1 — Opener Stage (South)
    await page.getByTestId('scenario-card-G1').click();
    await page.getByTestId('opener-stage').waitFor({ state: 'visible' });
    assert.equal(await page.getByRole('radio').count(), 2, 'Opener must expose exactly 2 calls');
    await assertNoHorizontalOverflow(page, 'g1-opener');
    await page.screenshot({ path: `${SHOT_DIR}\\g1-v3-opener.png`, fullPage: true });
    const openerBody = await page.locator('body').innerText();
    assert.ok(!openerBody.includes('Ortağın Eli'), 'Partner hand hidden during opener stage');
    assert.ok(!openerBody.includes('+620'), 'Scores hidden during opener stage');
    pass('3. Stage 1 Opener (Güney) exposes only 3SA/4♠ with hidden hands & scores');

    // 4. Opener submits 4S branch first → verify auction ends + "3SA dalını dene"
    await page.getByRole('radio', { name: /4 Pik/i }).click();
    await page.getByLabel(/4-4 pik uyumu ve ♣863/i).check();
    await page.getByRole('button', { name: '4♠ ile gönder' }).click();
    await page.getByTestId('hint-stage').waitFor({ state: 'visible' });
    assert.ok(await page.getByRole('button', { name: '3SA dalını dene' }).isVisible());
    pass('4. Opener 4♠ branch ended auction and surfaced "3SA dalını dene"');

    // 5. Switch to 3NT branch → Stage 2 Responder (North), ZERO South card leaks
    await page.getByRole('button', { name: '3SA dalını dene' }).click();
    await page.getByTestId('responder-stage').waitFor({ state: 'visible' });
    await assertNoHorizontalOverflow(page, 'g1-responder');
    await page.screenshot({ path: `${SHOT_DIR}\\g1-v3-responder.png`, fullPage: true });
    const respBody = await page.locator('body').innerText();
    assert.ok(respBody.includes('Kuzey — Senin Elin'), 'Perspective must switch to North');
    assert.ok(!respBody.includes('Güney — Senin Elin'), 'South hand label must be absent');
    assert.ok(!respBody.includes('Güney — Açıcının Eli (13 kart)'), 'Opener hand must be hidden');
    assert.ok(!respBody.includes('+620'), 'Scores hidden during responder stage');
    pass('5. Stage 2 Responder (Kuzey) shows zero South hand/score leaks');

    // 6. Go OFFLINE, reload inside Responder stage, assert persistence
    await page.waitForTimeout(250);
    await context.setOffline(true);
    await page.reload({ waitUntil: 'load' });
    await page.getByTestId('responder-stage').waitFor({ state: 'visible' });
    assert.ok(await page.getByText('Çevrimdışı mod').isVisible(), 'Expected offline badge');
    const offlineRespBody = await page.locator('body').innerText();
    assert.ok(!offlineRespBody.includes('Güney — Açıcının Eli (13 kart)'), 'Opener hand still hidden offline');
    pass('6. Offline reload preserved Responder stage & perspective with zero leaks');

    // 7. Submit Responder 4S + 1 reason offline → Hint stage offline
    await page.getByRole('radio', { name: /4 Pik/i }).click();
    await page.getByLabel(/♠AQJ2 güçlü/i).check();
    await page.getByRole('button', { name: 'Son kararı gönder' }).click();
    await page.getByTestId('hint-stage').waitFor({ state: 'visible' });
    const hintBody = await page.locator('body').innerText();
    assert.ok(!hintBody.includes('Güney — Açıcının Eli (13 kart)') && !hintBody.includes('+620'));
    pass('7. Offline Responder submit reached Hint stage with hidden hands & scores');

    // 8. Reveal offline → verify Deal A fixed-deal comparison & both hands
    await page.getByRole('button', { name: 'Ayrıntıyı göster' }).click();
    await page.getByTestId('revealed-stage').waitFor({ state: 'visible' });
    assert.ok((await page.getByTestId('post-answer-disclaimer').innerText()).includes('g1-deal-primary-v2'));
    assert.ok((await page.getByTestId('comparison-4S').innerText()).includes('+620'));
    assert.ok((await page.getByTestId('comparison-3NT').innerText()).includes('−100'));
    await assertNoHorizontalOverflow(page, 'g1-revealed-a');
    await page.screenshot({ path: `${SHOT_DIR}\\g1-v3-revealed-a.png`, fullPage: true });
    pass('8. Offline Reveal rendered Deal A (g1-deal-primary-v2) +620 vs −100');

    // 9. Switch to paired Deal B offline → complete Pass 3NT flow
    await page.getByTestId('g1-variant-switch-btn').click();
    await page.getByTestId('responder-stage').waitFor({ state: 'visible' });
    await page.getByRole('radio', { name: /^Pas$/i }).click();
    await page.getByLabel(/♣AKQ ile sinek kontrolü/i).check();
    await page.getByRole('button', { name: 'Son kararı gönder' }).click();
    await page.getByTestId('hint-stage').waitFor({ state: 'visible' });
    await page.getByRole('button', { name: 'Ayrıntıyı göster' }).click();
    await page.getByTestId('revealed-stage').waitFor({ state: 'visible' });
    assert.ok((await page.getByTestId('post-answer-disclaimer').innerText()).includes('g1-deal-pass3nt-v1'));
    const card3ntB = await page.getByTestId('comparison-3NT').innerText();
    assert.ok(card3ntB.includes('+600') && card3ntB.includes('+630'));
    assert.ok((await page.getByTestId('comparison-4S').innerText()).includes('−100'));
    await assertNoHorizontalOverflow(page, 'g1-revealed-b');
    await page.screenshot({ path: `${SHOT_DIR}\\g1-v3-revealed-b.png`, fullPage: true });
    pass('9. Offline paired Deal B (g1-deal-pass3nt-v1) Pass 3SA flow rendered +600/+630 vs −100');

    await context.setOffline(false);

    assert.equal(pageErrors.length, 0, `Uncaught page errors: ${pageErrors.join('; ')}`);
    assert.equal(consoleErrors.length, 0, `Unexpected console errors: ${consoleErrors.join('; ')}`);
    console.log('\nALL 9 TWO-STAGE G1 + OPTION C LOGO MOBILE PWA CHECKS PASSED.');
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error('\nFAIL:', err);
  process.exit(1);
});
