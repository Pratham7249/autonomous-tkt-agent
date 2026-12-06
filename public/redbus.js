/**
 * RedBus Clone – Pune → Nagpur
 * Full booking flow: search → seat select → contact/passenger → insurance → confirm
 */
(function () {
  'use strict';

  // ═══════════════════════════════════════════════
  // STATE
  // ═══════════════════════════════════════════════
  const state = {
    buses: [],
    filteredBuses: [],
    activeBus: null,
    selectedSeats: [],       // array of seat ids
    boardingPointId: '',
    droppingPointId: '',
    contact: { countryCode: '+91', phone: '', email: '', state: '' },
    passengers: [],          // { id, name, age, gender, seat, deck, collapsed }
    tripGuarantee: false,
    travelInsurance: false,
    sort: 'departure',
    filterOperators: new Set(),
    filterMaxPrice: 2000,
    filterTimeSlot: 'all',
    filterAmenities: new Set(),
    errors: {}
  };

  // ═══════════════════════════════════════════════
  // DOM REFS
  // ═══════════════════════════════════════════════
  const searchFrom      = document.getElementById('searchFrom');
  const searchTo        = document.getElementById('searchTo');
  const searchDate      = document.getElementById('searchDate');
  const searchBtn       = document.getElementById('searchBtn');
  const swapBtn         = document.getElementById('swapBtn');
  const rbBusList       = document.getElementById('rbBusList');
  const rbResultsHeader = document.getElementById('rbResultsHeader');
  const operatorFilters = document.getElementById('operatorFilters');
  const clearFiltersBtn = document.getElementById('clearFiltersBtn');
  const priceRangeSlider = document.getElementById('priceRangeSlider');
  const priceMaxLabel   = document.getElementById('priceMaxLabel');
  const priceActiveLabel = document.getElementById('priceActiveLabel');

  // Booking panel
  const rbBookingOverlay  = document.getElementById('rbBookingOverlay');
  const bookingCloseBtn   = document.getElementById('bookingCloseBtn');
  const bkOperator        = document.getElementById('bkOperator');
  const bkRoute           = document.getElementById('bkRoute');
  const bkTime            = document.getElementById('bkTime');
  const bkBoardingPoint   = document.getElementById('bkBoardingPoint');
  const bkDroppingPoint   = document.getElementById('bkDroppingPoint');
  const bkBoardingHint    = document.getElementById('bkBoardingHint');
  const bkDroppingHint    = document.getElementById('bkDroppingHint');
  const rbSeatLayout      = document.getElementById('rbSeatLayout');
  const bkSeatsSelectedBadge = document.getElementById('bkSeatsSelectedBadge');
  const bkPhone           = document.getElementById('bkPhone');
  const bkEmail           = document.getElementById('bkEmail');
  const bkCountryCode     = document.getElementById('bkCountryCode');
  const bkState           = document.getElementById('bkState');
  const bkPhoneError      = document.getElementById('bkPhoneError');
  const bkEmailError      = document.getElementById('bkEmailError');
  const bkStateError      = document.getElementById('bkStateError');
  const bkPassengerError  = document.getElementById('bkPassengerError');
  const rbPassengerList   = document.getElementById('rbPassengerList');
  const addPassengerBtn   = document.getElementById('addPassengerBtn');
  const tgPrice           = document.getElementById('tgPrice');
  const tiPrice           = document.getElementById('tiPrice');
  const proceedBtn        = document.getElementById('proceedBtn');
  const proceedBtnTotal   = document.getElementById('proceedBtnTotal');
  const summaryBusInfo    = document.getElementById('summaryBusInfo');
  const summaryLineItems  = document.getElementById('summaryLineItems');
  const summaryGrandTotal = document.getElementById('summaryGrandTotal');
  const tripGuaranteeCard    = document.getElementById('tripGuaranteeCard');
  const travelInsuranceCard  = document.getElementById('travelInsuranceCard');
  const rbConfirmModal    = document.getElementById('rbConfirmModal');
  const confirmBookingId  = document.getElementById('confirmBookingId');
  const confirmDetails    = document.getElementById('confirmDetails');
  const confirmDoneBtn    = document.getElementById('confirmDoneBtn');

  // ═══════════════════════════════════════════════
  // HELPERS
  // ═══════════════════════════════════════════════
  function esc(str) {
    const d = document.createElement('div');
    d.textContent = String(str);
    return d.innerHTML;
  }

  // Convert HH:MM (24h) → "12:30 PM" display
  function fmt24to12(t24) {
    if (!t24) return t24 || '';
    const clean = String(t24).split(',')[0].trim();
    // Already 12-hour format (legacy data has "06:30 AM")
    if (/AM|PM/i.test(clean)) return clean;
    if (!clean.includes(':')) return clean;
    const [h, m] = clean.split(':').map(Number);
    const ampm = h >= 12 ? 'PM' : 'AM';
    const h12  = h % 12 || 12;
    return `${h12}:${String(m).padStart(2,'0')} ${ampm}`;
  }

  // For overnight journeys: if arrival HH:MM < departure HH:MM, arrival is next day
  function arrivalLabel(dep, arr) {
    if (!dep || !arr) return fmt24to12(arr);
    const depH = parseInt(String(dep).split(':')[0], 10);
    const arrH = parseInt(String(arr).split(':')[0], 10);
    const isNextDay = arrH < depH && depH >= 18; // overnight heuristic
    return fmt24to12(arr) + (isNextDay ? ' <span class="rb-next-day">+1</span>' : '');
  }

  function timeToMin(t24) {
    if (!t24) return 0;
    const clean = String(t24).split(',')[0].trim().replace(/(AM|PM)/i,'').trim();
    if (!clean.includes(':')) return 0;
    let [h, m] = clean.split(':').map(Number);
    // If original had AM/PM indicator in raw value, re-convert
    if (/AM/i.test(t24) && h === 12) h = 0;
    if (/PM/i.test(t24) && h !== 12) h += 12;
    return h * 60 + m;
  }

  // Short city label for display
  function cityShort(full) {
    if (!full) return '';
    if (full.toLowerCase().includes('aurangabad') || full.toLowerCase().includes('sambhajinagar')) return 'Aurangabad';
    return full;
  }

  // ═══════════════════════════════════════════════
  // SEARCH & FETCH
  // ═══════════════════════════════════════════════
  async function fetchBuses(from, to, date, sort) {
    rbBusList.innerHTML = `<div class="rb-loading-state"><div class="rb-loading-spinner"></div><p>Searching buses…</p></div>`;
    try {
      const r = await fetch(`/api/redbus/buses?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}&date=${encodeURIComponent(date)}&sort=${sort}`);
      const data = await r.json();
      state.buses = data.buses || [];
      buildOperatorFilter();
      applyFilters();
      renderResults(from, to, data.totalBuses);
    } catch (e) {
      rbBusList.innerHTML = `<div class="rb-loading-state" style="color:#f87171">Failed to load buses. Check server.</div>`;
    }
  }

  function buildOperatorFilter() {
    const operators = [...new Set(state.buses.map(b => b.operator))];
    operatorFilters.innerHTML = operators.map(op => `
      <label class="rb-check-label">
        <input type="checkbox" data-operator="${esc(op)}" checked> ${esc(op)}
      </label>`).join('');
    operatorFilters.querySelectorAll('input[type="checkbox"]').forEach(cb => {
      cb.addEventListener('change', () => {
        if (cb.checked) state.filterOperators.delete(cb.dataset.operator);
        else state.filterOperators.add(cb.dataset.operator);
        applyFilters();
      });
    });
  }

  function applyFilters() {
    state.filteredBuses = state.buses.filter(b => {
      if (state.filterOperators.has(b.operator)) return false;
      if (b.baseFare > state.filterMaxPrice) return false;
      // Time filter
      const depMin = timeToMin(b.departureTime);
      if (state.filterTimeSlot === 'before18'  && depMin >= 18*60) return false;
      if (state.filterTimeSlot === '18to21'   && (depMin < 18*60 || depMin > 21*60)) return false;
      if (state.filterTimeSlot === 'after21'  && depMin <= 21*60) return false;
      // Amenities filter
      if (state.filterAmenities.size > 0) {
        const busAm = (b.amenities || []).join(' ');
        for (const am of state.filterAmenities) {
          if (!busAm.includes(am)) return false;
        }
      }
      return true;
    });
    renderBusList();
  }

  function renderResults(from, to, total) {
    rbResultsHeader.innerHTML = `
      <span class="rb-results-route">${esc(cityShort(from))} → ${esc(cityShort(to))}</span>
      <span class="rb-results-count">${total} bus${total !== 1 ? 'es' : ''} found</span>`;
  }

  function renderBusList() {
    if (!state.filteredBuses.length) {
      rbBusList.innerHTML = `<div class="rb-loading-state" style="color:#64748b">No buses match your filters.</div>`;
      return;
    }
    rbBusList.innerHTML = state.filteredBuses.map(b => busCardHTML(b)).join('');
    rbBusList.querySelectorAll('.rb-view-seats-btn').forEach(btn => {
      btn.addEventListener('click', () => openBookingPanel(btn.dataset.busId));
    });
  }

  function busCardHTML(b) {
    const avail   = b.availableSeats ? b.availableSeats.length : '—';
    const amentTags = (b.amenities || []).slice(0, 5).map(a =>
      `<span class="rb-amenity-tag">${esc(a)}</span>`).join('');
    const dep12 = fmt24to12(b.departureTime);
    const arr12 = arrivalLabel(b.departureTime, b.arrivalTime);
    const fromCity = cityShort(b._fromCity ? b._fromCity.charAt(0).toUpperCase() + b._fromCity.slice(1) : (searchFrom ? searchFrom.value : 'Pune'));
    const toCity   = cityShort(b._toCity   ? b._toCity.charAt(0).toUpperCase()   + b._toCity.slice(1)   : (searchTo   ? searchTo.value   : 'Nagpur'));
    return `
      <div class="rb-bus-card">
        ${b.demoDataDisclaimer ? `<div class="rb-demo-notice">⚠️ DEMO DATA — Not a real bookable service</div>` : ''}
        <div class="rb-bus-card-top">
          <div class="rb-bus-operator-col">
            <div class="rb-bus-operator-name">
              <span class="rb-operator-logo">${esc(b.operatorLogo || '🚌')}</span>
              ${esc(b.operator)}
            </div>
            <div class="rb-bus-type">${esc(b.busType)}</div>
          </div>
          <span class="rb-bus-rating">⭐ ${b.rating} (${b.totalRatings?.toLocaleString()})</span>
        </div>
        <div class="rb-bus-journey">
          <div class="rb-journey-time">
            <div class="rb-time-big">${esc(dep12)}</div>
            <div class="rb-time-city">${esc(fromCity)}</div>
          </div>
          <div class="rb-journey-line">
            <div class="rb-journey-line-bar"></div>
            <div class="rb-journey-duration">${esc(b.duration)}</div>
          </div>
          <div class="rb-journey-time">
            <div class="rb-time-big">${arr12}</div>
            <div class="rb-time-city">${esc(toCity)}</div>
          </div>
        </div>
        <div class="rb-bus-card-bottom">
          <div class="rb-amenities-list">${amentTags}</div>
          <div class="rb-bus-price-action">
            <div class="rb-price-block">
              <div class="rb-price-label">Starting from</div>
              <div class="rb-price-amount">₹${b.baseFare}</div>
              <div class="rb-price-seats">${avail} seats available</div>
            </div>
            <button class="rb-view-seats-btn" data-bus-id="${esc(b.id)}">View Seats →</button>
          </div>
        </div>
      </div>`;
  }

  // ═══════════════════════════════════════════════
  // BOOKING PANEL
  // ═══════════════════════════════════════════════
  async function openBookingPanel(busId) {
    // Reset booking state
    state.selectedSeats = [];
    state.boardingPointId = '';
    state.droppingPointId = '';
    state.passengers = [];
    state.tripGuarantee = false;
    state.travelInsurance = false;
    state.errors = {};
    // Reset insurance radios
    document.getElementById('tgNo').checked  = true;
    document.getElementById('tiNo').checked  = true;
    tripGuaranteeCard.classList.remove('selected');
    travelInsuranceCard.classList.remove('selected');

    // Fetch full bus details
    try {
      const r = await fetch(`/api/redbus/bus/${encodeURIComponent(busId)}`);
      state.activeBus = await r.json();
    } catch (e) {
      state.activeBus = state.buses.find(b => b.id === busId);
    }
    if (!state.activeBus) return;

    const bus = state.activeBus;

    bkOperator.textContent = bus.operator;
    const fromLabel = cityShort(bus._fromCity ? bus._fromCity.charAt(0).toUpperCase() + bus._fromCity.slice(1) : (searchFrom ? searchFrom.value : 'Pune'));
    const toLabel   = cityShort(bus._toCity   ? bus._toCity.charAt(0).toUpperCase()   + bus._toCity.slice(1)   : (searchTo   ? searchTo.value   : 'Nagpur'));
    bkRoute.textContent    = `${fromLabel} → ${toLabel}`;
    bkTime.innerHTML       = `${fmt24to12(bus.departureTime)} – ${arrivalLabel(bus.departureTime, bus.arrivalTime)} (${bus.duration})`;

    // Boarding points
    bkBoardingPoint.innerHTML = '<option value="">Select boarding point</option>';
    (bus.boardingPoints || []).forEach(p => {
      const opt = document.createElement('option');
      opt.value = p.id;
      opt.textContent = `${p.name} (${fmt24to12(p.time)}) — ${p.area}`;
      bkBoardingPoint.appendChild(opt);
    });

    // Dropping points
    bkDroppingPoint.innerHTML = '<option value="">Select dropping point</option>';
    (bus.droppingPoints || []).forEach(p => {
      const opt = document.createElement('option');
      opt.value = p.id;
      opt.textContent = `${p.name} (${fmt24to12(p.time)}) — ${p.area}`;
      bkDroppingPoint.appendChild(opt);
    });

    renderSeatLayout(bus);
    renderPassengerList();
    renderSummary();

    rbBookingOverlay.style.display = 'flex';
    document.body.style.overflow = 'hidden';
  }

  function closeBookingPanel() {
    rbBookingOverlay.style.display = 'none';
    document.body.style.overflow = '';
  }

  // ── SEAT LAYOUT ──────────────────────────────────
  function renderSeatLayout(bus) {
    if (!bus.seatLayout) { rbSeatLayout.innerHTML = '<p style="color:#64748b;font-size:12px">Seat layout unavailable.</p>'; return; }

    const booked = new Set(bus.bookedSeats || []);
    const lowerSeats = bus.seatLayout.lower || [];
    const upperSeats = bus.seatLayout.upper || [];

    function deckHTML(seats, deckName) {
      // 3 columns: single window (odd rows) | aisle gap | double pair
      // Layout: seats in rows of 3: [single] [aisle] [double-aisle] [double-window]
      let rows = '';
      for (let i = 0; i < seats.length; i += 3) {
        const chunk = seats.slice(i, i + 3);
        rows += `<div class="rb-seat-row">`;
        chunk.forEach((sid, j) => {
          if (j === 1) rows += `<div class="rb-seat-aisle"></div>`;
          const isBooked   = booked.has(sid);
          const isSelected = state.selectedSeats.includes(sid);
          rows += `<button
            type="button"
            class="rb-seat-btn${isBooked ? ' booked-btn' : ''}${isSelected ? ' selected' : ''}"
            data-seat="${esc(sid)}"
            data-deck="${esc(deckName)}"
            ${isBooked ? 'disabled' : ''}
            title="${sid} – ${deckName} Deck"
          >${esc(sid)}</button>`;
        });
        rows += `</div>`;
      }
      return `
        <div class="rb-deck-block">
          <div class="rb-deck-label">${esc(deckName)} Deck</div>
          ${rows}
        </div>`;
    }

    rbSeatLayout.innerHTML = deckHTML(lowerSeats, 'Lower') + deckHTML(upperSeats, 'Upper');

    rbSeatLayout.querySelectorAll('.rb-seat-btn:not([disabled])').forEach(btn => {
      btn.addEventListener('click', () => toggleSeat(btn));
    });

    updateSeatBadge();
  }

  function toggleSeat(btn) {
    const sid   = btn.dataset.seat;
    const deck  = btn.dataset.deck;
    const idx   = state.selectedSeats.indexOf(sid);
    if (idx >= 0) {
      // Deselect — also remove associated passenger
      state.selectedSeats.splice(idx, 1);
      state.passengers = state.passengers.filter(p => p.seat !== sid);
      btn.classList.remove('selected');
    } else {
      state.selectedSeats.push(sid);
      btn.classList.add('selected');
      // Auto-create passenger if slots < seats
      if (state.passengers.length < state.selectedSeats.length) {
        addPassenger(sid, deck);
      }
    }
    updateSeatBadge();
    syncPassengersToSeats();
    updateAddPassengerBtn();
    renderPassengerList();
    renderSummary();
  }

  function updateSeatBadge() {
    bkSeatsSelectedBadge.textContent = `${state.selectedSeats.length} selected`;
    bkSeatsSelectedBadge.style.color = state.selectedSeats.length ? 'var(--rb-green)' : '#64748b';
  }

  // ── PASSENGERS ───────────────────────────────────
  let paxIdCounter = 0;

  function addPassenger(seat, deck) {
    paxIdCounter++;
    state.passengers.push({
      id:        paxIdCounter,
      seat:      seat || '',
      deck:      deck || '',
      name:      '',
      age:       '',
      gender:    '',
      collapsed: false
    });
  }

  function syncPassengersToSeats() {
    // Keep existing passengers for still-selected seats; unassign orphaned ones
    state.passengers = state.passengers.filter(p => !p.seat || state.selectedSeats.includes(p.seat));
    // Ensure unassigned seats get passengers
    state.selectedSeats.forEach((sid, i) => {
      if (!state.passengers.find(p => p.seat === sid)) {
        const btn  = rbSeatLayout.querySelector(`[data-seat="${sid}"]`);
        const deck = btn ? btn.dataset.deck : '';
        addPassenger(sid, deck);
      }
    });
  }

  function updateAddPassengerBtn() {
    addPassengerBtn.style.display =
      state.selectedSeats.length > 0 && state.passengers.length < state.selectedSeats.length
        ? 'block' : 'none';
  }

  function renderPassengerList() {
    if (!state.selectedSeats.length) {
      rbPassengerList.innerHTML = `<p style="font-size:12px;color:#64748b">Select seats above to add passengers.</p>`;
      addPassengerBtn.style.display = 'none';
      return;
    }

    rbPassengerList.innerHTML = state.passengers.map((p, idx) => `
      <div class="rb-passenger-card" data-pax-id="${p.id}">
        <div class="rb-passenger-card-header" data-pax-toggle="${p.id}">
          <div class="rb-passenger-card-title">
            Passenger ${idx + 1}
            <span class="rb-passenger-seat-tag">Seat ${esc(p.seat || '—')} · ${esc(p.deck || '—')} Deck</span>
          </div>
          <div class="rb-passenger-card-actions">
            <button class="rb-passenger-remove-btn" data-pax-remove="${p.id}">Remove</button>
            <span class="rb-passenger-chevron${p.collapsed ? '' : ' open'}" data-pax-id="${p.id}">▼</span>
          </div>
        </div>
        <div class="rb-passenger-card-body${p.collapsed ? ' collapsed' : ''}">
          <div class="rb-form-group">
            <label class="rb-label">Name <span class="rb-required">*</span></label>
            <input class="rb-input pax-name" data-pax-id="${p.id}" type="text"
              value="${esc(p.name)}" placeholder="Full name">
            <div class="rb-error-msg pax-name-error" data-pax-id="${p.id}"></div>
          </div>
          <div class="rb-form-group">
            <label class="rb-label">Age <span class="rb-required">*</span></label>
            <input class="rb-input pax-age" data-pax-id="${p.id}" type="number"
              value="${esc(p.age)}" placeholder="Age" min="1" max="110">
            <div class="rb-error-msg pax-age-error" data-pax-id="${p.id}"></div>
          </div>
          <div class="rb-gender-row">
            <label class="rb-gender-option${p.gender === 'Male' ? ' selected' : ''}">
              <input type="radio" name="pax-gender-${p.id}" value="Male" ${p.gender === 'Male' ? 'checked' : ''}> Male
            </label>
            <label class="rb-gender-option${p.gender === 'Female' ? ' selected' : ''}">
              <input type="radio" name="pax-gender-${p.id}" value="Female" ${p.gender === 'Female' ? 'checked' : ''}> Female
            </label>
            <div class="rb-error-msg pax-gender-error" data-pax-id="${p.id}"></div>
          </div>
        </div>
      </div>`).join('');

    // Wire events
    rbPassengerList.querySelectorAll('[data-pax-toggle]').forEach(el => {
      el.addEventListener('click', e => {
        if (e.target.closest('[data-pax-remove]')) return;
        const id = parseInt(el.dataset.paxToggle);
        const pax = state.passengers.find(p => p.id === id);
        if (pax) { pax.collapsed = !pax.collapsed; renderPassengerList(); }
      });
    });
    rbPassengerList.querySelectorAll('[data-pax-remove]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = parseInt(btn.dataset.paxRemove);
        const pax = state.passengers.find(p => p.id === id);
        if (pax) {
          // Deselect the seat in layout
          state.selectedSeats = state.selectedSeats.filter(s => s !== pax.seat);
          state.passengers = state.passengers.filter(p => p.id !== id);
          // Update seat button visually
          const seatBtn = rbSeatLayout.querySelector(`[data-seat="${pax.seat}"]`);
          if (seatBtn) seatBtn.classList.remove('selected');
          updateSeatBadge();
          updateAddPassengerBtn();
          renderPassengerList();
          renderSummary();
        }
      });
    });
    rbPassengerList.querySelectorAll('.pax-name').forEach(inp => {
      inp.addEventListener('input', () => {
        const id  = parseInt(inp.dataset.paxId);
        const pax = state.passengers.find(p => p.id === id);
        if (pax) { pax.name = inp.value; renderSummary(); }
      });
    });
    rbPassengerList.querySelectorAll('.pax-age').forEach(inp => {
      inp.addEventListener('input', () => {
        const id  = parseInt(inp.dataset.paxId);
        const pax = state.passengers.find(p => p.id === id);
        if (pax) { pax.age = inp.value; renderSummary(); }
      });
    });
    rbPassengerList.querySelectorAll('input[type="radio"][name^="pax-gender"]').forEach(radio => {
      radio.addEventListener('change', () => {
        const id  = parseInt(radio.name.replace('pax-gender-', ''));
        const pax = state.passengers.find(p => p.id === id);
        if (pax) {
          pax.gender = radio.value;
          // Update selected class on gender labels
          const card = rbPassengerList.querySelector(`[data-pax-id="${id}"].rb-passenger-card`);
          if (card) card.querySelectorAll('.rb-gender-option').forEach(lbl => {
            lbl.classList.toggle('selected', lbl.querySelector('input').value === radio.value);
          });
          renderSummary();
        }
      });
    });

    // Update insurance prices
    const paxCount = state.passengers.length || 1;
    if (tgPrice) tgPrice.textContent = `₹${26 * paxCount} total (₹26 × ${paxCount})`;
    if (tiPrice) tiPrice.textContent = `₹${15 * paxCount} total (₹15 × ${paxCount})`;

    updateAddPassengerBtn();
  }

  if (addPassengerBtn) {
    addPassengerBtn.addEventListener('click', () => {
      // Find unassigned seat
      const unassigned = state.selectedSeats.find(s => !state.passengers.find(p => p.seat === s));
      const btn = unassigned ? rbSeatLayout.querySelector(`[data-seat="${unassigned}"]`) : null;
      addPassenger(unassigned || '', btn ? btn.dataset.deck : '');
      updateAddPassengerBtn();
      renderPassengerList();
      renderSummary();
    });
  }

  // ── SUMMARY ──────────────────────────────────────
  function calcFare() {
    if (!state.activeBus) return { baseFare: 0, convenience: 0, gst: 0, tgAmt: 0, tiAmt: 0, total: 0 };
    const seats    = state.selectedSeats.length;
    const paxCount = state.passengers.length || seats;
    const baseFare    = state.activeBus.baseFare * seats;
    const convenience = Math.round(baseFare * 0.03);
    const gst         = Math.round((baseFare + convenience) * 0.05);
    const tgAmt       = state.tripGuarantee   ? 26 * paxCount : 0;
    const tiAmt       = state.travelInsurance ? 15 * paxCount : 0;
    const total       = baseFare + convenience + gst + tgAmt + tiAmt;
    return { baseFare, convenience, gst, tgAmt, tiAmt, total, seats, paxCount };
  }

  function renderSummary() {
    if (!state.activeBus) return;
    const bus = state.activeBus;
    const f   = calcFare();

    if (summaryBusInfo) {
      const bp = bus.boardingPoints?.find(p => p.id === state.boardingPointId);
      const dp = bus.droppingPoints?.find(p => p.id === state.droppingPointId);
      summaryBusInfo.innerHTML = `
        <strong>${esc(bus.operator)}</strong><br>
        ${esc(bus.busType)}<br>
        ${fmt24to12(bus.departureTime)} → ${fmt24to12(bus.arrivalTime)}<br>
        ${bp ? `📍 <strong>Boarding:</strong> ${esc(bp.name)}` : '📍 Boarding: —'}<br>
        ${dp ? `🏁 <strong>Dropping:</strong> ${esc(dp.name)}` : '🏁 Dropping: —'}`;
    }

    if (summaryLineItems) {
      const paxNames = state.passengers.map(p => p.name || `Passenger ${state.passengers.indexOf(p)+1}`).join(', ');
      const seatList = state.selectedSeats.join(', ') || '—';
      summaryLineItems.innerHTML = `
        <div class="rb-summary-line">
          <span>Seats (${f.seats})</span><strong>${esc(seatList)}</strong>
        </div>
        ${state.passengers.length ? `<div class="rb-summary-line indent"><span>Passengers</span><strong>${esc(paxNames)}</strong></div>` : ''}
        <div class="rb-summary-line">
          <span>Ticket fare (${f.seats} × ₹${bus.baseFare})</span>
          <strong>₹${f.baseFare}</strong>
        </div>
        <div class="rb-summary-line">
          <span>Convenience fee</span><strong>₹${f.convenience}</strong>
        </div>
        <div class="rb-summary-line">
          <span>GST</span><strong>₹${f.gst}</strong>
        </div>
        ${f.tgAmt ? `<div class="rb-summary-line green-line"><span>Trip Guarantee</span><strong>₹${f.tgAmt}</strong></div>` : ''}
        ${f.tiAmt ? `<div class="rb-summary-line green-line"><span>Travel Insurance</span><strong>₹${f.tiAmt}</strong></div>` : ''}`;
    }
    if (summaryGrandTotal) summaryGrandTotal.textContent = `₹${f.total}`;
    if (proceedBtnTotal)   proceedBtnTotal.textContent   = `₹${f.total}`;
  }

  // ═══════════════════════════════════════════════
  // BOARDING / DROPPING EVENT WIRES
  // ═══════════════════════════════════════════════
  if (bkBoardingPoint) {
    bkBoardingPoint.addEventListener('change', () => {
      state.boardingPointId = bkBoardingPoint.value;
      const p = state.activeBus?.boardingPoints?.find(x => x.id === bkBoardingPoint.value);
      if (bkBoardingHint) bkBoardingHint.textContent = p ? `Departs ${fmt24to12(p.time)} from ${p.area}` : '';
      renderSummary();
    });
  }
  if (bkDroppingPoint) {
    bkDroppingPoint.addEventListener('change', () => {
      state.droppingPointId = bkDroppingPoint.value;
      const p = state.activeBus?.droppingPoints?.find(x => x.id === bkDroppingPoint.value);
      if (bkDroppingHint) bkDroppingHint.textContent = p ? `Arrives ~${fmt24to12(p.time)} at ${p.area}` : '';
      renderSummary();
    });
  }

  // Contact fields
  if (bkPhone) bkPhone.addEventListener('input', () => { state.contact.phone = bkPhone.value; });
  if (bkEmail) bkEmail.addEventListener('input', () => { state.contact.email = bkEmail.value; });
  if (bkCountryCode) bkCountryCode.addEventListener('change', () => { state.contact.countryCode = bkCountryCode.value; });
  if (bkState) bkState.addEventListener('change', () => { state.contact.state = bkState.value; renderSummary(); });

  // Insurance wires
  document.querySelectorAll('input[name="tripGuarantee"]').forEach(r => {
    r.addEventListener('change', () => {
      state.tripGuarantee = r.value === 'yes';
      tripGuaranteeCard.classList.toggle('selected', state.tripGuarantee);
      renderSummary();
    });
  });
  document.querySelectorAll('input[name="travelInsurance"]').forEach(r => {
    r.addEventListener('change', () => {
      state.travelInsurance = r.value === 'yes';
      travelInsuranceCard.classList.toggle('selected', state.travelInsurance);
      renderSummary();
    });
  });

  // ═══════════════════════════════════════════════
  // VALIDATION & SUBMIT
  // ═══════════════════════════════════════════════
  function validate() {
    let ok = true;

    // Clear previous errors
    [bkPhoneError, bkEmailError, bkStateError, bkPassengerError].forEach(el => { if (el) el.textContent = ''; });
    rbPassengerList.querySelectorAll('.rb-error-msg').forEach(el => el.textContent = '');
    [bkPhone, bkEmail].forEach(el => { if (el) el.classList.remove('error'); });

    // Seats
    if (!state.selectedSeats.length) {
      if (bkPassengerError) bkPassengerError.textContent = 'Please select at least one seat.';
      ok = false;
    }

    // Phone
    const phone = (bkPhone?.value || '').trim();
    if (!/^[6-9]\d{9}$/.test(phone)) {
      if (bkPhoneError) bkPhoneError.textContent = 'Enter a valid 10-digit Indian mobile number.';
      if (bkPhone) bkPhone.classList.add('error');
      ok = false;
    }

    // Email (optional but validate format if entered)
    const email = (bkEmail?.value || '').trim();
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      if (bkEmailError) bkEmailError.textContent = 'Enter a valid email address.';
      if (bkEmail) bkEmail.classList.add('error');
      ok = false;
    }

    // State
    if (!bkState?.value) {
      if (bkStateError) bkStateError.textContent = 'Please select your state of residence.';
      ok = false;
    }

    // Passengers
    if (state.passengers.length !== state.selectedSeats.length) {
      if (bkPassengerError) bkPassengerError.textContent = 'Each selected seat must have a passenger.';
      ok = false;
    }
    state.passengers.forEach((p, idx) => {
      const paxIdStr = String(p.id);
      const nameErr  = rbPassengerList.querySelector(`.pax-name-error[data-pax-id="${paxIdStr}"]`);
      const ageErr   = rbPassengerList.querySelector(`.pax-age-error[data-pax-id="${paxIdStr}"]`);
      const genErr   = rbPassengerList.querySelector(`.pax-gender-error[data-pax-id="${paxIdStr}"]`);

      if (!p.name.trim()) {
        if (nameErr) nameErr.textContent = 'Name is required.';
        // Expand card
        p.collapsed = false;
        ok = false;
      }
      if (!p.age || isNaN(p.age) || p.age < 1 || p.age > 110) {
        if (ageErr) ageErr.textContent = 'Enter a valid age (1–110).';
        p.collapsed = false;
        ok = false;
      }
      if (!p.gender) {
        if (genErr) genErr.textContent = 'Select gender.';
        p.collapsed = false;
        ok = false;
      }
    });
    if (!ok) renderPassengerList(); // re-render to show inline errors
    return ok;
  }

  if (proceedBtn) {
    proceedBtn.addEventListener('click', async () => {
      if (!validate()) return;

      proceedBtn.disabled = true;
      proceedBtn.innerHTML = `<span>⏳ Processing…</span><span>—</span>`;

      try {
        const payload = {
          busId:            state.activeBus.id,
          boardingPointId:  state.boardingPointId,
          droppingPointId:  state.droppingPointId,
          seats:            state.selectedSeats,
          passengers:       state.passengers.map(p => ({ name: p.name, age: p.age, gender: p.gender, seat: p.seat, deck: p.deck })),
          contact:          { ...state.contact, phone: bkPhone?.value?.trim() || '', email: bkEmail?.value?.trim() || '', state: bkState?.value || '' },
          tripGuarantee:    state.tripGuarantee,
          travelInsurance:  state.travelInsurance,
          travelDate:       searchDate?.value || 'Tomorrow'
        };

        const r    = await fetch('/api/redbus/bookings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await r.json();

        if (!r.ok) throw new Error(data.error || 'Booking failed');

        showConfirmation(data.booking);
        closeBookingPanel();
      } catch (err) {
        if (bkPassengerError) bkPassengerError.textContent = `Error: ${err.message}`;
      } finally {
        proceedBtn.disabled = false;
        proceedBtn.innerHTML = `<span>Proceed to Payment</span><span class="rb-proceed-total" id="proceedBtnTotal">₹${calcFare().total}</span>`;
      }
    });
  }

  // ═══════════════════════════════════════════════
  // CONFIRMATION MODAL
  // ═══════════════════════════════════════════════
  function showConfirmation(booking) {
    if (!rbConfirmModal) return;
    if (confirmBookingId) confirmBookingId.textContent = booking.bookingId;
    if (confirmDetails) {
      const fare = booking.fare;
      const paxRows = booking.passengers.map(p =>
        `${p.name} (${p.age}y, ${p.gender}) — Seat ${p.seat} ${p.deck} Deck`).join('<br>');
      confirmDetails.innerHTML = `
        <strong>Operator:</strong> ${esc(booking.bus?.operator || '—')}<br>
        <strong>Route:</strong> ${esc(booking.route?.from || 'Pune')} → ${esc(booking.route?.to || 'Nagpur')}<br>
        <strong>Date:</strong> ${esc(booking.travelDate)}<br>
        <strong>Departure:</strong> ${fmt24to12(booking.bus?.departureTime)} → ${fmt24to12(booking.bus?.arrivalTime)}<br>
        <strong>Boarding:</strong> ${esc(booking.boardingPoint?.name || '—')}<br>
        <strong>Dropping:</strong> ${esc(booking.droppingPoint?.name || '—')}<br>
        <strong>Seats:</strong> ${esc(booking.seats?.join(', ') || '—')}<br>
        <strong>Passengers:</strong><br>${paxRows}<br>
        <strong>Contact:</strong> ${esc(booking.contact?.countryCode || '+91')} ${esc(booking.contact?.phone || '—')}<br>
        <strong>Total Paid:</strong> ₹${fare?.totalPayable || 0}`;
    }
    rbConfirmModal.style.display = 'flex';
  }

  if (confirmDoneBtn) {
    confirmDoneBtn.addEventListener('click', () => {
      rbConfirmModal.style.display = 'none';
      // Scroll back to top
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // ═══════════════════════════════════════════════
  // FILTER WIRES
  // ═══════════════════════════════════════════════
  if (priceRangeSlider) {
    priceRangeSlider.addEventListener('input', () => {
      state.filterMaxPrice = parseInt(priceRangeSlider.value);
      priceMaxLabel.textContent  = `₹${state.filterMaxPrice}`;
      priceActiveLabel.textContent = `Up to ₹${state.filterMaxPrice}`;
      applyFilters();
    });
  }

  document.querySelectorAll('.rb-sort-pill').forEach(pill => {
    pill.addEventListener('click', () => {
      state.sort = pill.dataset.sort;
      document.querySelectorAll('.rb-sort-pill').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      fetchBuses(searchFrom.value.trim(), searchTo.value.trim(), searchDate.value, state.sort);
    });
  });

  document.querySelectorAll('.rb-time-pill').forEach(pill => {
    pill.addEventListener('click', () => {
      state.filterTimeSlot = pill.dataset.time;
      document.querySelectorAll('.rb-time-pill').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      applyFilters();
    });
  });

  document.querySelectorAll('[data-amenity]').forEach(cb => {
    cb.addEventListener('change', () => {
      if (cb.checked) state.filterAmenities.add(cb.dataset.amenity);
      else state.filterAmenities.delete(cb.dataset.amenity);
      applyFilters();
    });
  });

  if (clearFiltersBtn) {
    clearFiltersBtn.addEventListener('click', () => {
      state.filterOperators.clear();
      state.filterMaxPrice  = 2000;
      state.filterTimeSlot  = 'all';
      state.filterAmenities.clear();
      priceRangeSlider.value = 2000;
      priceMaxLabel.textContent    = '₹2000';
      priceActiveLabel.textContent = 'Up to ₹2000';
      document.querySelectorAll('.rb-sort-pill').forEach(p => p.classList.remove('active'));
      document.querySelector('.rb-sort-pill[data-sort="departure"]').classList.add('active');
      document.querySelectorAll('.rb-time-pill').forEach(p => p.classList.remove('active'));
      document.querySelector('.rb-time-pill[data-time="all"]').classList.add('active');
      document.querySelectorAll('[data-amenity]').forEach(cb => cb.checked = false);
      document.querySelectorAll('#operatorFilters input[type="checkbox"]').forEach(cb => {
        cb.checked = true;
        state.filterOperators.delete(cb.dataset.operator);
      });
      applyFilters();
    });
  }

  // ── SEARCH BUTTON ───────────────────────────────
  if (searchBtn) {
    searchBtn.addEventListener('click', () => {
      const from = searchFrom.value.trim();
      const to   = searchTo.value.trim();
      if (from === to) {
        rbBusList.innerHTML = `<div class="rb-loading-state" style="color:#f87171">Origin and destination cannot be the same city.</div>`;
        return;
      }
      fetchBuses(from, to, searchDate.value, state.sort);
    });
  }
  if (swapBtn) {
    swapBtn.addEventListener('click', () => {
      const fromVal = searchFrom.value;
      const toVal   = searchTo.value;
      // Prevent same-city swap
      if (fromVal === toVal) return;
      searchFrom.value = toVal;
      searchTo.value   = fromVal;
    });
  }

  if (bookingCloseBtn) bookingCloseBtn.addEventListener('click', closeBookingPanel);

  // Close overlay if clicking outside panel
  if (rbBookingOverlay) {
    rbBookingOverlay.addEventListener('click', e => {
      if (e.target === rbBookingOverlay) closeBookingPanel();
    });
  }

  // ═══════════════════════════════════════════════
  // INITIAL LOAD — read from dropdown selects (or URL params)
  // ═══════════════════════════════════════════════
  (function initFromURL() {
    const params = new URLSearchParams(window.location.search);
    const fromParam = params.get('from');
    const toParam   = params.get('to');
    if (fromParam && searchFrom) {
      // Set matching option, or default
      const opt = [...searchFrom.options].find(o => o.value.toLowerCase() === fromParam.toLowerCase());
      if (opt) searchFrom.value = opt.value;
    }
    if (toParam && searchTo) {
      const opt = [...searchTo.options].find(o => o.value.toLowerCase() === toParam.toLowerCase());
      if (opt) searchTo.value = opt.value;
    }
  })();

  fetchBuses(
    searchFrom ? searchFrom.value : 'Pune',
    searchTo   ? searchTo.value   : 'Nagpur',
    searchDate ? searchDate.value : 'Tomorrow',
    'departure'
  );

  console.log('[RedBus Agent] Pune → Nagpur booking flow initialized.');
})();
