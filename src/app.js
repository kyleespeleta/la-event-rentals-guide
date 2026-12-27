(function () {
  'use strict';

  const STANDARD_TENTS = [
    { w: 10, l: 20 },
    { w: 20, l: 20 },
    { w: 20, l: 30 },
    { w: 20, l: 40 },
    { w: 30, l: 40 },
    { w: 30, l: 50 },
    { w: 30, l: 60 },
    { w: 40, l: 40 },
    { w: 40, l: 60 },
    { w: 40, l: 80 },
    { w: 40, l: 100 },
    { w: 50, l: 80 },
    { w: 50, l: 100 },
    { w: 60, l: 100 },
    { w: 60, l: 120 },
    { w: 60, l: 140 },
    { w: 80, l: 120 },
    { w: 80, l: 150 },
    { w: 80, l: 180 },
    { w: 100, l: 160 },
    { w: 100, l: 200 },
    { w: 100, l: 240 },
    { w: 100, l: 280 },
  ];

  const LAYOUT_SQFT = {
    'seated-rounds': { label: 'Seated Rounds (60" tables)', perGuest: 13.5 },
    theater: { label: 'Theater / Keynote Rows', perGuest: 8 },
    cocktail: { label: 'Standing Cocktail / Brand Activation', perGuest: 7 },
    'gala-stage-dance': { label: 'Seated Gala + Stage + Dance Floor', perGuest: 14 },
  };

  const SURFACE_INFO = {
    asphalt: {
      label: 'Asphalt / Lot (concrete or water ballast)',
      ballastMultiplier: 1.18,
      advisory:
        'Asphalt / Concrete Lot: No staking allowed. Requires 400 lb water barrels or 500–2,000 lb concrete ballast blocks per tent leg, increasing truck weight, liftgate/forklift handling, and install labor.',
      isWarning: true,
    },
    grass: {
      label: 'Grass / Park (staked)',
      ballastMultiplier: 1.0,
      advisory:
        'Grass / Park: Standard staking is permitted. Schedule Underground Service Alert (DigAlert 811) and mark irrigation lines at least 72 hours prior to install.',
      isWarning: false,
    },
    rooftop: {
      label: 'Rooftop / Venue Courtyard (load & elevator check)',
      ballastMultiplier: 1.24,
      advisory:
        'Rooftop / Courtyard: Confirm structural live-load PSF rating, freight elevator dimensions (10ft+ truss/tent poles), wind exposure, and building COI requirements before reserving ballast or decking.',
      isWarning: true,
    },
  };

  function pickTent(minSqft) {
    for (const t of STANDARD_TENTS) {
      if (t.w * t.l >= minSqft) {
        return { w: t.w, l: t.l, area: t.w * t.l };
      }
    }
    const w = 100;
    const l = Math.ceil(minSqft / w / 20) * 20;
    return { w, l, area: w * l };
  }

  function pickStage(guests) {
    if (guests <= 120) {
      return { w: 8, l: 16, h: '16"', area: 128, note: '1 stair set + black skirting' };
    }
    if (guests <= 300) {
      return { w: 12, l: 20, h: '24"', area: 240, note: '2 stair sets + black skirting' };
    }
    if (guests <= 600) {
      return { w: 12, l: 24, h: '24"', area: 288, note: '2 stair sets, black skirting + ADA ramp option' };
    }
    if (guests <= 1000) {
      return { w: 16, l: 32, h: '36"', area: 512, note: 'dual stairs, rear guardrail + black skirting' };
    }
    return { w: 20, l: 40, h: '36"', area: 800, note: 'dual stairs, ADA ramp, rear guardrail + skirting' };
  }

  function pickDanceFloor(guests) {
    const activeDancers = Math.ceil(guests * 0.4);
    const minArea = Math.ceil(activeDancers * 4.5);
    const side = Math.max(12, Math.ceil(Math.sqrt(minArea) / 4) * 4);
    return { side, area: side * side, activeDancers };
  }

  function fmtNum(n) {
    return n.toLocaleString('en-US');
  }

  function fmtMoney(n) {
    const rounded = Math.round(n / 50) * 50;
    return '$' + rounded.toLocaleString('en-US');
  }

  function initCalculator() {
    const guestsRange = document.getElementById('calc-guests-range');
    const guestsInput = document.getElementById('calc-guests-input');
    const layoutSelect = document.getElementById('calc-layout');
    const surfaceSelect = document.getElementById('calc-surface');
    const stageCheck = document.getElementById('calc-stage');
    const danceCheck = document.getElementById('calc-dance');
    const lightingCheck = document.getElementById('calc-lighting');
    const generatorCheck = document.getElementById('calc-generator');

    if (!guestsRange || !guestsInput || !layoutSelect || !surfaceSelect) return;

    const outSqft = document.getElementById('calc-sqft');
    const outTent = document.getElementById('calc-tent-size');
    const outStage = document.getElementById('calc-stage-rec');
    const outDance = document.getElementById('calc-dance-rec');
    const outPower = document.getElementById('calc-power-rec');
    const outCost = document.getElementById('calc-cost');
    const outBallast = document.getElementById('calc-ballast');
    const outPermit = document.getElementById('calc-permit');
    const rfqSpec = document.getElementById('rfq-spec');
    const copyBtn = document.getElementById('copy-spec-btn');
    const copyStatus = document.getElementById('copy-spec-status');
    const rfqToggle = document.getElementById('rfq-toggle-btn');
    const rfqPanel = document.getElementById('rfq-drawer');

    function update() {
      let guests = parseInt(guestsInput.value, 10);
      if (Number.isNaN(guests) || guests < 25) guests = 25;
      if (guests > 1500) guests = 1500;
      guestsRange.value = String(guests);

      const layoutKey = layoutSelect.value;
      const layout = LAYOUT_SQFT[layoutKey] || LAYOUT_SQFT['seated-rounds'];
      const surfaceKey = surfaceSelect.value;
      const surface = SURFACE_INFO[surfaceKey] || SURFACE_INFO.asphalt;

      const includeStage = stageCheck.checked || layoutKey === 'gala-stage-dance';
      const includeDance = danceCheck.checked || layoutKey === 'gala-stage-dance';
      const includeLighting = lightingCheck.checked;
      const includeGenerator = generatorCheck.checked;

      const baseArea = Math.ceil(guests * layout.perGuest);
      const stage = includeStage ? pickStage(guests) : null;
      const dance = includeDance ? pickDanceFloor(guests) : null;

      const subtotalArea = baseArea + (stage ? stage.area : 0) + (dance ? dance.area : 0);
      const minSqft = Math.ceil(subtotalArea * 1.1);
      const tent = pickTent(minSqft);

      // Power & lighting sizing
      const perimeterFt = 2 * (tent.w + tent.l);
      let powerSummary = 'Venue house circuits (15A/20A standard)';
      let genSizeKw = 0;
      if (includeGenerator) {
        if (guests <= 150 && !includeStage) {
          genSizeKw = 20;
          powerSummary = '20–25 kW whisper generator + spider box distro';
        } else if (guests <= 450) {
          genSizeKw = 35;
          powerSummary = '35 kW sound-attenuated towable generator + cam-lock distro & cable ramps';
        } else {
          genSizeKw = 65;
          powerSummary = '60–70 kW whisper diesel generator + 3-phase cam-lock distro & Fire Marshal fencing';
        }
      }
      const lightingSummary = includeLighting
        ? `${fmtNum(perimeterFt)} linear ft bistro/perimeter lighting + 12–24 wireless LED uplights`
        : 'None selected';

      // Independent LA County ballpark equipment + delivery/install cost range
      const tentRateLow = tent.area >= 3200 ? 1.45 : 1.25;
      const tentRateHigh = tent.area >= 3200 ? 2.45 : 2.05;
      let low = tent.area * tentRateLow * surface.ballastMultiplier;
      let high = tent.area * tentRateHigh * surface.ballastMultiplier;

      if (stage) {
        low += stage.area * 3.0 + 350;
        high += stage.area * 5.2 + 650;
      }
      if (dance) {
        low += dance.area * 2.8;
        high += dance.area * 4.8;
      }
      if (includeLighting) {
        low += 650 + perimeterFt * 2.5;
        high += 1400 + perimeterFt * 5.0;
      }
      if (includeGenerator) {
        const genLow = genSizeKw >= 60 ? 1150 : genSizeKw >= 35 ? 850 : 650;
        const genHigh = genSizeKw >= 60 ? 2400 : genSizeKw >= 35 ? 1650 : 1250;
        low += genLow;
        high += genHigh;
      }
      // Delivery / install / strike floor for LA County trucks
      low += 450;
      high += 950;

      // Render outputs
      outSqft.textContent = `${fmtNum(minSqft)} sq ft min`;
      outTent.textContent = `${tent.w}' × ${tent.l}' (${fmtNum(tent.area)} sq ft)`;
      outStage.textContent = stage
        ? `${stage.w}' × ${stage.l}' at ${stage.h} height (${stage.note})`
        : 'No stage selected';
      outDance.textContent = dance
        ? `${dance.side}' × ${dance.side}' (${fmtNum(dance.area)} sq ft for ~${dance.activeDancers} active dancers)`
        : 'No dance floor selected';
      outPower.textContent = includeLighting
        ? `${powerSummary} | Lighting: ${lightingSummary}`
        : powerSummary;
      outCost.textContent = `${fmtMoney(low)} – ${fmtMoney(high)}`;

      outBallast.textContent = surface.advisory;
      outBallast.className = surface.isWarning ? 'notice-box' : 'notice-box neutral';

      if (tent.area > 400) {
        outPermit.textContent =
          `LA Fire Permit Flag (${fmtNum(tent.area)} sq ft): Enclosed tents over 400 sq ft and open-sided canopies over 700 sq ft require LAFD / LA County Fire temporary membrane-structure permits, CSFM flame-retardancy certificates, exit signs, and fire extinguishers. File site plans 14–30 days ahead.`;
        outPermit.className = 'notice-box';
      } else {
        outPermit.textContent =
          `Below 400 sq ft membrane permit threshold (${fmtNum(tent.area)} sq ft): Standard CSFM flame-cert paperwork still recommended for commercial venues and studio lots.`;
        outPermit.className = 'notice-box neutral';
      }

      const specLines = [
        `Guests: ${guests} (${layout.label})`,
        `Tent / Canopy: ${tent.w}' x ${tent.l}' (${fmtNum(tent.area)} sq ft commercial structure; ${fmtNum(minSqft)} sq ft min required)`,
        `Surface: ${surface.label}`,
        `Stage / Riser: ${stage ? `${stage.w}' x ${stage.l}' at ${stage.h} (${stage.note})` : 'None'}`,
        `Dance Floor: ${dance ? `${dance.side}' x ${dance.side}' (${fmtNum(dance.area)} sq ft)` : 'None'}`,
        `Lighting: ${lightingSummary}`,
        `Power / Generator: ${powerSummary}`,
        `LA Fire Permit Note: ${tent.area > 400 ? 'Over 400 sq ft — LAFD/LA County Fire permit & CSFM flame certs required' : 'Under 400 sq ft threshold'}`,
        `Independent Planning Estimate: ${fmtMoney(low)} – ${fmtMoney(high)}`,
      ];
      if (rfqSpec) {
        rfqSpec.value = specLines.join('\n');
      }
    }

    guestsRange.addEventListener('input', () => {
      guestsInput.value = guestsRange.value;
      update();
    });

    guestsInput.addEventListener('input', update);
    layoutSelect.addEventListener('change', () => {
      if (layoutSelect.value === 'gala-stage-dance') {
        stageCheck.checked = true;
        danceCheck.checked = true;
      }
      update();
    });
    surfaceSelect.addEventListener('change', update);
    stageCheck.addEventListener('change', update);
    danceCheck.addEventListener('change', update);
    lightingCheck.addEventListener('change', update);
    generatorCheck.addEventListener('change', update);

    if (copyBtn && rfqSpec) {
      copyBtn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(rfqSpec.value);
          if (copyStatus) copyStatus.textContent = 'Spec copied to clipboard.';
        } catch {
          rfqSpec.select();
          document.execCommand('copy');
          if (copyStatus) copyStatus.textContent = 'Spec selected and copied.';
        }
        setTimeout(() => {
          if (copyStatus) copyStatus.textContent = '';
        }, 3500);
      });
    }

    if (rfqToggle && rfqPanel) {
      rfqToggle.addEventListener('click', () => {
        const isHidden = rfqPanel.hasAttribute('hidden');
        if (isHidden) {
          rfqPanel.removeAttribute('hidden');
          rfqToggle.setAttribute('aria-expanded', 'true');
          rfqPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        } else {
          rfqPanel.setAttribute('hidden', '');
          rfqToggle.setAttribute('aria-expanded', 'false');
        }
      });
    }

    update();
  }

  function initDirectoryFilters() {
    const grid = document.getElementById('vendor-grid');
    if (!grid) return;

    const categoryButtons = Array.from(document.querySelectorAll('[data-filter-category]'));
    const regionSelect = document.getElementById('filter-region');
    const searchInput = document.getElementById('filter-search');
    const countEl = document.getElementById('vendor-visible-count');
    const emptyEl = document.getElementById('vendor-empty-state');
    const cards = Array.from(grid.querySelectorAll('.vendor-card:not(.featured-slot-card)'));

    let activeCategory = 'all';

    function applyFilters() {
      const region = regionSelect ? regionSelect.value : 'all';
      const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
      let visible = 0;

      for (const card of cards) {
        const cats = (card.getAttribute('data-categories') || '').split(',');
        const cardRegion = card.getAttribute('data-region') || '';
        const text = (card.getAttribute('data-search') || '').toLowerCase();

        const matchCat = activeCategory === 'all' || cats.includes(activeCategory);
        const matchReg = region === 'all' || cardRegion === region;
        const matchQuery = !query || text.includes(query);

        if (matchCat && matchReg && matchQuery) {
          card.removeAttribute('hidden');
          visible += 1;
        } else {
          card.setAttribute('hidden', '');
        }
      }

      if (countEl) {
        countEl.textContent = `${visible} of ${cards.length} verified LA warehouses`;
      }
      if (emptyEl) {
        if (visible === 0) emptyEl.removeAttribute('hidden');
        else emptyEl.setAttribute('hidden', '');
      }
    }

    categoryButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCategory = btn.getAttribute('data-filter-category') || 'all';
        categoryButtons.forEach((b) => {
          b.classList.toggle('active', b === btn);
          b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
        });
        applyFilters();
      });
    });

    if (regionSelect) regionSelect.addEventListener('change', applyFilters);
    if (searchInput) searchInput.addEventListener('input', applyFilters);

    applyFilters();
  }

  document.addEventListener('DOMContentLoaded', () => {
    initCalculator();
    initDirectoryFilters();
  });
})();
