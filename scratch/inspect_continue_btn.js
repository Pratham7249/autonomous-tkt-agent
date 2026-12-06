/**
 * Live DOM inspector — navigates to RedBus passenger page and
 * dumps exact structure of the "Continue booking" button.
 */
const { chromium } = require('playwright-core');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: false, slowMo: 200 });
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });

  await page.goto('https://www.redbus.in/bus-tickets/pune-to-aurangabad', {
    waitUntil: 'domcontentloaded', timeout: 30000
  });
  await page.waitForTimeout(4000);

  // ── View Seats ──
  const viewBtn = page.locator('button, div').filter({ hasText: /View seats/i }).first();
  if (await viewBtn.isVisible({ timeout: 10000 }).catch(() => false)) {
    await viewBtn.click({ force: true });
    console.log('✅ Clicked View Seats');
  }
  await page.waitForTimeout(3000);

  // ── Dismiss login popup ──
  await page.evaluate(() => {
    const all = Array.from(document.querySelectorAll('*'));
    const heading = all.find(el => (el.innerText || '').trim() === 'Login to get exciting offers');
    if (!heading) return;
    let root = heading.parentElement;
    for (let i = 0; i < 8; i++) {
      if (!root) break;
      const r = root.getBoundingClientRect();
      if (r.width > 200 && r.height > 200) break;
      root = root.parentElement;
    }
    if (!root) return;
    const closeBtn = Array.from(root.querySelectorAll('*')).find(el => {
      const t = (el.innerText || el.textContent || '').trim().toLowerCase();
      const lbl = (el.getAttribute('aria-label') || '').toLowerCase();
      return t === 'x' || lbl.includes('close') || (el.className || '').toLowerCase().includes('close');
    });
    if (closeBtn) closeBtn.click();
  });
  await page.waitForTimeout(1500);

  // ── Click first available seat ──
  const seatDone = await page.evaluate(() => {
    const spans = Array.from(document.querySelectorAll('span[aria-label]'));
    const avail = spans.find(s => (s.getAttribute('aria-label') || '').toLowerCase().includes('available'));
    if (avail) { avail.click(); return true; }
    return false;
  });
  console.log('Seat selected:', seatDone);
  await page.waitForTimeout(2000);

  // ── Select boarding & dropping points ──
  await page.evaluate(() => {
    const all = Array.from(document.querySelectorAll('*')).reverse();
    const btn = all.find(el => {
      const t = (el.innerText || '').trim().toLowerCase();
      return t.includes('select boarding') && t.includes('dropping');
    });
    if (btn) btn.click();
  });
  await page.waitForTimeout(2000);

  await page.evaluate(() => {
    const bp = document.querySelector('input[name^="bp_"]');
    if (bp) { bp.checked = true; bp.click(); bp.dispatchEvent(new Event('change', { bubbles: true })); const p = bp.closest('li, [role="radio"]'); if (p) p.click(); }
  });
  await page.waitForTimeout(800);

  await page.evaluate(() => {
    const dp = document.querySelector('input[name^="dp_"]');
    if (dp) { dp.checked = true; dp.click(); dp.dispatchEvent(new Event('change', { bubbles: true })); const p = dp.closest('li, [role="radio"]'); if (p) p.click(); }
  });
  await page.waitForTimeout(800);

  // ── Go to passenger details ──
  await page.evaluate(() => {
    const all = Array.from(document.querySelectorAll('*')).reverse();
    const btn = all.find(el => {
      const t = (el.innerText || '').trim().toLowerCase();
      return t.includes('fill passenger') || t === 'passenger info';
    });
    if (btn) btn.click();
  });
  await page.waitForTimeout(3000);

  // ── Fill contact phone ──
  const phoneInp = page.locator('input[type="tel"], div:has-text("+91") input').first();
  if (await phoneInp.isVisible({ timeout: 3000 }).catch(() => false)) {
    await phoneInp.fill('9820198201');
    console.log('✅ Phone filled');
  }
  await page.waitForTimeout(500);

  // ── Fill passenger name ──
  const nameInp = page.locator('input[placeholder*="Name" i], input[placeholder*="name" i]').first();
  if (await nameInp.isVisible({ timeout: 3000 }).catch(() => false)) {
    await nameInp.fill('Test Passenger');
    console.log('✅ Name filled');
  }
  await page.waitForTimeout(500);

  // ── Fill age ──
  const ageInp = page.locator('input[placeholder*="Age" i]').first();
  if (await ageInp.isVisible({ timeout: 3000 }).catch(() => false)) {
    await ageInp.fill('28');
    console.log('✅ Age filled');
  }
  await page.waitForTimeout(1000);

  // ── NOW: Inspect the DOM for the Continue booking button ──
  console.log('\n=== SEARCHING FOR "Continue booking" in DOM ===');

  const result = await page.evaluate(() => {
    const all = Array.from(document.querySelectorAll('*'));
    const matches = all.filter(el => {
      const t = (el.innerText || '').trim();
      return t === 'Continue booking' || t === 'Continue Booking';
    });

    return matches.map(el => ({
      tag:        el.tagName,
      id:         el.id,
      className:  (el.className || '').toString().slice(0, 120),
      type:       el.getAttribute('type') || '',
      role:       el.getAttribute('role') || '',
      disabled:   el.disabled || false,
      rect:       el.getBoundingClientRect(),
      position:   window.getComputedStyle(el).position,
      display:    window.getComputedStyle(el).display,
      visibility: window.getComputedStyle(el).visibility,
      zIndex:     window.getComputedStyle(el).zIndex,
      parentTag:  el.parentElement ? el.parentElement.tagName : '',
      parentCls:  el.parentElement ? (el.parentElement.className || '').toString().slice(0, 120) : '',
      outerHTML:  el.outerHTML.slice(0, 300)
    }));
  });

  console.log('Total matches:', result.length);
  console.log(JSON.stringify(result, null, 2));

  // Also check fixed/sticky elements near bottom of viewport
  console.log('\n=== FIXED/STICKY ELEMENTS NEAR BOTTOM ===');
  const stickyEls = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('*'))
      .filter(el => {
        const style = window.getComputedStyle(el);
        const rect = el.getBoundingClientRect();
        return (
          (style.position === 'fixed' || style.position === 'sticky') &&
          rect.height > 40 && rect.width > 200 &&
          rect.top > window.innerHeight * 0.6
        );
      })
      .map(el => ({
        tag: el.tagName,
        cls: (el.className || '').toString().slice(0, 100),
        text: (el.innerText || '').trim().slice(0, 100),
        rect: el.getBoundingClientRect(),
        position: window.getComputedStyle(el).position,
        innerHTML: el.innerHTML.slice(0, 400)
      }));
  });
  console.log(JSON.stringify(stickyEls, null, 2));

  console.log('\n✅ Inspection complete. Browser stays open for 30s...');
  await page.waitForTimeout(30000);
  await browser.close();
})();
