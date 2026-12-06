/**
 * Antigravity Autonomous Booking Agent - Production Frontend Controller
 * 
 * Supports:
 * 1. Split-Screen Architecture (45% Left / 55% Right)
 * 2. Brand Selector Pills & Single Dynamic Platform Mount (RedBus, BMS, IRCTC)
 * 3. Interactive Mini Deck Berth Picker & Live CLI Command Preview
 * 4. Remote Chrome Viewport, Pipeline Stepper & Animated Cursor
 * 5. Payment Stage Hand-off UI & Collapsible Terminal Drawer
 * 6. Unified Payment Gateway & E-Ticket Boarding Pass Modal
 */

(function () {
  'use strict';

  // --- Global Application State ---
  const state = {
    platform: 'redbus', // 'redbus' | 'bms' | 'irctc'
    theme: localStorage.getItem('theme') || 'dark',
    runId: null,
    eventSource: null,
    isRunning: false,
    selectedRedbusSeats: ['L1', 'L2'],
    bmsSeatsCount: 2,
    baseFare: 998,
    appliedDiscount: 0,
    promoCode: '',
    // BMS new state
    bmsSelectedFormat: '2D',
    bmsTimeFrom: '13:00',
    bmsTimeTo: '22:00',
    bmsSelectedArea: 'Central Pune',
    bmsSelectedTheater: null,
    bmsSelectedShowtime: null,
    bmsSelectedLocality: '',
    bmsPriceMin: 200,
    bmsPriceMax: 300,
    bmsTheaters: [],     // cached from API
    bmsSeatPosition: '', // 'Middle' | 'Front' | 'Back' | 'Corner' | ''
    bmsSeatRow: ''       // 'Aisle' | 'Recliner' | 'Couple' | 'Accessible' | ''
  };

  // --- Initialize Theme ---
  document.documentElement.setAttribute('data-theme', state.theme);

  // --- DOM Element References ---
  // Header
  const themeToggleBtn = document.getElementById('themeToggleBtn');
  const engineStatusPill = document.getElementById('engineStatusPill');
  const engineStatusLabel = document.getElementById('engineStatusLabel');
  const globalStopBtn = document.getElementById('globalStopBtn');

  // Brand Selector Pills & Dynamic Mount
  const brandPills = document.querySelectorAll('.brand-pill');
  const formCardRedbus = document.getElementById('formCardRedbus');
  const formCardBms = document.getElementById('formCardBms');
  const formCardIrctc = document.getElementById('formCardIrctc');

  // RedBus Form Elements
  const rbFrom = document.getElementById('rbFrom');
  const rbTo = document.getElementById('rbTo');
  const rbDate = document.getElementById('rbDate');
  const rbOperator = document.getElementById('rbOperator');
  const rbSeatsBadge = document.getElementById('rbSeatsBadge');
  const rbLowerDeckGrid = document.getElementById('rbLowerDeckGrid');
  const rbUpperDeckGrid = document.getElementById('rbUpperDeckGrid');
  const rbBoarding = document.getElementById('rbBoarding');
  const rbDropping = document.getElementById('rbDropping');
  const rbPhone = document.getElementById('rbPhone');
  const rbEmail = document.getElementById('rbEmail');
  const rbPassengerName = document.getElementById('rbPassengerName');
  const rbPassengerAge = document.getElementById('rbPassengerAge');
  const rbPassengerGender = document.getElementById('rbPassengerGender');
  const rbCliPreview = document.getElementById('rbCliPreview');
  const copyRbCmdBtn = document.getElementById('copyRbCmdBtn');
  const executeRbAgentBtn = document.getElementById('executeRbAgentBtn');

  // BookMyShow Form Elements
  const bmsCity          = document.getElementById('bmsCity');
  const bmsMovie         = document.getElementById('bmsMovie');
  const bmsDate          = document.getElementById('bmsDate');
  const bmsTimeFrom      = document.getElementById('bmsTimeFrom');
  const bmsTimeTo        = document.getElementById('bmsTimeTo');
  const bmsMatchedCount  = document.getElementById('bmsMatchedCount');
  const bmsMinusBtn      = document.getElementById('bmsMinusBtn');
  const bmsPlusBtn       = document.getElementById('bmsPlusBtn');
  const bmsSeatVal       = document.getElementById('bmsSeatVal');
  const bmsCliPreview    = document.getElementById('bmsCliPreview');
  const copyBmsCmdBtn    = document.getElementById('copyBmsCmdBtn');
  const executeBmsAgentBtn = document.getElementById('executeBmsAgentBtn');
  const bmsManualPrice      = document.getElementById('bmsManualPrice');
  const bmsApplyManualPrice = document.getElementById('bmsApplyManualPrice');
  const bmsActivePriceBadge = document.getElementById('bmsActivePriceBadge');
  const bmsSeatsInRange     = document.getElementById('bmsSeatsInRange');
  const bmsTheaterCards     = document.getElementById('bmsTheaterCards');
  const bmsMatchedShowsPill = document.getElementById('bmsMatchedShowsPill');
  const bmsSuggestionPanel  = document.getElementById('bmsSuggestionPanel');
  const bmsSuggestionTitle  = document.getElementById('bmsSuggestionTitle');
  const bmsSuggestionBody   = document.getElementById('bmsSuggestionBody');
  const bmsSuggestionActions = document.getElementById('bmsSuggestionActions');

  // IRCTC Form Elements
  const irctcFrom = document.getElementById('irctcFrom');
  const irctcTo = document.getElementById('irctcTo');
  const irctcDate = document.getElementById('irctcDate');
  const irctcClass = document.getElementById('irctcClass');
  const irctcQuota = document.getElementById('irctcQuota');
  const irctcBerth = document.getElementById('irctcBerth');
  const irctcCliPreview = document.getElementById('irctcCliPreview');
  const copyIrctcCmdBtn = document.getElementById('copyIrctcCmdBtn');
  const executeIrctcAgentBtn = document.getElementById('executeIrctcAgentBtn');

  // Chat Container & Form
  const chatThreadContainer = document.getElementById('chatThreadContainer');
  const agentChatForm = document.getElementById('agentChatForm');
  const agentChatInput = document.getElementById('agentChatInput');

  // Viewport Elements
  const viewportStatusBadge = document.getElementById('viewportStatusBadge');
  const badgeDot = document.getElementById('badgeDot');
  const badgeStatusText = document.getElementById('badgeStatusText');
  const remoteUrlDisplay = document.getElementById('remoteUrlDisplay');
  const takeControlBtn = document.getElementById('takeControlBtn');
  const viewportCursor = document.getElementById('viewportCursor');
  const cursorRipple = document.getElementById('cursorRipple');

  // Viewport Screens
  const screenRedbus = document.getElementById('screenRedbus');
  const screenBms = document.getElementById('screenBms');
  const screenIrctc = document.getElementById('screenIrctc');
  const vpRbRoute = document.getElementById('vpRbRoute');
  const vpBmsTitle = document.getElementById('vpBmsTitle');
  const vpIrctcRoute = document.getElementById('vpIrctcRoute');

  // Pipeline Steps
  const pipeSteps = [
    document.getElementById('pipeStep1'),
    document.getElementById('pipeStep2'),
    document.getElementById('pipeStep3'),
    document.getElementById('pipeStep4')
  ];

  // Payment Handoff Banner
  const paymentHandoffBanner = document.getElementById('paymentHandoffBanner');
  const openGatewayModalBtn = document.getElementById('openGatewayModalBtn');

  // Collapsible Terminal Drawer
  const terminalDrawer = document.getElementById('terminalDrawer');
  const drawerHeaderToggle = document.getElementById('drawerHeaderToggle');
  const clearLogsBtn = document.getElementById('clearLogsBtn');
  const drawerTerminalBody = document.getElementById('drawerTerminalBody');

  // Payment Gateway Modal
  const paymentModalBackdrop = document.getElementById('paymentModalBackdrop');
  const closePaymentModalX = document.getElementById('closePaymentModalX');
  const payServicePill = document.getElementById('payServicePill');
  const payServiceTitle = document.getElementById('payServiceTitle');
  const payServiceRoute = document.getElementById('payServiceRoute');
  const payBaseFare = document.getElementById('payBaseFare');
  const payGrandTotal = document.getElementById('payGrandTotal');
  const payDiscountRow = document.getElementById('payDiscountRow');
  const payPromoCode = document.getElementById('payPromoCode');
  const payDiscountVal = document.getElementById('payDiscountVal');
  const modalPromoInput = document.getElementById('modalPromoInput');
  const modalApplyPromoBtn = document.getElementById('modalApplyPromoBtn');
  const modalPromoAlert = document.getElementById('modalPromoAlert');
  const payConfirmSubmitBtn = document.getElementById('payConfirmSubmitBtn');
  const methodTabs = document.querySelectorAll('.m-tab');

  // E-Ticket Confirmation Modal
  const ticketModalBackdrop = document.getElementById('ticketModalBackdrop');
  const ticketPlatformBadge = document.getElementById('ticketPlatformBadge');
  const ticketPnrDisplay = document.getElementById('ticketPnrDisplay');
  const ticketTitleDisplay = document.getElementById('ticketTitleDisplay');
  const ticketDateDisplay = document.getElementById('ticketDateDisplay');
  const ticketSeatsDisplay = document.getElementById('ticketSeatsDisplay');
  const ticketPaidDisplay = document.getElementById('ticketPaidDisplay');
  const printPassBtn = document.getElementById('printPassBtn');
  const doneTicketBtn = document.getElementById('doneTicketBtn');

  // ==========================================================
  // 1. THEME SWITCHER
  // ==========================================================
  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', state.theme);
      localStorage.setItem('theme', state.theme);
    });
  }

  // ==========================================================
  // 2. BRAND PILL PLATFORM SELECTION (STRICT SINGLE-CARD VIEW)
  // ==========================================================
  function selectPlatform(targetPlatform) {
    state.platform = targetPlatform.toLowerCase();

    // Update Brand Pills active class
    brandPills.forEach(pill => {
      if (pill.dataset.platform === state.platform) {
        pill.classList.add('active');
      } else {
        pill.classList.remove('active');
      }
    });

    // Hide all platform config cards, show ONLY the selected one
    if (formCardRedbus) formCardRedbus.style.display = state.platform === 'redbus' ? 'block' : 'none';
    if (formCardBms) formCardBms.style.display = state.platform === 'bms' ? 'block' : 'none';
    if (formCardIrctc) formCardIrctc.style.display = state.platform === 'irctc' ? 'block' : 'none';

    // Update Remote Viewport Screen
    if (screenRedbus) screenRedbus.classList.toggle('active', state.platform === 'redbus');
    if (screenBms) screenBms.classList.toggle('active', state.platform === 'bms');
    if (screenIrctc) screenIrctc.classList.toggle('active', state.platform === 'irctc');

    // Update Omnibox URL
    if (remoteUrlDisplay) {
      if (state.platform === 'redbus') {
        remoteUrlDisplay.textContent = `https://www.redbus.in/bus-tickets/${encodeURIComponent((rbFrom.value || 'mumbai').toLowerCase())}-to-${encodeURIComponent((rbTo.value || 'pune').toLowerCase())}`;
      } else if (state.platform === 'bms') {
        remoteUrlDisplay.textContent = `https://in.bookmyshow.com/explore/movies-${encodeURIComponent((bmsCity.value || 'mumbai').toLowerCase())}`;
      } else if (state.platform === 'irctc') {
        remoteUrlDisplay.textContent = `https://www.irctc.co.in/nget/train-search`;
      }
    }

    // Refresh CLI Command previews
    updateCliPreviews();
  }

  brandPills.forEach(pill => {
    pill.addEventListener('click', () => {
      selectPlatform(pill.dataset.platform);
    });
  });

  // ==========================================================
  // 3. LIVE CLI COMMAND PREVIEWS & SEAT PICKERS
  // ==========================================================
  function updateCliPreviews() {
    // RedBus CLI
    if (rbCliPreview) {
      const fromVal = (rbFrom && rbFrom.value.trim()) || 'Pune';
      const toVal = (rbTo && rbTo.value.trim()) || 'Nagpur';
      const dateVal = (rbDate && rbDate.value) || 'Tomorrow';
      const seatsVal = state.selectedRedbusSeats.length > 0 ? state.selectedRedbusSeats.join(',') : 'L1,L2';
      const boardingVal = (rbBoarding && rbBoarding.value.trim()) || 'Wageshwar';
      const droppingVal = (rbDropping && rbDropping.value.trim()) || 'Chhatrapati Square';
      const phoneVal = (rbPhone && rbPhone.value.trim()) || '9820198201';
      const nameVal = (rbPassengerName && rbPassengerName.value.trim()) || 'Rahul Sharma';
      rbCliPreview.textContent = `node redbus_playwright.js --from="${fromVal}" --to="${toVal}" --date="${dateVal}" --seats=${seatsVal} --boarding="${boardingVal}" --dropping="${droppingVal}" --phone="${phoneVal}" --name="${nameVal}"`;
      if (vpRbRoute) vpRbRoute.textContent = `${fromVal} ➔ ${toVal}`;
    }

    // Update the booking page link with current from/to
    const rbBookingLink = document.getElementById('rbOpenBookingLink');
    if (rbBookingLink && rbFrom && rbTo) {
      const f = encodeURIComponent(rbFrom.value || 'Pune');
      const t = encodeURIComponent(rbTo.value   || 'Nagpur');
      rbBookingLink.href = `/redbus.html?from=${f}&to=${t}`;
      rbBookingLink.textContent = `🚌 Open Full ${rbFrom.value || 'Pune'} → ${rbTo.value || 'Nagpur'} Booking Page →`;
    }

    // BMS CLI
    if (bmsCliPreview) {      const cityVal    = (bmsCity  && bmsCity.value.trim())  || 'Pune';
      const showVal    = (bmsMovie && bmsMovie.value.trim()) || 'Heart of the Beast';
      const dateVal    = (bmsDate  && bmsDate.value)         || 'Tomorrow';
      const seatsVal   = state.bmsSeatsCount || 2;
      const formatVal  = state.bmsSelectedFormat || '2D';
      const theaterVal = state.bmsSelectedTheater  ? `--theater="${state.bmsSelectedTheater}"` : '';
      const timeVal    = state.bmsSelectedShowtime
        ? `--time="${state.bmsSelectedShowtime}"`
        : `--timeFrom="${state.bmsTimeFrom}" --timeTo="${state.bmsTimeTo}"`;
      const priceVal   = `--maxPrice=${state.bmsPriceMax}`;
      const prefParts  = [state.bmsSeatPosition, state.bmsSeatRow].filter(Boolean);
      const prefVal    = prefParts.length ? `--seatPref="${prefParts.join(',')}"` : '';
      bmsCliPreview.textContent = `node index.js --city="${cityVal}" --show="${showVal}" --date="${dateVal}" --format="${formatVal}" --seats=${seatsVal} ${theaterVal} ${timeVal} ${priceVal} ${prefVal}`.replace(/\s+/g, ' ').trim();
      if (vpBmsTitle) vpBmsTitle.textContent = showVal;
    }

    // IRCTC CLI
    if (irctcCliPreview) {
      const fromVal = (irctcFrom && irctcFrom.value.trim().toUpperCase()) || 'CSMT';
      const toVal = (irctcTo && irctcTo.value.trim().toUpperCase()) || 'PUNE';
      const dateVal = (irctcDate && irctcDate.value) || 'Tomorrow';
      const classVal = (irctcClass && irctcClass.value) || '3A';
      const quotaVal = (irctcQuota && irctcQuota.value) === 'Tatkal' ? 'TQ' : (irctcQuota && irctcQuota.value) === 'Premium Tatkal' ? 'PT' : 'GN';
      const berthVal = (irctcBerth && irctcBerth.value) || 'Lower';
      irctcCliPreview.textContent = `node irctc_workflow.js --from="${fromVal}" --to="${toVal}" --date="${dateVal}" --class="${classVal}" --quota="${quotaVal}" --berth="${berthVal}"`;
      if (vpIrctcRoute) vpIrctcRoute.textContent = `${fromVal} ➔ ${toVal}`;
    }
  }

  // Hook input changes to update preview
  [rbFrom, rbTo, rbDate, rbOperator, rbBoarding, rbDropping, rbPhone, rbEmail, rbPassengerName, rbPassengerAge, rbPassengerGender].forEach(el => {
    if (el) el.addEventListener('input', updateCliPreviews);
    if (el) el.addEventListener('change', updateCliPreviews);
  });
  // BMS text inputs: only movie/city/date need CLI preview refresh (time handled separately below)
  [bmsCity, bmsMovie, bmsDate].forEach(el => {
    if (el) el.addEventListener('input', updateCliPreviews);
  });
  [irctcFrom, irctcTo, irctcDate, irctcClass, irctcQuota, irctcBerth].forEach(el => {
    if (el) el.addEventListener('input', updateCliPreviews);
  });

  // RedBus Mini Deck Seat Picker Interaction
  function initMiniDeck() {
    const berths = document.querySelectorAll('.berth-pill:not(.booked)');
    berths.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const seatNum = btn.dataset.seat;
        if (btn.classList.contains('selected')) {
          btn.classList.remove('selected');
          state.selectedRedbusSeats = state.selectedRedbusSeats.filter(s => s !== seatNum);
        } else {
          btn.classList.add('selected');
          if (!state.selectedRedbusSeats.includes(seatNum)) {
            state.selectedRedbusSeats.push(seatNum);
          }
        }

        // Sort seats (L before U, numbers ascending)
        state.selectedRedbusSeats.sort();

        // Update badge
        if (rbSeatsBadge) {
          rbSeatsBadge.textContent = state.selectedRedbusSeats.length > 0 
            ? `Seats: ${state.selectedRedbusSeats.join(', ')}` 
            : 'Select Seats';
        }

        // Animate visual cursor to clicked berth
        triggerCursorMotion(btn);
        updateCliPreviews();
      });
    });
  }
  initMiniDeck();

  // ==========================================================
  // BMS ENHANCED FORM LOGIC
  // ==========================================================

  // ── Helper: convert "HH:MM" string → minutes since midnight ──
  function timeToMinutes(hhmm) {
    const parts = (hhmm || '00:00').split(':');
    return parseInt(parts[0], 10) * 60 + parseInt(parts[1] || '0', 10);
  }

  // ── Helper: convert showtime string "06:15 PM" → minutes ──
  function showtimeToMinutes(timeStr) {
    // e.g. "06:15 PM" or "10:00 PM, Dolby 7.1"
    const clean = timeStr.split(',')[0].trim();
    const m = clean.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
    if (!m) return 0;
    let h = parseInt(m[1], 10);
    const min = parseInt(m[2], 10);
    const ampm = m[3].toUpperCase();
    if (ampm === 'PM' && h !== 12) h += 12;
    if (ampm === 'AM' && h === 12) h = 0;
    return h * 60 + min;
  }

  // DOM refs for new area/locality controls
  const bmsAreaSelect       = document.getElementById('bmsAreaSelect');
  const bmsLocalityRow      = document.getElementById('bmsLocalityRow');
  const bmsLocalityChips    = document.getElementById('bmsLocalityChips');
  const bmsTheaterCountHint = document.getElementById('bmsTheaterCountHint');
  const theaterStepNum      = document.getElementById('theaterStepNum');

  // ── Fetch theaters for the current city+area from API ──
  async function bmsLoadTheaters() {
    const city = (bmsCity && bmsCity.value.trim().toLowerCase()) || 'pune';
    const area = state.bmsSelectedArea === 'All' ? '' : state.bmsSelectedArea;
    try {
      const r = await fetch(`/api/bms/theaters?city=${encodeURIComponent(city)}&area=${encodeURIComponent(area)}`);
      const data = await r.json();
      state.bmsTheaters = data.theaters || [];
    } catch (e) {
      state.bmsTheaters = [];
    }
    // Build locality list from loaded theaters
    bmsRenderLocalityChips();
    bmsRenderTheaterCards();
  }

  // ── Render locality filter chips ──
  function bmsRenderLocalityChips() {
    if (!bmsLocalityRow || !bmsLocalityChips) return;

    // Collect unique localities from loaded theaters
    const localitySet = new Set();
    state.bmsTheaters.forEach(t => (t.localities || []).forEach(l => localitySet.add(l)));
    const localities = [...localitySet].sort();

    if (localities.length <= 1 || state.bmsSelectedArea === 'All') {
      bmsLocalityRow.style.display = 'none';
      if (theaterStepNum) theaterStepNum.textContent = '2';
      return;
    }

    bmsLocalityRow.style.display = 'block';
    if (theaterStepNum) theaterStepNum.textContent = '3';

    bmsLocalityChips.innerHTML = [
      `<button type="button" class="locality-chip${state.bmsSelectedLocality === '' ? ' active' : ''}" data-locality="">All</button>`,
      ...localities.map(l =>
        `<button type="button" class="locality-chip${state.bmsSelectedLocality === l ? ' active' : ''}" data-locality="${escapeAttr(l)}">${l}</button>`)
    ].join('');

    bmsLocalityChips.querySelectorAll('.locality-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        state.bmsSelectedLocality = chip.dataset.locality;
        state.bmsSelectedTheater  = null;
        state.bmsSelectedShowtime = null;
        bmsLocalityChips.querySelectorAll('.locality-chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        bmsRenderTheaterCards();
        updateCliPreviews();
      });
    });
  }

  // ── Render theater cards with inline showtime chips ──
  function bmsRenderTheaterCards() {
    if (!bmsTheaterCards) return;

    // Apply locality filter on top of already area-filtered theaters
    let theaters = state.bmsTheaters;
    if (state.bmsSelectedLocality) {
      theaters = theaters.filter(t =>
        (t.localities || []).some(l => l === state.bmsSelectedLocality)
      );
    }

    // Update count hint
    if (bmsTheaterCountHint) {
      bmsTheaterCountHint.textContent = theaters.length ? `(${theaters.length} theater${theaters.length > 1 ? 's' : ''})` : '';
    }

    if (!theaters.length) {
      bmsTheaterCards.innerHTML = `<div class="theater-loading">No theaters found for this area.</div>`;
      bmsShowSuggestion('no-theaters');
      return;
    }

    // Always read time directly from DOM so it's never stale
    const fromMin = timeToMinutes(bmsTimeFrom ? bmsTimeFrom.value : state.bmsTimeFrom);
    const toMin   = timeToMinutes(bmsTimeTo   ? bmsTimeTo.value   : state.bmsTimeTo);

    let totalMatchedShowtimes = 0;
    let html = '';

    theaters.forEach((theater) => {
      // Filter showtimes by format, time range, and price
      const matchingShowtimes = theater.showtimes.filter(st => {
        const fmtOk = state.bmsSelectedFormat === 'Any' || st.format === state.bmsSelectedFormat;
        const stMin = showtimeToMinutes(st.time);
        const timeOk = stMin >= fromMin && stMin <= toMin;
        // Price check: does at least one tier fall in range?
        const priceOk = Object.values(st.tiers || {}).some(p => p >= state.bmsPriceMin && p <= state.bmsPriceMax);
        return fmtOk && timeOk && priceOk;
      });

      totalMatchedShowtimes += matchingShowtimes.length;

      // Build format tags
      const fmtTags = theater.formats.map(f => `<span class="theater-format-tag">${f}</span>`).join('');

      // Build all showtime chips (grey out non-matching)
      const chips = theater.showtimes.map(st => {
        const fmtOk = state.bmsSelectedFormat === 'Any' || st.format === state.bmsSelectedFormat;
        const stMin = showtimeToMinutes(st.time);
        const timeOk = stMin >= fromMin && stMin <= toMin;
        const priceOk = Object.values(st.tiers || {}).some(p => p >= state.bmsPriceMin && p <= state.bmsPriceMax);
        const matches = fmtOk && timeOk && priceOk;

        const isSelected = state.bmsSelectedTheater === theater.name && state.bmsSelectedShowtime === st.time;
        const statusShort = st.status === 'Fast Filling' ? '🔥' : st.status === 'Almost Full' ? '⚠️' : '';
        // Show cheapest matching price in chip
        const matchPrices = Object.values(st.tiers || {}).filter(p => p >= state.bmsPriceMin && p <= state.bmsPriceMax);
        const priceHint = matchPrices.length ? ` ₹${Math.min(...matchPrices)}` : '';

        return `<button type="button"
          class="showtime-chip${isSelected ? ' selected' : ''}${!matches ? ' filtered-out' : ''}"
          data-theater="${escapeAttr(theater.name)}"
          data-time="${escapeAttr(st.time)}"
          data-format="${escapeAttr(st.format)}"
          data-status="${escapeAttr(st.status)}"
          title="${st.format} · ${st.status}"
          >${st.time.split(',')[0]}${priceHint}${statusShort ? `<span class="chip-status">${statusShort}</span>` : ''}</button>`;
      }).join('');

      const isTheaterSelected = state.bmsSelectedTheater === theater.name;

      html += `
        <div class="theater-card-item${isTheaterSelected ? ' selected' : ''}" data-theater="${escapeAttr(theater.name)}">
          <div class="theater-card-name">${theater.name}</div>
          <div class="theater-card-meta">
            <span class="theater-card-location">📍 ${theater.location}</span>
            ${fmtTags}
          </div>
          ${matchingShowtimes.length === 0
            ? `<div class="theater-no-match">No showtimes match your format/time/price filters</div>`
            : `<div class="theater-showtimes-strip">${chips}</div>`
          }
        </div>`;
    });

    bmsTheaterCards.innerHTML = html;

    // Update matched-shows pill
    if (bmsMatchedCount) bmsMatchedCount.textContent = totalMatchedShowtimes;

    // Attach showtime chip clicks
    bmsTheaterCards.querySelectorAll('.showtime-chip:not(.filtered-out)').forEach(chip => {
      chip.addEventListener('click', () => {
        state.bmsSelectedTheater = chip.dataset.theater;
        state.bmsSelectedShowtime = chip.dataset.time;
        bmsHideSuggestion();
        bmsRenderTheaterCards(); // re-render to update selected states
        updateCliPreviews();
      });
    });

    // Attach theater card header click (selects theater without showtime)
    bmsTheaterCards.querySelectorAll('.theater-card-item').forEach(card => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('.showtime-chip')) return;
        state.bmsSelectedTheater = card.dataset.theater;
        state.bmsSelectedShowtime = null;
        bmsRenderTheaterCards();
        updateCliPreviews();
      });
    });

    // Run suggestion logic
    bmsRunSuggestion(totalMatchedShowtimes, theaters.length);
  }

  // ── Run all filters and re-render (called on any filter change) ──
  function bmsRunFilters() {
    // Always sync time state from DOM first
    if (bmsTimeFrom) state.bmsTimeFrom = bmsTimeFrom.value;
    if (bmsTimeTo)   state.bmsTimeTo   = bmsTimeTo.value;
    // Reset showtime selection when filters change
    state.bmsSelectedShowtime = null;
    bmsRenderTheaterCards();
    bmsUpdatePriceBadge();
    updateCliPreviews();
  }

  // ── Price badge + seats-in-range text ──
  function bmsUpdatePriceBadge() {
    if (!bmsActivePriceBadge) return;
    const min = state.bmsPriceMin;
    const max = state.bmsPriceMax;
    if (min === 0 && max >= 9999) {
      bmsActivePriceBadge.textContent = 'Any Price';
    } else if (min === 0) {
      bmsActivePriceBadge.textContent = `Under ₹${max}`;
    } else {
      bmsActivePriceBadge.textContent = `₹${min} – ₹${max}`;
    }
    // Count tiers across all loaded theaters
    let tierSet = new Set();
    state.bmsTheaters.forEach(t => {
      t.showtimes.forEach(st => {
        Object.entries(st.tiers || {}).forEach(([tier, price]) => {
          if (price >= min && price <= max) tierSet.add(tier);
        });
      });
    });
    if (bmsSeatsInRange) {
      bmsSeatsInRange.textContent = tierSet.size > 0
        ? `(${[...tierSet].join(', ')} available)`
        : '— no tiers in this range';
    }
  }

  // ── Show/hide suggestion panel ──
  function bmsRunSuggestion(matchedShowtimes, totalTheaters) {
    if (!bmsSuggestionPanel) return;
    if (matchedShowtimes > 0) { bmsHideSuggestion(); return; }

    // Build suggestions based on what's wrong
    let title = 'No showtimes match your filters';
    let bodyLines = [];
    let actions = [];

    const city = (bmsCity && bmsCity.value.trim()) || 'Pune';
    const movie = (bmsMovie && bmsMovie.value.trim()) || 'this movie';

    if (totalTheaters === 0) {
      title = `No theaters found in ${state.bmsSelectedArea}`;
      bodyLines = [
        `No theaters were found for <strong>${city}</strong> in the <strong>${state.bmsSelectedArea}</strong> area.`,
        `Try a different area or check if the city name is correct.`
      ];
      actions = [
        { label: '🗺️ Show All Areas', action: 'area-all' },
        { label: '🏙️ Change City', action: 'city-change' }
      ];
    } else if (state.bmsSelectedFormat !== 'Any') {
      title = `"${state.bmsSelectedFormat}" format not found in this area`;
      bodyLines = [
        `No theaters in <strong>${state.bmsSelectedArea}</strong> are screening <strong>${movie}</strong> in <strong>${state.bmsSelectedFormat}</strong> format.`,
        `Available alternatives:`
      ];
      // Collect formats actually available
      const availFormats = new Set();
      state.bmsTheaters.forEach(t => t.formats.forEach(f => availFormats.add(f)));
      bodyLines.push(`<ul>${[...availFormats].map(f => `<li>${f}</li>`).join('')}</ul>`);
      actions = [
        { label: '🎞️ Switch to 2D', action: 'format-2d' },
        { label: '🎞️ Try Any Format', action: 'format-any' },
        { label: '🕐 Expand Time Range', action: 'time-expand' }
      ];
    } else {
      title = 'No showtimes match your time & price filters';
      bodyLines = [
        `Try widening your showtime range or adjusting the price range.`,
        `Other options:`
      ];
      actions = [
        { label: '🕐 Expand to All Day', action: 'time-expand' },
        { label: '💰 Any Price', action: 'price-any' },
        { label: '🗺️ Try Another Area', action: 'area-all' }
      ];
    }

    if (bmsSuggestionTitle) bmsSuggestionTitle.textContent = title;
    if (bmsSuggestionBody)  bmsSuggestionBody.innerHTML = bodyLines.join('<br>');

    if (bmsSuggestionActions) {
      bmsSuggestionActions.innerHTML = actions.map(a =>
        `<button type="button" class="suggest-action-btn primary-suggest" data-action="${a.action}">${a.label}</button>`
      ).join('');

      bmsSuggestionActions.querySelectorAll('.suggest-action-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const act = btn.dataset.action;
          if (act === 'format-2d')   { bmsSetFormat('2D'); }
          if (act === 'format-any')  { bmsSetFormat('Any'); }
          if (act === 'time-expand') { bmsExpandTime(); }
          if (act === 'price-any')   { bmsSetPriceRange(0, 9999); }
          if (act === 'area-all')    { bmsSetArea('All'); }
          if (act === 'city-change') { if (bmsCity) bmsCity.focus(); }
        });
      });
    }

    if (bmsSuggestionPanel) bmsSuggestionPanel.style.display = 'block';
  }

  function bmsHideSuggestion() {
    if (bmsSuggestionPanel) bmsSuggestionPanel.style.display = 'none';
  }

  // ── Quick-fix helpers called by suggestion buttons ──
  function bmsSetFormat(fmt) {
    state.bmsSelectedFormat = fmt;
    document.querySelectorAll('.format-pill').forEach(p => {
      p.classList.toggle('active', p.dataset.format === fmt);
    });
    bmsRunFilters();
  }
  function bmsExpandTime() {
    state.bmsTimeFrom = '00:00';
    state.bmsTimeTo   = '23:59';
    if (bmsTimeFrom) { bmsTimeFrom.value = '00:00'; }
    if (bmsTimeTo)   { bmsTimeTo.value   = '23:59'; }
    // Manually trigger change to ensure re-render
    bmsRunFilters();
  }
  function bmsSetPriceRange(min, max) {
    state.bmsPriceMin = min;
    state.bmsPriceMax = max;
    document.querySelectorAll('.price-range-pill').forEach(p => {
      p.classList.toggle('active',
        parseInt(p.dataset.min) === min && parseInt(p.dataset.max) === max);
    });
    bmsUpdatePriceBadge();
    bmsRunFilters();
  }
  function bmsSetArea(area) {
    state.bmsSelectedArea     = area;
    state.bmsSelectedLocality = '';
    state.bmsSelectedTheater  = null;
    state.bmsSelectedShowtime = null;
    if (bmsAreaSelect) bmsAreaSelect.value = area;
    bmsLoadTheaters();
  }

  function escapeAttr(str) {
    return String(str).replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  // ── Wire FORMAT pills ──
  document.querySelectorAll('.format-pill').forEach(pill => {
    pill.addEventListener('click', () => {
      state.bmsSelectedFormat = pill.dataset.format;
      document.querySelectorAll('.format-pill').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      bmsRunFilters();
    });
  });

  // ── Wire AREA select dropdown ──
  if (bmsAreaSelect) {
    bmsAreaSelect.addEventListener('change', () => {
      state.bmsSelectedArea     = bmsAreaSelect.value;
      state.bmsSelectedLocality = '';
      state.bmsSelectedTheater  = null;
      state.bmsSelectedShowtime = null;
      bmsLoadTheaters();
    });
  }

  // ── Wire PRICE RANGE pills ──
  document.querySelectorAll('.price-range-pill').forEach(pill => {
    pill.addEventListener('click', () => {
      const min = parseInt(pill.dataset.min, 10);
      const max = parseInt(pill.dataset.max, 10);
      bmsSetPriceRange(min, max);
    });
  });

  // ── Wire MANUAL PRICE apply ──
  if (bmsApplyManualPrice && bmsManualPrice) {
    bmsApplyManualPrice.addEventListener('click', () => {
      const val = parseInt(bmsManualPrice.value, 10);
      if (!isNaN(val) && val > 0) {
        // Manual = 0 to val range, deactivate all preset pills
        state.bmsPriceMin = 0;
        state.bmsPriceMax = val;
        document.querySelectorAll('.price-range-pill').forEach(p => p.classList.remove('active'));
        bmsUpdatePriceBadge();
        bmsRunFilters();
      }
    });
    bmsManualPrice.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') bmsApplyManualPrice.click();
    });
  }

  // ── Wire SHOWTIME range selects (use 'change' — fired when user picks a value) ──
  if (bmsTimeFrom) {
    bmsTimeFrom.addEventListener('change', () => {
      state.bmsTimeFrom = bmsTimeFrom.value;
      bmsRunFilters();
    });
  }
  if (bmsTimeTo) {
    bmsTimeTo.addEventListener('change', () => {
      state.bmsTimeTo = bmsTimeTo.value;
      bmsRunFilters();
    });
  }

  // ── Wire city input (reload theaters on city change) ──
  if (bmsCity) bmsCity.addEventListener('change', () => {
    state.bmsSelectedArea     = 'All';
    state.bmsSelectedLocality = '';
    state.bmsSelectedTheater  = null;
    state.bmsSelectedShowtime = null;
    if (bmsAreaSelect) bmsAreaSelect.value = 'All';
    bmsLoadTheaters();
  });

  // ── Initial BMS load ──
  if (bmsAreaSelect) bmsAreaSelect.value = 'Central Pune';
  bmsLoadTheaters();
  bmsUpdatePriceBadge();

  // ==========================================================
  // BMS SEAT PREFERENCE WIRING
  // ==========================================================
  const bmsSeatPrefSummary = document.getElementById('bmsSeatPrefSummary');
  const bmsClearSeatPref   = document.getElementById('bmsClearSeatPref');

  function bmsBuildPrefSummary() {
    const parts = [];
    if (state.bmsSeatPosition) parts.push(state.bmsSeatPosition);
    if (state.bmsSeatRow)      parts.push(state.bmsSeatRow);
    return parts.length ? parts.join(' + ') : 'No preference';
  }

  function bmsUpdatePrefSummary() {
    if (!bmsSeatPrefSummary) return;
    const text = bmsBuildPrefSummary();
    const hasPreference = !!(state.bmsSeatPosition || state.bmsSeatRow);
    bmsSeatPrefSummary.textContent = text;
    bmsSeatPrefSummary.classList.toggle('empty', !hasPreference);
    if (bmsClearSeatPref) bmsClearSeatPref.style.display = hasPreference ? 'inline-block' : 'none';
    updateCliPreviews();
  }

  // Wire position pills
  document.querySelectorAll('.seat-pref-pill[data-group="position"]').forEach(pill => {
    pill.addEventListener('click', () => {
      const pref = pill.dataset.pref;
      if (state.bmsSeatPosition === pref) {
        // Toggle off — same as clearing preference
        state.bmsSeatPosition = '';
        pill.classList.remove('active');
      } else {
        state.bmsSeatPosition = pref;
        document.querySelectorAll('.seat-pref-pill[data-group="position"]').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
      }
      bmsUpdatePrefSummary();
    });
  });

  // Wire row type pills
  document.querySelectorAll('.seat-pref-pill[data-group="row"]').forEach(pill => {
    pill.addEventListener('click', () => {
      const pref = pill.dataset.pref;
      if (state.bmsSeatRow === pref) {
        state.bmsSeatRow = '';
        pill.classList.remove('active');
      } else {
        state.bmsSeatRow = pref;
        document.querySelectorAll('.seat-pref-pill[data-group="row"]').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
      }
      bmsUpdatePrefSummary();
    });
  });

  // Clear all preferences
  if (bmsClearSeatPref) {
    bmsClearSeatPref.addEventListener('click', () => {
      state.bmsSeatPosition = '';
      state.bmsSeatRow = '';
      document.querySelectorAll('.seat-pref-pill').forEach(p => p.classList.remove('active'));
      bmsUpdatePrefSummary();
    });
  }

  // BookMyShow Seat Count Stepper
  if (bmsMinusBtn && bmsPlusBtn && bmsSeatVal) {
    bmsMinusBtn.addEventListener('click', () => {
      if (state.bmsSeatsCount > 1) {
        state.bmsSeatsCount--;
        bmsSeatVal.textContent = state.bmsSeatsCount;
        updateCliPreviews();
      }
    });
    bmsPlusBtn.addEventListener('click', () => {
      if (state.bmsSeatsCount < 10) {
        state.bmsSeatsCount++;
        bmsSeatVal.textContent = state.bmsSeatsCount;
        updateCliPreviews();
      }
    });
  }

  // Copy CLI Command Buttons
  function setupCopyButton(btn, previewEl) {
    if (!btn || !previewEl) return;
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(previewEl.textContent);
        const originalText = btn.textContent;
        btn.textContent = 'Copied!';
        btn.style.color = '#10b981';
        setTimeout(() => {
          btn.textContent = originalText;
          btn.style.color = '';
        }, 1800);
      } catch (err) {
        console.error('Copy failed', err);
      }
    });
  }
  setupCopyButton(copyRbCmdBtn, rbCliPreview);
  setupCopyButton(copyBmsCmdBtn, bmsCliPreview);
  setupCopyButton(copyIrctcCmdBtn, irctcCliPreview);

  // ==========================================================
  // 4. ANIMATED CURSOR FOLLOWER SIMULATION
  // ==========================================================
  function triggerCursorMotion(targetElement) {
    if (!viewportCursor || !cursorRipple) return;
    try {
      const rect = targetElement.getBoundingClientRect();
      const parentRect = document.querySelector('.remote-viewport-canvas').getBoundingClientRect();
      const top = Math.max(20, rect.top - parentRect.top + 20);
      const left = Math.max(20, rect.left - parentRect.left + 40);

      viewportCursor.style.top = `${top}px`;
      viewportCursor.style.left = `${left}px`;

      cursorRipple.classList.remove('click-anim');
      void cursorRipple.offsetWidth; // Trigger reflow
      cursorRipple.classList.add('click-anim');
    } catch (e) {
      // Fallback
    }
  }

  // ==========================================================
  // 5. COLLAPSIBLE TERMINAL DRAWER & LOGS
  // ==========================================================
  if (drawerHeaderToggle && terminalDrawer) {
    drawerHeaderToggle.addEventListener('click', (e) => {
      // Don't toggle if user clicked Clear button
      if (e.target.closest('#clearLogsBtn')) return;
      terminalDrawer.classList.toggle('collapsed');
    });
  }

  if (clearLogsBtn && drawerTerminalBody) {
    clearLogsBtn.addEventListener('click', () => {
      drawerTerminalBody.innerHTML = `
        <div class="terminal-row system">
          <span class="t-time">${new Date().toLocaleTimeString()}</span>
          <span class="t-msg">[AGENT] Terminal output cleared.</span>
        </div>`;
    });
  }

  function appendTerminalLog(msg, type = 'normal') {
    if (!drawerTerminalBody) return;
    const timeStr = new Date().toLocaleTimeString();
    const row = document.createElement('div');
    row.className = `terminal-row ${type}`;
    row.innerHTML = `<span class="t-time">${timeStr}</span><span class="t-msg">${escapeHtml(msg)}</span>`;
    drawerTerminalBody.appendChild(row);
    drawerTerminalBody.scrollTop = drawerTerminalBody.scrollHeight;
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  // ==========================================================
  // 6. PIPELINE STEP INDICATOR & CONNECTION BADGE
  // ==========================================================
  function setPipelineStep(stepNumber) {
    pipeSteps.forEach((step, idx) => {
      if (!step) return;
      const stepIdx = idx + 1;
      if (stepIdx < stepNumber) {
        step.classList.add('completed');
        step.classList.remove('active');
      } else if (stepIdx === stepNumber) {
        step.classList.add('active');
        step.classList.remove('completed');
      } else {
        step.classList.remove('active', 'completed');
      }
    });
  }

  function setViewportStatus(label, type = 'idle') {
    if (badgeStatusText) badgeStatusText.textContent = label;
    if (badgeDot) {
      badgeDot.className = 'badge-dot';
      if (type !== 'idle') badgeDot.classList.add(type);
    }
    if (engineStatusLabel) engineStatusLabel.textContent = `Agent Engine: ${label}`;
  }

  // ==========================================================
  // 7. AGENT EXECUTION VIA /api/start-agent & SSE STREAMING
  // ==========================================================
  async function spawnAgent(platform) {
    if (state.isRunning) {
      alert('An automation process is already active. Please wait or click Stop.');
      return;
    }

    state.isRunning = true;
    setViewportStatus('Spawning Remote Chrome', 'spawning');
    setPipelineStep(1);

    // Expand terminal drawer
    if (terminalDrawer) terminalDrawer.classList.remove('collapsed');
    appendTerminalLog(`[LAUNCH] Initiating autonomous ${platform.toUpperCase()} pipeline...`, 'system');

    // Prepare clean JSON payload
    let payload = { platform };
    if (platform === 'redbus') {
      payload.from = (rbFrom && rbFrom.value.trim()) || 'Pune';
      payload.to = (rbTo && rbTo.value.trim()) || 'Nagpur';
      payload.date = (rbDate && rbDate.value) || 'Tomorrow';
      payload.seats = state.selectedRedbusSeats.length > 0 ? state.selectedRedbusSeats.join(',') : 'L1,L2';
      payload.operator = rbOperator ? rbOperator.value : '';
      payload.boarding = rbBoarding ? rbBoarding.value.trim() : 'Wageshwar';
      payload.dropping = rbDropping ? rbDropping.value.trim() : 'Chhatrapati Square';
      payload.phone = rbPhone ? rbPhone.value.trim() : '9820198201';
      payload.email = rbEmail ? rbEmail.value.trim() : 'rahul.booking@gmail.com';
      payload.name = rbPassengerName ? rbPassengerName.value.trim() : 'Rahul Sharma';
      payload.age = rbPassengerAge ? parseInt(rbPassengerAge.value, 10) : 28;
    } else if (platform === 'bms') {
      payload.city     = (bmsCity  && bmsCity.value.trim())  || 'Pune';
      payload.show     = (bmsMovie && bmsMovie.value.trim()) || 'Heart of the Beast';
      payload.date     = (bmsDate  && bmsDate.value)         || 'Tomorrow';
      payload.seats    = String(state.bmsSeatsCount || 2);
      payload.format   = state.bmsSelectedFormat  || '2D';
      payload.theater  = state.bmsSelectedTheater || '';
      payload.time     = state.bmsSelectedShowtime || '';
      payload.maxPrice = state.bmsPriceMax || 300;
      const prefParts  = [state.bmsSeatPosition, state.bmsSeatRow].filter(Boolean);
      payload.seatPref = prefParts.join(','); // e.g. "Middle,Aisle" or "" for no preference
    } else if (platform === 'irctc') {
      payload.from = (irctcFrom && irctcFrom.value.trim().toUpperCase()) || 'CSMT';
      payload.to = (irctcTo && irctcTo.value.trim().toUpperCase()) || 'PUNE';
      payload.date = (irctcDate && irctcDate.value) || 'Tomorrow';
      payload.class = (irctcClass && irctcClass.value) || '3A';
      payload.quota = (irctcQuota && irctcQuota.value) === 'Tatkal' ? 'TQ' : (irctcQuota && irctcQuota.value) === 'Premium Tatkal' ? 'PT' : 'GN';
      payload.berth = (irctcBerth && irctcBerth.value) || 'Lower';
    }

    try {
      const resp = await fetch('/api/start-agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await resp.json();

      if (!resp.ok || !data.success) {
        throw new Error(data.error || 'Failed to initialize agent process');
      }

      state.runId = data.runId;
      appendTerminalLog(`[PROC] Remote Chrome PID spawned. RunId: ${state.runId}`, 'system');

      // Connect SSE Live Log Stream
      listenToEventStream(state.runId, platform);
    } catch (err) {
      appendTerminalLog(`[ERROR] ${err.message}`, 'error');
      setViewportStatus('Idle / Failed', 'idle');
      state.isRunning = false;
    }
  }

  function listenToEventStream(runId, platform) {
    if (state.eventSource) {
      state.eventSource.close();
    }

    state.eventSource = new EventSource(`/api/automation/stream/${runId}`);

    state.eventSource.onmessage = (event) => {
      try {
        const item = JSON.parse(event.data);
        const text = item.text || '';

        // Classify log type
        let logType = 'normal';
        if (text.includes('ERROR') || text.includes('failed')) logType = 'error';
        else if (text.includes('SUCCESS') || text.includes('Done') || text.includes('Ready')) logType = 'success';
        else if (text.includes('WARN')) logType = 'warn';

        appendTerminalLog(text, logType);

        // Progress pipeline & cursor according to events
        if (text.includes('Launching headed Chrome') || text.includes('Navigating')) {
          setPipelineStep(1);
          setViewportStatus('Route Searching', 'selecting');
        } else if (text.includes('Extracting seat map') || text.includes('available berths') || text.includes('Seating layout')) {
          setPipelineStep(2);
          setViewportStatus('Seat Map Extracted', 'selecting');
        } else if (text.includes('Selecting seat') || text.includes('Clicking seat') || text.includes('Auto-Selecting')) {
          setPipelineStep(3);
          setViewportStatus('Selecting Seats', 'selecting');
          // Animate cursor to seats in viewport
          const targetSeatEl = document.querySelector('.live-berth.active-selected') || document.querySelector('.seat-cell.active-bms');
          if (targetSeatEl) triggerCursorMotion(targetSeatEl);
        } else if (text.includes('Proceed to Pay') || text.includes('Payment page') || text.includes('Awaiting payment') || text.includes('Checkout')) {
          triggerPaymentHandoff(platform);
        }
      } catch (err) {
        // Raw text message
        appendTerminalLog(event.data);
      }
    };

    state.eventSource.addEventListener('status', (e) => {
      try {
        const data = JSON.parse(e.data);
        if (data.status === 'completed' || data.status === 'exited') {
          appendTerminalLog(`[AGENT] CLI Process execution cycle ended.`, 'system');
          state.isRunning = false;
          // Trigger payment banner if not already triggered
          triggerPaymentHandoff(platform);
        }
      } catch (err) {}
    });

    state.eventSource.onerror = () => {
      state.eventSource.close();
      state.isRunning = false;
    };
  }

  // Trigger Human-in-the-Loop Payment Stage
  function triggerPaymentHandoff(platform) {
    setPipelineStep(4);
    setViewportStatus('Awaiting Payment', 'payment');
    if (paymentHandoffBanner) {
      paymentHandoffBanner.style.display = 'flex';
      paymentHandoffBanner.scrollIntoView({ behavior: 'smooth' });
    }
    appendTerminalLog(`[AWAITING_PAYMENT] Live Chrome paused at checkout. Human payment action required.`, 'warn');
  }

  // Hook Execute Buttons
  if (executeRbAgentBtn) executeRbAgentBtn.addEventListener('click', () => spawnAgent('redbus'));
  if (executeBmsAgentBtn) executeBmsAgentBtn.addEventListener('click', () => spawnAgent('bms'));
  if (executeIrctcAgentBtn) executeIrctcAgentBtn.addEventListener('click', () => spawnAgent('irctc'));

  // Global Emergency Stop Button
  if (globalStopBtn) {
    globalStopBtn.addEventListener('click', async () => {
      if (state.eventSource) state.eventSource.close();
      try {
        await fetch('/api/automation/stop', { method: 'POST' });
      } catch (e) {}
      state.isRunning = false;
      setViewportStatus('Agent Engine Idle', 'idle');
      setPipelineStep(1);
      if (paymentHandoffBanner) paymentHandoffBanner.style.display = 'none';
      appendTerminalLog(`[EMERGENCY_STOP] User aborted all browser processes.`, 'error');
    });
  }

  // Take Control Button
  if (takeControlBtn) {
    takeControlBtn.addEventListener('click', () => {
      alert('Chromium is running headed on your display. You can click into the native Chrome window to directly interact with the DOM, solve any CAPTCHAs, or input passwords.');
    });
  }

  // ==========================================================
  // 8. CONVERSATIONAL AGENT CHAT FORM
  // ==========================================================
  if (agentChatForm && agentChatInput) {
    agentChatForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const prompt = agentChatInput.value.trim();
      if (!prompt) return;

      agentChatInput.value = '';
      appendUserChatMessage(prompt);

      // Simple Natural Language Router for Instant Dynamic Card Switching
      const lower = prompt.toLowerCase();
      if (lower.includes('redbus') || lower.includes('bus')) {
        selectPlatform('redbus');
        appendAgentChatMessage(`Switched to <strong>RedBus</strong>. I've configured the route options for your trip. Click Execute to spawn Live Chrome.`);
        return;
      } else if (lower.includes('bookmyshow') || lower.includes('bms') || lower.includes('movie') || lower.includes('cinema')) {
        selectPlatform('bms');
        appendAgentChatMessage(`Switched to <strong>BookMyShow</strong>. I've loaded cinema booking parameters. Ready to launch Chrome on demand.`);
        return;
      } else if (lower.includes('irctc') || lower.includes('train') || lower.includes('rail')) {
        selectPlatform('irctc');
        appendAgentChatMessage(`Switched to <strong>IRCTC</strong>. Indian Railways reservation form is mounted.`);
        return;
      }

      // Fallback: Query backend /api/chat
      try {
        const resp = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: prompt })
        });
        const data = await resp.json();
        appendAgentChatMessage(data.reply || `I've registered your request: "${prompt}". Ready to book when you click Execute.`);
      } catch (err) {
        appendAgentChatMessage(`Understood! You can inspect the live CLI command preview and click "Spawn Live Chrome" when ready.`);
      }
    });
  }

  function appendUserChatMessage(msg) {
    if (!chatThreadContainer) return;
    const row = document.createElement('div');
    row.className = 'chat-row user';
    row.style.justifyContent = 'flex-end';
    row.innerHTML = `
      <div class="bubble-content" style="background: rgba(37, 99, 235, 0.15); border-color: rgba(37, 99, 235, 0.4); max-width: 80%;">
        <p style="margin: 0; color: #ffffff;">${escapeHtml(msg)}</p>
      </div>`;
    chatThreadContainer.appendChild(row);
    chatThreadContainer.scrollTop = chatThreadContainer.scrollHeight;
  }

  function appendAgentChatMessage(htmlMsg) {
    if (!chatThreadContainer) return;
    const row = document.createElement('div');
    row.className = 'chat-row agent';
    row.innerHTML = `
      <div class="agent-avatar">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
          <path d="M12 2a2 2 0 0 1 2 2c0 .74-.4 1.38-1 1.72V7h2a3 3 0 0 1 3 3v2h1a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-1v1a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-1H3a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h1v-2a3 3 0 0 1 3-3h2V5.72A2 2 0 0 1 10 4a2 2 0 0 1 2-2z"></path>
        </svg>
      </div>
      <div class="bubble-content">
        <p>${htmlMsg}</p>
      </div>`;
    chatThreadContainer.appendChild(row);
    chatThreadContainer.scrollTop = chatThreadContainer.scrollHeight;
  }

  // ==========================================================
  // 9. UNIFIED PAYMENT GATEWAY & TICKET GENERATION
  // ==========================================================
  if (openGatewayModalBtn) {
    openGatewayModalBtn.addEventListener('click', () => {
      openPaymentGatewayModal();
    });
  }

  function openPaymentGatewayModal() {
    if (!paymentModalBackdrop) return;

    // Populate dynamic modal info based on active platform
    if (state.platform === 'redbus') {
      if (payServicePill) { payServicePill.textContent = 'RedBus Verified'; payServicePill.style.color = '#e23744'; }
      if (payServiceTitle) payServiceTitle.textContent = (rbOperator && rbOperator.value) || 'Zingbus Plus Electric & Luxury';
      const seats = state.selectedRedbusSeats.length > 0 ? state.selectedRedbusSeats.join(', ') : 'L1, L2';
      if (payServiceRoute) payServiceRoute.textContent = `${(rbFrom && rbFrom.value) || 'Mumbai'} ➔ ${(rbTo && rbTo.value) || 'Pune'} • Berths ${seats}`;
      state.baseFare = 998;
    } else if (state.platform === 'bms') {
      if (payServicePill) { payServicePill.textContent = 'BookMyShow Cinema'; payServicePill.style.color = '#f84464'; }
      if (payServiceTitle) payServiceTitle.textContent = (bmsMovie && bmsMovie.value) || 'Heart of the Beast';
      if (payServiceRoute) payServiceRoute.textContent = `${(bmsCity && bmsCity.value) || 'Mumbai'} • ${state.bmsSeatsCount} Cinema Tickets`;
      state.baseFare = (state.bmsSeatsCount || 2) * 350;
    } else if (state.platform === 'irctc') {
      if (payServicePill) { payServicePill.textContent = 'IRCTC e-Ticketing'; payServicePill.style.color = '#3b82f6'; }
      if (payServiceTitle) payServiceTitle.textContent = 'Deccan Queen Superfast (Train #12123)';
      if (payServiceRoute) payServiceRoute.textContent = `${(irctcFrom && irctcFrom.value) || 'CSMT'} ➔ ${(irctcTo && irctcTo.value) || 'PUNE'} • Class ${irctcClass ? irctcClass.value : '3A'}`;
      state.baseFare = 780;
    }

    calculateTotalFare();
    paymentModalBackdrop.classList.add('active');
  }

  function calculateTotalFare() {
    const convenience = 50;
    const gst = Math.round(state.baseFare * 0.05);
    const total = Math.max(0, state.baseFare + convenience + gst - state.appliedDiscount);

    if (payBaseFare) payBaseFare.textContent = `₹${state.baseFare}.00`;
    if (payGrandTotal) payGrandTotal.textContent = `₹${total}.00`;

    if (state.appliedDiscount > 0) {
      if (payDiscountRow) payDiscountRow.style.display = 'flex';
      if (payPromoCode) payPromoCode.textContent = state.promoCode;
      if (payDiscountVal) payDiscountVal.textContent = `-₹${state.appliedDiscount}.00`;
    } else {
      if (payDiscountRow) payDiscountRow.style.display = 'none';
    }
  }

  // Promo Code Application
  if (modalApplyPromoBtn && modalPromoInput && modalPromoAlert) {
    modalApplyPromoBtn.addEventListener('click', () => {
      const code = modalPromoInput.value.trim().toUpperCase();
      if (code === 'FIRST50' || code === 'OMNIPASS') {
        state.appliedDiscount = 50;
        state.promoCode = code;
        modalPromoAlert.textContent = `✓ Promo applied! ₹50.00 discount deducted.`;
        modalPromoAlert.style.color = '#10b981';
      } else {
        state.appliedDiscount = 0;
        modalPromoAlert.textContent = `Invalid promo code. Try FIRST50.`;
        modalPromoAlert.style.color = '#f87171';
      }
      calculateTotalFare();
    });
  }

  // Payment Method Tabs
  methodTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      methodTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const tabKey = tab.dataset.tab;
      document.querySelectorAll('.tab-view').forEach(view => {
        view.classList.toggle('active', view.id === `view-${tabKey}`);
      });
    });
  });

  // Close Payment Modal
  if (closePaymentModalX && paymentModalBackdrop) {
    closePaymentModalX.addEventListener('click', () => {
      paymentModalBackdrop.classList.remove('active');
    });
  }

  // Submit Payment Confirmation
  if (payConfirmSubmitBtn) {
    payConfirmSubmitBtn.addEventListener('click', async () => {
      payConfirmSubmitBtn.disabled = true;
      payConfirmSubmitBtn.innerHTML = `<span>⏳ Processing SSL Settlement...</span>`;

      try {
        await fetch('/api/payment/process', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            platform: state.platform,
            amount: payGrandTotal.textContent,
            promo: state.promoCode
          })
        });
      } catch (err) {}

      setTimeout(() => {
        payConfirmSubmitBtn.disabled = false;
        payConfirmSubmitBtn.innerHTML = `<span>🔒 Pay & Confirm Autonomous Booking</span>`;
        if (paymentModalBackdrop) paymentModalBackdrop.classList.remove('active');
        if (paymentHandoffBanner) paymentHandoffBanner.style.display = 'none';

        // Show Confirmed E-Ticket Modal
        showConfirmedTicketModal();
      }, 900);
    });
  }

  function showConfirmedTicketModal() {
    if (!ticketModalBackdrop) return;

    const pnr = `${state.platform.toUpperCase()}-${Math.floor(100000 + Math.random() * 900000)}`;
    if (ticketPnrDisplay) ticketPnrDisplay.textContent = `PNR: ${pnr}`;

    if (state.platform === 'redbus') {
      if (ticketPlatformBadge) ticketPlatformBadge.textContent = 'RedBus Official e-Ticket';
      if (ticketTitleDisplay) ticketTitleDisplay.textContent = `${rbFrom.value || 'Mumbai'} ➔ ${rbTo.value || 'Pune'}`;
      if (ticketDateDisplay) ticketDateDisplay.textContent = `${rbDate.value || 'Tomorrow'} • 06:30 AM (Zingbus)`;
      if (ticketSeatsDisplay) ticketSeatsDisplay.textContent = `Berths: ${state.selectedRedbusSeats.join(', ') || 'L1, L2'}`;
    } else if (state.platform === 'bms') {
      if (ticketPlatformBadge) ticketPlatformBadge.textContent = 'BookMyShow M-Ticket';
      if (ticketTitleDisplay) ticketTitleDisplay.textContent = bmsMovie.value || 'Heart of the Beast';
      if (ticketDateDisplay) ticketDateDisplay.textContent = `${bmsDate.value || 'Tomorrow'} • 05:30 PM (PVR ICON)`;
      if (ticketSeatsDisplay) ticketSeatsDisplay.textContent = `${state.bmsSeatsCount} Cinema Seats (Gold Tier)`;
    } else if (state.platform === 'irctc') {
      if (ticketPlatformBadge) ticketPlatformBadge.textContent = 'IRCTC Electronic Reservation Slip';
      if (ticketTitleDisplay) ticketTitleDisplay.textContent = `${irctcFrom.value || 'CSMT'} ➔ ${irctcTo.value || 'PUNE'}`;
      if (ticketDateDisplay) ticketDateDisplay.textContent = `${irctcDate.value || 'Tomorrow'} • 07:15 AM (Deccan Queen)`;
      if (ticketSeatsDisplay) ticketSeatsDisplay.textContent = `Coach B2, Berth 34 (${irctcClass ? irctcClass.value : '3A'})`;
    }

    if (ticketPaidDisplay && payGrandTotal) {
      ticketPaidDisplay.textContent = `${payGrandTotal.textContent} (PAID)`;
    }

    appendTerminalLog(`[SUCCESS] Booking confirmed! PNR issued: ${pnr}`, 'success');
    appendAgentChatMessage(`🎉 <strong>Booking Confirmed!</strong> Your official ticket has been staged and confirmed with PNR <code>${pnr}</code>.`);
    ticketModalBackdrop.classList.add('active');
  }

  // Done / Book Another Button
  if (doneTicketBtn && ticketModalBackdrop) {
    doneTicketBtn.addEventListener('click', () => {
      ticketModalBackdrop.classList.remove('active');
      setPipelineStep(1);
      setViewportStatus('Agent Engine Idle', 'idle');
    });
  }

  if (printPassBtn) {
    printPassBtn.addEventListener('click', () => {
      window.print();
    });
  }

  // Initial CLI preview update
  updateCliPreviews();
  console.log('[Antigravity Agent] Split-Screen Frontend Initialized Successfully.');
})();
