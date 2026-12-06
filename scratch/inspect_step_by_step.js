/**
 * Step-by-step inspector with screenshots at each stage
 * to understand the real RedBus Pune→Aurangabad flow.
 */
const { chromium } = require('playwright-core');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: false, slowMo: 300 });
  const ctx  = await browser.newContext({
    viewport: { width: 1366, height: 768 },
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36'
  });
  const page = await ctx.newPage();
  const ss = (name) => page.screenshot({ path: path.join(__dirname, `step_${name}.png`) }).catch(() => {});

  // ── 1. Navigate ──────────────────────────────────────────────────────
  await page.goto('https://www.redbus.in/bus-tickets/pune-to-aurangabad', {
    waitUntil: 'domcontentloaded', timeout: 30000
  });
  await page.waitForTimeout(5000);
  await ss('1_bus_list');
  console.log('[1] Bus list page loaded. URL:', page.url());

  // Dump all visible buttons on the results page
  const btns = await page.evaluate(() =>
    Array.from(document.querySelectorAll('button, [class*="btn"], [class*="Btn"]'))
      .filter(el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; })
      .map(el => ({ tag: el.tagName, cls: (el.className||'').slice(0,80), text: (el.innerText||'').trim().slice(0,50), rect: el.getBoundingClientRect() }))
  );
  console.log('[1] Visible buttons on bus list:', JSON.stringify(btns.slice(0,15), null, 2));

  // ── 2. Click View Seats ──────────────────────────────────────────────
  // Try multiple strategies
  let viewClicked = false;

  // Strategy A: button with text "View seats"
  const viewBtnA = page.locator('button').filter({ hasText: /View seats/i }).first();
  if (await viewBtnA.isVisible({ timeout: 5000 }).catch(() => false)) {
    await viewBtnA.click({ force: true });
    viewClicked = true;
    console.log('[2] Clicked View Seats via strategy A');
  }

  if (!viewClicked) {
    // Strategy B: any element with "View seats" text
    const clicked = await page.evaluate(() => {
      const all = Array.from(document.querySelectorAll('*')).reverse();
      const el = all.find(e => (e.innerText||'').trim().toLowerCase() === 'view seats');
      if (el) { el.click(); return true; }
      return false;
    });
    if (clicked) { viewClicked = true; console.log('[2] Clicked View Seats via strategy B'); }
  }

  if (!viewClicked) {
    // Strategy C: first bus card click
    const card = page.locator('[class*="tupleWrapper"], [class*="bus-item"], [class*="busItem"]').first();
    if (await card.isVisible({ timeout: 3000 }).catch(() => false)) {
      await card.click({ force: true });
      viewClicked = true;
      console.log('[2] Clicked first bus card via strategy C');
    }
  }

  await page.waitForTimeout(4000);
  await ss('2_after_view_seats');
  console.log('[2] URL after View Seats:', page.url());

  // ── 3. Dismiss login popup if present ──────────────────────────────
  const loginDismissed = await page.evaluate(() => {
    const all = Array.from(document.querySelectorAll('*'));
    const heading = all.find(el => (el.innerText || '').trim() === 'Login to get exciting offers');
    if (!heading) return false;
    console.log('Login popup found, looking for close button...');
    // Walk up to find the modal container
    let root = heading.parentElement;
    for (let i = 0; i < 10; i++) {
      if (!root) break;
      const r = root.getBoundingClientRect();
      if (r.width > 200 && r.height > 200) break;
      root = root.parentElement;
    }
    if (!root) {
      heading.closest('[class*="modal"],[class*="Modal"],[class*="popup"],[class*="Popup"]');
    }
    // Find ALL buttons in root and pick the one that's the close btn
    if (root) {
      const all2 = Array.from(root.querySelectorAll('button, svg, [role="button"]'));
      for (const el of all2) {
        const t = (el.innerText || el.textContent || '').trim().toLowerCase();
        const lbl = (el.getAttribute('aria-label') || '').toLowerCase();
        const cls = (el.className || '').toString().toLowerCase();
        if (t === 'x' || lbl.includes('close') || cls.includes('close') || cls.includes('cross')) {
          el.click();
          el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
          return true;
        }
      }
      // Last try: press Escape
    }
    return false;
  });

  if (!loginDismissed) {
    await page.keyboard.press('Escape');
  }
  console.log('[3] Login dismissed:', loginDismissed);
  await page.waitForTimeout(1500);
  await ss('3_after_login_dismiss');

  // ── 4. Inspect seat layout ────────────────────────────────────────
  const seatInfo = await page.evaluate(() => {
    const spans = Array.from(document.querySelectorAll('span[aria-label]'));
    return spans.map(s => ({
      label: s.getAttribute('aria-label'),
      text: (s.innerText||'').trim(),
      cls: (s.className||'').slice(0,80),
      rect: s.getBoundingClientRect()
    })).filter(s => s.rect.width > 0).slice(0, 20);
  });
  console.log('[4] Seat spans with aria-label:', JSON.stringify(seatInfo, null, 2));

  // ── 5. Click an available seat ──────────────────────────────────────
  const seatClicked = await page.evaluate(() => {
    // Try aria-label containing "available"
    const spans = Array.from(document.querySelectorAll('span[aria-label]'));
    const avail = spans.find(s => {
      const lbl = (s.getAttribute('aria-label') || '').toLowerCase();
      const r = s.getBoundingClientRect();
      return lbl.includes('available') && r.width > 0 && r.height > 0;
    });
    if (avail) { avail.click(); return 'aria-label available'; }

    // Try any seat-like element that has a price
    const priced = Array.from(document.querySelectorAll('*')).find(el => {
      const t = (el.innerText || '').trim();
      const cls = (el.className || '').toLowerCase();
      const r = el.getBoundingClientRect();
      return t.includes('₹') && (cls.includes('seat') || cls.includes('berth')) && r.width > 0 && r.width < 100;
    });
    if (priced) { priced.click(); return 'priced seat'; }
    return false;
  });
  console.log('[5] Seat click result:', seatClicked);
  await page.waitForTimeout(2000);
  await ss('5_after_seat_click');

  // ── 6. Find "Select boarding & dropping points" button ──────────────
  const boardingBtnInfo = await page.evaluate(() => {
    const all = Array.from(document.querySelectorAll('*')).reverse();
    return all
      .filter(el => {
        const t = (el.innerText || '').trim().toLowerCase();
        return t.includes('boarding') && t.includes('dropping') && el.getBoundingClientRect().width > 0;
      })
      .slice(0, 5)
      .map(el => ({
        tag: el.tagName,
        cls: (el.className||'').slice(0,80),
        text: (el.innerText||'').trim().slice(0,80),
        rect: el.getBoundingClientRect()
      }));
  });
  console.log('[6] Boarding/dropping button candidates:', JSON.stringify(boardingBtnInfo, null, 2));

  // Click it
  await page.evaluate(() => {
    const all = Array.from(document.querySelectorAll('*')).reverse();
    const btn = all.find(el => {
      const t = (el.innerText || '').trim().toLowerCase();
      return t.includes('boarding') && t.includes('dropping') && el.getBoundingClientRect().width > 0;
    });
    if (btn) btn.click();
  });
  await page.waitForTimeout(2500);
  await ss('6_boarding_dropping_screen');

  // ── 7. Select first boarding and dropping radios ──────────────────
  await page.evaluate(() => {
    const bp = document.querySelector('input[name^="bp_"]');
    if (bp) { bp.checked=true; bp.click(); bp.dispatchEvent(new Event('change',{bubbles:true})); const p=bp.closest('li,[role="radio"]'); if(p) p.click(); }
  });
  await page.waitForTimeout(800);
  await page.evaluate(() => {
    const dp = document.querySelector('input[name^="dp_"]');
    if (dp) { dp.checked=true; dp.click(); dp.dispatchEvent(new Event('change',{bubbles:true})); const p=dp.closest('li,[role="radio"]'); if(p) p.click(); }
  });
  await page.waitForTimeout(1000);
  await ss('7_after_board_drop');

  // ── 8. Click "Fill passenger details" ─────────────────────────────
  const fillBtn = await page.evaluate(() => {
    const all = Array.from(document.querySelectorAll('*')).reverse();
    const btn = all.find(el => {
      const t = (el.innerText||'').trim().toLowerCase();
      const r = el.getBoundingClientRect();
      return (t.includes('fill passenger') || t === 'passenger info') && r.width > 0;
    });
    if (btn) { btn.click(); return { tag: btn.tagName, text: (btn.innerText||'').trim() }; }
    return null;
  });
  console.log('[8] Fill passenger btn:', fillBtn);
  await page.waitForTimeout(3000);
  await ss('8_passenger_page');
  console.log('[8] URL on passenger page:', page.url());

  // ── 9. Fill contact + passenger fields ───────────────────────────
  // Phone
  const phoneResult = await page.evaluate(() => {
    const inputs = Array.from(document.querySelectorAll('input'));
    const ph = inputs.find(i => {
      const p = (i.closest('div')?.innerText||'').toLowerCase();
      const ph2 = (i.placeholder||'').toLowerCase();
      return ph2.includes('mobile') || ph2.includes('phone') || p.includes('+91');
    });
    if (ph) {
      ph.focus(); ph.value = '9820198201';
      ph.dispatchEvent(new Event('input',{bubbles:true}));
      ph.dispatchEvent(new Event('change',{bubbles:true}));
      return 'filled';
    }
    return 'not found';
  });
  console.log('[9] Phone:', phoneResult);

  // Name
  await page.evaluate(() => {
    const inputs = Array.from(document.querySelectorAll('input'));
    const nm = inputs.find(i => (i.placeholder||'').toLowerCase().includes('name'));
    if (nm) { nm.focus(); nm.value = 'Test Passenger'; nm.dispatchEvent(new Event('input',{bubbles:true})); nm.dispatchEvent(new Event('change',{bubbles:true})); }
  });

  // Age
  await page.evaluate(() => {
    const inputs = Array.from(document.querySelectorAll('input'));
    const ag = inputs.find(i => (i.placeholder||'').toLowerCase().includes('age') && i.type !== 'radio' && i.type !== 'checkbox');
    if (ag) { ag.focus(); ag.value = '28'; ag.dispatchEvent(new Event('input',{bubbles:true})); ag.dispatchEvent(new Event('change',{bubbles:true})); }
  });

  await page.waitForTimeout(1500);
  await ss('9_after_filling');

  // ── 10. NOW INSPECT "Continue booking" button ────────────────────
  console.log('\n=== FINAL INSPECTION: Continue booking button ===');
  const continueInfo = await page.evaluate(() => {
    const all = Array.from(document.querySelectorAll('*'));
    const matches = all.filter(el => {
      const t = (el.innerText||'').trim();
      return t === 'Continue booking' || t === 'Continue Booking' || t === 'CONTINUE BOOKING';
    });
    return matches.map(el => ({
      tag: el.tagName,
      id: el.id,
      cls: (el.className||'').toString().slice(0,120),
      text: (el.innerText||'').trim(),
      rect: el.getBoundingClientRect(),
      position: window.getComputedStyle(el).position,
      display: window.getComputedStyle(el).display,
      visibility: window.getComputedStyle(el).visibility,
      pointerEvents: window.getComputedStyle(el).pointerEvents,
      disabled: el.disabled,
      outerHTML: el.outerHTML.slice(0,300)
    }));
  });
  console.log('Continue booking matches:', continueInfo.length);
  console.log(JSON.stringify(continueInfo, null, 2));

  // Check fixed footer area
  const footer = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('*'))
      .filter(el => {
        const style = window.getComputedStyle(el);
        const r = el.getBoundingClientRect();
        return (style.position === 'fixed' || style.position === 'sticky') && r.height > 30 && r.width > 300;
      })
      .map(el => ({
        tag: el.tagName,
        cls: (el.className||'').toString().slice(0,100),
        text: (el.innerText||'').trim().slice(0,120),
        rect: el.getBoundingClientRect(),
        position: window.getComputedStyle(el).position
      }));
  });
  console.log('\nFixed/sticky elements:', JSON.stringify(footer, null, 2));

  await ss('10_final_state');
  console.log('\n[DONE] Screenshots saved in scratch/ folder. Browser stays open 60s...');
  await page.waitForTimeout(60000);
  await browser.close();
})();
