/**
 * Focused seat + continue-booking inspector.
 * Navigates to the step=SL (seat selection) state and dumps real seat DOM,
 * then proceeds to passenger page and finds Continue booking.
 */
const { chromium } = require('playwright-core');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: false, slowMo: 250 });
  const ctx = await browser.newContext({
    viewport: { width: 1366, height: 768 },
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36'
  });
  const page = await ctx.newPage();
  const ss = (n) => page.screenshot({ path: path.join(__dirname, `seat_${n}.png`) }).catch(() => {});

  // 1. Load bus list and click View Seats
  await page.goto('https://www.redbus.in/bus-tickets/pune-to-aurangabad?fromCityId=130&fromCityName=Pune&toCityId=309&toCityName=Aurangabad&onward=06-Dec-2026&doj=06-Dec-2026', {
    waitUntil: 'domcontentloaded', timeout: 30000
  });
  await page.waitForTimeout(5000);

  const viewBtn = page.locator('button.viewSeatsBtn___9d79c6, button[class*="viewSeatsBtn"]').first();
  if (await viewBtn.isVisible({ timeout: 8000 }).catch(() => false)) {
    await viewBtn.click();
    console.log('✅ Clicked View Seats (by class)');
  } else {
    await page.locator('button').filter({ hasText: 'View seats' }).first().click({ force: true }).catch(() => {});
    console.log('✅ Clicked View Seats (by text)');
  }
  await page.waitForTimeout(3000);

  // 2. Dismiss login popup — use Escape
  await page.keyboard.press('Escape');
  await page.waitForTimeout(1000);
  // Also try clicking the X button that is a circle in top-right of the modal
  await page.evaluate(() => {
    const all = Array.from(document.querySelectorAll('*'));
    const heading = all.find(el => (el.innerText || '').trim() === 'Login to get exciting offers');
    if (!heading) return;
    let root = heading;
    for (let i = 0; i < 10; i++) {
      if (!root.parentElement) break;
      root = root.parentElement;
      const r = root.getBoundingClientRect();
      if (r.width > 300) break;
    }
    const closeEls = Array.from(root.querySelectorAll('button, [role="button"]'));
    // The close button is the ONLY button in the top-right area of the modal
    const closeBtn = closeEls.find(el => {
      const r = el.getBoundingClientRect();
      const modalRect = root.getBoundingClientRect();
      return r.right > modalRect.right - 60 && r.top < modalRect.top + 60;
    });
    if (closeBtn) closeBtn.click();
  });
  await page.waitForTimeout(1500);
  await ss('1_seat_layout');

  // 3. Dump ALL elements in the seat layout area
  console.log('\n=== ALL ELEMENTS IN SEAT LAYOUT ===');
  const seatEls = await page.evaluate(() => {
    // Look for elements that look like seat cells
    const selectors = [
      '[class*="seat"]', '[class*="Seat"]', '[class*="berth"]', '[class*="Berth"]',
      '[class*="sleeperSeat"]', '[class*="seatBlock"]', '[class*="tile"]'
    ];
    const found = new Set();
    selectors.forEach(sel => {
      Array.from(document.querySelectorAll(sel)).forEach(el => found.add(el));
    });
    return Array.from(found).filter(el => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && r.width < 150 && r.height < 150;
    }).slice(0, 30).map(el => ({
      tag: el.tagName,
      cls: (el.className || '').toString().slice(0, 100),
      text: (el.innerText || '').trim().slice(0, 40),
      ariaLabel: el.getAttribute('aria-label') || '',
      rect: { x: Math.round(el.getBoundingClientRect().x), y: Math.round(el.getBoundingClientRect().y), w: Math.round(el.getBoundingClientRect().width), h: Math.round(el.getBoundingClientRect().height) }
    }));
  });
  console.log(JSON.stringify(seatEls, null, 2));

  // 4. Try clicking an available seat using class names
  const seatClicked = await page.evaluate(() => {
    const selectors = [
      '[class*="available"]', '[class*="Available"]',
      '[class*="seat"]:not([class*="booked"]):not([class*="sold"]):not([class*="Booked"])',
      '[class*="sleeperSeat"]'
    ];
    for (const sel of selectors) {
      const els = Array.from(document.querySelectorAll(sel)).filter(el => {
        const r = el.getBoundingClientRect();
        return r.width > 10 && r.height > 10 && r.width < 150;
      });
      if (els.length > 0) {
        els[0].click();
        els[0].dispatchEvent(new MouseEvent('click', { bubbles: true }));
        return sel + ' → ' + (els[0].className || '').toString().slice(0, 60);
      }
    }
    return 'NOT CLICKED';
  });
  console.log('\n[SEAT] Click result:', seatClicked);
  await page.waitForTimeout(2000);
  await ss('2_after_seat');

  // 5. Find and click "Select boarding & dropping points"
  const boardBtnResult = await page.evaluate(() => {
    const all = Array.from(document.querySelectorAll('button, [role="button"], div, span, a'));
    const btn = all.find(el => {
      const t = (el.innerText || '').trim().toLowerCase();
      const r = el.getBoundingClientRect();
      return t.includes('boarding') && t.includes('dropping') && r.width > 100 && r.height > 20;
    });
    if (btn) {
      btn.click();
      return { tag: btn.tagName, cls: (btn.className||'').toString().slice(0,80), text: (btn.innerText||'').trim().slice(0,60) };
    }
    return null;
  });
  console.log('[BOARDING BTN]', boardBtnResult);
  await page.waitForTimeout(2500);
  await ss('3_boarding_screen');

  // 6. Select first boarding radio
  await page.evaluate(() => {
    const bp = document.querySelector('input[name^="bp_"]');
    if (bp) {
      bp.checked = true; bp.click();
      bp.dispatchEvent(new Event('change', { bubbles: true }));
      const p = bp.closest('li, [role="radio"], [class*="radioWrapper"]');
      if (p) p.click();
    }
  });
  await page.waitForTimeout(1000);

  // Select first dropping radio
  await page.evaluate(() => {
    const dp = document.querySelector('input[name^="dp_"]');
    if (dp) {
      dp.checked = true; dp.click();
      dp.dispatchEvent(new Event('change', { bubbles: true }));
      const p = dp.closest('li, [role="radio"], [class*="radioWrapper"]');
      if (p) p.click();
    }
  });
  await page.waitForTimeout(1000);
  await ss('4_after_bp_dp');

  // 7. Click "Fill passenger details" button
  const fillPaxResult = await page.evaluate(() => {
    const all = Array.from(document.querySelectorAll('button, [role="button"], div, span')).reverse();
    const btn = all.find(el => {
      const t = (el.innerText || '').trim().toLowerCase();
      const r = el.getBoundingClientRect();
      return (t.includes('fill passenger') || t.includes('passenger details')) && r.width > 100 && r.height > 20;
    });
    if (btn) {
      btn.click();
      return { tag: btn.tagName, cls: (btn.className||'').toString().slice(0,80), text: (btn.innerText||'').trim() };
    }
    return null;
  });
  console.log('[FILL PAX BTN]', fillPaxResult);
  await page.waitForTimeout(4000);
  await ss('5_passenger_page');
  console.log('[PASSENGER PAGE] URL:', page.url());

  // 8. Fill contact + passenger fields
  await page.evaluate(() => {
    const inputs = Array.from(document.querySelectorAll('input'));
    // Phone — look for tel type or mobile placeholder
    const ph = inputs.find(i => i.type === 'tel' || (i.placeholder||'').toLowerCase().includes('mobile'));
    if (ph) { ph.focus(); ph.value = '9820198201'; ph.dispatchEvent(new Event('input',{bubbles:true})); ph.dispatchEvent(new Event('change',{bubbles:true})); }
    // Name
    const nm = inputs.find(i => (i.placeholder||'').toLowerCase().includes('name'));
    if (nm) { nm.focus(); nm.value = 'Test Passenger'; nm.dispatchEvent(new Event('input',{bubbles:true})); nm.dispatchEvent(new Event('change',{bubbles:true})); }
    // Age
    const ag = inputs.find(i => (i.placeholder||'').toLowerCase().includes('age') && i.type !== 'radio');
    if (ag) { ag.focus(); ag.value = '28'; ag.dispatchEvent(new Event('input',{bubbles:true})); ag.dispatchEvent(new Event('change',{bubbles:true})); }
  });
  await page.waitForTimeout(1500);
  await ss('6_after_filling');

  // 9. FIND CONTINUE BOOKING BUTTON
  console.log('\n=== CONTINUE BOOKING BUTTON SEARCH ===');

  // Scroll to bottom first
  await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight }));
  await page.waitForTimeout(1000);
  await ss('7_scrolled_bottom');

  const continueResult = await page.evaluate(() => {
    const all = Array.from(document.querySelectorAll('*'));
    return all
      .filter(el => {
        const t = (el.innerText || '').trim().toLowerCase();
        return t === 'continue booking';
      })
      .map(el => {
        const r = el.getBoundingClientRect();
        const style = window.getComputedStyle(el);
        return {
          tag: el.tagName,
          id: el.id || '',
          cls: (el.className || '').toString().slice(0, 150),
          type: el.type || '',
          role: el.getAttribute('role') || '',
          disabled: el.disabled || false,
          rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), top: Math.round(r.top), bottom: Math.round(r.bottom) },
          position: style.position,
          display: style.display,
          visibility: style.visibility,
          pointerEvents: style.pointerEvents,
          cursor: style.cursor,
          outerHTML: el.outerHTML.slice(0, 500)
        };
      });
  });
  console.log('Matches for "continue booking":', continueResult.length);
  console.log(JSON.stringify(continueResult, null, 2));

  // Also dump fixed/sticky footer
  const fixedFooter = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('*'))
      .filter(el => {
        const style = window.getComputedStyle(el);
        const r = el.getBoundingClientRect();
        return (style.position === 'fixed' || style.position === 'sticky')
          && r.width > 200 && r.height > 30;
      })
      .map(el => ({
        tag: el.tagName,
        cls: (el.className || '').toString().slice(0, 100),
        text: (el.innerText || '').trim().slice(0, 100),
        rect: (() => { const r = el.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }; })(),
        position: window.getComputedStyle(el).position,
        innerHTML_short: el.innerHTML.slice(0, 300)
      }));
  });
  console.log('\nFixed/sticky elements:', JSON.stringify(fixedFooter, null, 2));

  console.log('\n✅ Browser stays open for 60 seconds. Check the screenshots in scratch/ folder.');
  await page.waitForTimeout(60000);
  await browser.close();
})();
