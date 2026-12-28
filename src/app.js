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
        'Grass / Park: Standard staking is permitted where soil and venue rules allow. Schedule 811 underground utility locates and mark irrigation lines at least 72 hours prior to install.',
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

  function readJsonScript(id, fallback) {
    const el = document.getElementById(id);
    if (!el) return fallback;
    try {
      return JSON.parse(el.textContent || '');
    } catch {
      return fallback;
    }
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

    const marketSelect = document.getElementById('calc-market');
    const marketLink = document.getElementById('calc-market-link');
    const marketAdvLink = document.getElementById('calc-market-advertise');
    const partnerBox = document.getElementById('calc-partner-box');
    const rfqMarket = document.getElementById('rfq-market');
    const markets = readJsonScript('markets-data', []);
    const marketsMap = new Map(markets.map((m) => [m.slug, m]));

    if (marketSelect) {
      const params = new URLSearchParams(window.location.search);
      const qMarket = params.get('market');
      if (qMarket && marketsMap.has(qMarket)) {
        marketSelect.value = qMarket;
      }
    }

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

    function updatePartnerBox(activeMarket) {
      if (!partnerBox) return;
      partnerBox.textContent = '';
      if (activeMarket && activeMarket.metroHero && !activeMarket.metroHero.available && activeMarket.metroHero.partner) {
        const p = activeMarket.metroHero.partner;
        const label = document.createElement('strong');
        label.textContent = `Featured ${activeMarket.shortName} Metro Partner: `;
        const link = document.createElement('a');
        link.href = p.website;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = p.name;
        partnerBox.appendChild(label);
        partnerBox.appendChild(link);
        if (p.phone) {
          partnerBox.appendChild(document.createTextNode(' • '));
          const tel = document.createElement('a');
          tel.href = `tel:${p.phone.replace(/[^0-9+]/g, '')}`;
          tel.className = 'mono';
          tel.textContent = p.phone;
          partnerBox.appendChild(tel);
        }
        partnerBox.removeAttribute('hidden');
      } else {
        partnerBox.setAttribute('hidden', '');
      }
    }

    function update() {
      let guests = parseInt(guestsInput.value, 10);
      if (Number.isNaN(guests) || guests < 25) guests = 25;
      if (guests > 1500) guests = 1500;
      guestsRange.value = String(guests);

      const activeMarket =
        marketSelect && marketsMap.has(marketSelect.value)
          ? marketsMap.get(marketSelect.value)
          : markets[0] || null;

      if (activeMarket) {
        if (marketLink) {
          marketLink.setAttribute('href', `/${activeMarket.slug}/`);
          marketLink.textContent = `Browse ${activeMarket.vendorCount} Link-Checked ${activeMarket.shortName} Warehouses →`;
        }
        if (marketAdvLink) {
          const heroOpen = !activeMarket.metroHero || activeMarket.metroHero.available;
          marketAdvLink.setAttribute('href', `/advertise/?market=${activeMarket.slug}`);
          marketAdvLink.textContent = heroOpen
            ? `${activeMarket.shortName} Featured Slot ($199/mo)`
            : `${activeMarket.shortName} Category Slots ($149/mo)`;
        }
        if (rfqMarket) {
          rfqMarket.value = activeMarket.slug;
        }
        updatePartnerBox(activeMarket);
      }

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
      low += 450;
      high += 950;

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
        const localNote = activeMarket
          ? activeMarket.permitShortFlag
          : 'Enclosed tents over 400 sq ft and open-sided canopies over 700 sq ft typically require fire-marshal temporary membrane-structure permits and NFPA 701 flame certificates.';
        outPermit.textContent = `Fire Permit Flag (${fmtNum(tent.area)} sq ft): ${localNote}`;
        outPermit.className = 'notice-box';
      } else {
        outPermit.textContent = `Below 400 sq ft membrane permit threshold (${fmtNum(tent.area)} sq ft): Standard flame-cert paperwork is still recommended for commercial venues. Confirm with your local AHJ.`;
        outPermit.className = 'notice-box neutral';
      }

      const specLines = [
        activeMarket ? `Metro Market: ${activeMarket.name}` : null,
        `Guests: ${guests} (${layout.label})`,
        `Tent / Canopy: ${tent.w}' x ${tent.l}' (${fmtNum(tent.area)} sq ft commercial structure; ${fmtNum(minSqft)} sq ft min required)`,
        `Surface: ${surface.label}`,
        `Stage / Riser: ${stage ? `${stage.w}' x ${stage.l}' at ${stage.h} (${stage.note})` : 'None'}`,
        `Dance Floor: ${dance ? `${dance.side}' x ${dance.side}' (${fmtNum(dance.area)} sq ft)` : 'None'}`,
        `Lighting: ${lightingSummary}`,
        `Power / Generator: ${powerSummary}`,
        `Permit Note: ${tent.area > 400 ? `Over 400 sq ft — confirm local AHJ permit & flame certs${activeMarket ? ` (${activeMarket.shortName})` : ''}` : 'Under 400 sq ft threshold'}`,
        `Independent Planning Estimate: ${fmtMoney(low)} – ${fmtMoney(high)}`,
      ].filter(Boolean);

      if (rfqSpec) {
        rfqSpec.value = specLines.join('\n');
      }
    }

    if (marketSelect) marketSelect.addEventListener('change', update);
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
    const marketLabel = (countEl && countEl.getAttribute('data-market-label')) || 'local';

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
        countEl.textContent = `${visible} of ${cards.length} link-checked ${marketLabel} warehouses`;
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

  function initMarketGridFilters() {
    const grid = document.getElementById('market-grid');
    if (!grid) return;

    const buttons = Array.from(document.querySelectorAll('[data-market-region]'));
    const searchInput = document.getElementById('market-search');
    const countEl = document.getElementById('market-visible-count');
    const emptyEl = document.getElementById('market-empty-state');
    const cards = Array.from(grid.querySelectorAll('.market-card'));

    let activeRegion = 'all';

    function apply() {
      const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
      let visible = 0;

      for (const card of cards) {
        const rg = card.getAttribute('data-region-group') || '';
        const text = (card.getAttribute('data-search') || '').toLowerCase();
        const matchReg = activeRegion === 'all' || rg === activeRegion;
        const matchQuery = !query || text.includes(query);

        if (matchReg && matchQuery) {
          card.removeAttribute('hidden');
          visible += 1;
        } else {
          card.setAttribute('hidden', '');
        }
      }

      if (countEl) {
        countEl.textContent = `${visible} of ${cards.length} markets`;
      }
      if (emptyEl) {
        if (visible === 0) emptyEl.removeAttribute('hidden');
        else emptyEl.setAttribute('hidden', '');
      }
    }

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeRegion = btn.getAttribute('data-market-region') || 'all';
        buttons.forEach((b) => {
          b.classList.toggle('active', b === btn);
          b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
        });
        apply();
      });
    });

    if (searchInput) searchInput.addEventListener('input', apply);
  }

  function initAdvertisePage() {
    const data = readJsonScript('advertise-data', null);
    const advMarket = document.getElementById('adv-market');
    const advCategory = document.getElementById('adv-category');
    const billingBtns = Array.from(document.querySelectorAll('[data-billing]'));
    const availMatrix = document.getElementById('adv-availability');

    const heroPrice = document.getElementById('hero-price');
    const heroPeriod = document.getElementById('hero-period');
    const heroSavings = document.getElementById('hero-savings');
    const heroStatus = document.getElementById('hero-status');
    const heroCta = document.getElementById('hero-cta');

    const catPrice = document.getElementById('cat-price');
    const catPeriod = document.getElementById('cat-period');
    const catSavings = document.getElementById('cat-savings');
    const catStatus = document.getElementById('cat-status');
    const catCta = document.getElementById('cat-cta');

    const featMarket = document.getElementById('feat-market');
    const featTier = document.getElementById('feat-tier');
    const featBilling = document.getElementById('feat-billing');
    const featCategory = document.getElementById('feat-category');
    const reserveEl = document.getElementById('reserve');

    if (!data || !advMarket) return;

    const marketsMap = new Map((data.markets || []).map((m) => [m.slug, m]));
    const catSlots = data.categorySlots || [];
    const heroTier = data.advertising.tiers.hero;
    const catTier = data.advertising.tiers.category;

    let billing = 'monthly';

    const params = new URLSearchParams(window.location.search);
    const qMarket = params.get('market');
    const qCategory = params.get('category');

    if (qMarket && marketsMap.has(qMarket)) {
      advMarket.value = qMarket;
    }
    if (qCategory && advCategory && catSlots.some((c) => c.slug === qCategory)) {
      advCategory.value = qCategory;
    }

    function buildStripeUrl(baseUrl, refId) {
      if (!baseUrl) return '';
      const sep = baseUrl.includes('?') ? '&' : '?';
      return `${baseUrl}${sep}client_reference_id=${encodeURIComponent(refId)}`;
    }

    function renderAvailability(market) {
      if (!availMatrix) return;
      availMatrix.textContent = '';

      const heroOpen = Boolean(market.inventory?.metroHero?.available);
      const items = [
        { label: `${market.shortName} Metro Hero ($199/mo)`, open: heroOpen },
        ...catSlots.map((c) => ({
          label: c.label,
          open: Boolean(market.inventory?.categories?.[c.slug]?.available),
        })),
      ];

      for (const item of items) {
        const pill = document.createElement('div');
        pill.className = 'avail-pill';
        const lbl = document.createElement('div');
        lbl.className = 'avail-pill-label';
        lbl.textContent = item.label;
        const st = document.createElement('div');
        st.className = `avail-pill-status ${item.open ? 'open' : 'claimed'}`;
        st.textContent = item.open ? 'OPEN (1 of 1)' : 'CLAIMED';
        pill.appendChild(lbl);
        pill.appendChild(st);
        availMatrix.appendChild(pill);
      }
    }

    function updateUi() {
      const market = marketsMap.get(advMarket.value) || data.markets[0];
      const catSlug = advCategory ? advCategory.value : (catSlots[0]?.slug || 'tent-and-canopy-rentals');
      const isAnnual = billing === 'annual';

      if (featMarket) featMarket.value = market.slug;
      if (featCategory) featCategory.value = catSlug;
      if (featBilling) featBilling.value = billing;

      renderAvailability(market);

      const heroOpen = Boolean(market.inventory?.metroHero?.available);
      const catOpen = Boolean(market.inventory?.categories?.[catSlug]?.available);

      // Prices & savings
      if (heroPrice) heroPrice.textContent = isAnnual ? `$${heroTier.annualPrice.toLocaleString('en-US')}` : `$${heroTier.monthlyPrice}`;
      if (heroPeriod) heroPeriod.textContent = isAnnual ? ' / year (2 months free)' : ' / month flat';
      if (heroSavings) heroSavings.textContent = isAnnual ? `Annual rate: save $${heroTier.annualSavings}/yr vs. monthly` : `Or $${heroTier.annualPrice.toLocaleString('en-US')}/yr (save $${heroTier.annualSavings}/yr)`;

      if (catPrice) catPrice.textContent = isAnnual ? `$${catTier.annualPrice.toLocaleString('en-US')}` : `$${catTier.monthlyPrice}`;
      if (catPeriod) catPeriod.textContent = isAnnual ? ' / year (2 months free)' : ' / month flat';
      if (catSavings) catSavings.textContent = isAnnual ? `Annual rate: save $${catTier.annualSavings}/yr vs. monthly` : `Or $${catTier.annualPrice.toLocaleString('en-US')}/yr (save $${catTier.annualSavings}/yr)`;

      if (heroStatus) {
        heroStatus.textContent = heroOpen ? 'OPEN (1 of 1)' : 'CLAIMED';
        heroStatus.className = heroOpen ? 'badge verified' : 'badge';
      }
      if (catStatus) {
        catStatus.textContent = catOpen ? 'OPEN (1 of 1)' : 'CLAIMED';
        catStatus.className = catOpen ? 'badge verified' : 'badge';
      }

      // Hero CTA
      if (heroCta) {
        const stripeHero = isAnnual ? heroTier.stripeAnnualUrl : heroTier.stripeMonthlyUrl;
        if (!heroOpen) {
          heroCta.href = '#reserve';
          heroCta.removeAttribute('target');
          heroCta.removeAttribute('rel');
          heroCta.textContent = `Join Waitlist — ${market.shortName} Hero`;
        } else if (stripeHero) {
          heroCta.href = buildStripeUrl(stripeHero, `${market.slug}-metro-hero-${billing}`);
          heroCta.target = '_blank';
          heroCta.rel = 'noopener';
          heroCta.textContent = `Reserve ${market.shortName} Hero (${isAnnual ? `$${heroTier.annualPrice.toLocaleString('en-US')}/yr` : `$${heroTier.monthlyPrice}/mo`}) →`;
        } else {
          heroCta.href = '#reserve';
          heroCta.removeAttribute('target');
          heroCta.removeAttribute('rel');
          heroCta.textContent = `Reserve ${market.shortName} Hero (${isAnnual ? `$${heroTier.annualPrice.toLocaleString('en-US')}/yr` : `$${heroTier.monthlyPrice}/mo`}) →`;
        }
      }

      // Category CTA
      if (catCta) {
        const stripeCat = isAnnual ? catTier.stripeAnnualUrl : catTier.stripeMonthlyUrl;
        if (!catOpen) {
          catCta.href = '#reserve';
          catCta.removeAttribute('target');
          catCta.removeAttribute('rel');
          catCta.textContent = `Join Waitlist — ${market.shortName} Category`;
        } else if (stripeCat) {
          catCta.href = buildStripeUrl(stripeCat, `${market.slug}-${catSlug}-${billing}`);
          catCta.target = '_blank';
          catCta.rel = 'noopener';
          catCta.textContent = `Reserve Category Slot (${isAnnual ? `$${catTier.annualPrice.toLocaleString('en-US')}/yr` : `$${catTier.monthlyPrice}/mo`}) →`;
        } else {
          catCta.href = '#reserve';
          catCta.removeAttribute('target');
          catCta.removeAttribute('rel');
          catCta.textContent = `Reserve Category Slot (${isAnnual ? `$${catTier.annualPrice.toLocaleString('en-US')}/yr` : `$${catTier.monthlyPrice}/mo`}) →`;
        }
      }
    }

    function selectFallbackTier(tierId) {
      if (featMarket) featMarket.value = advMarket.value;
      if (featTier) featTier.value = tierId;
      if (featBilling) featBilling.value = billing;
      if (featCategory && advCategory) featCategory.value = advCategory.value;
      if (reserveEl) reserveEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    billingBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        billing = btn.getAttribute('data-billing') === 'annual' ? 'annual' : 'monthly';
        billingBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        updateUi();
      });
    });

    advMarket.addEventListener('change', updateUi);
    if (advCategory) advCategory.addEventListener('change', updateUi);

    if (featMarket) {
      featMarket.addEventListener('change', () => {
        if (marketsMap.has(featMarket.value)) {
          advMarket.value = featMarket.value;
          updateUi();
        }
      });
    }
    if (featCategory && advCategory) {
      featCategory.addEventListener('change', () => {
        advCategory.value = featCategory.value;
        updateUi();
      });
    }

    if (heroCta) {
      heroCta.addEventListener('click', (e) => {
        if (heroCta.getAttribute('href') === '#reserve') {
          e.preventDefault();
          selectFallbackTier('metro-hero');
        }
      });
    }
    if (catCta) {
      catCta.addEventListener('click', (e) => {
        if (catCta.getAttribute('href') === '#reserve') {
          e.preventDefault();
          selectFallbackTier('category-featured');
        }
      });
    }

    updateUi();
  }

  function initFormSubmissions() {
    const forms = Array.from(document.querySelectorAll('form[data-rfq-form]'));
    forms.forEach((form) => {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const submitBtn = form.querySelector('button[type="submit"]');
        const statusEl = form.querySelector('[data-form-status]');
        const origLabel = submitBtn ? submitBtn.textContent : '';

        const fd = new FormData(form);
        const payload = {};
        for (const [k, v] of fd.entries()) {
          payload[k] = typeof v === 'string' ? v.trim() : '';
        }

        const isFeatured = payload.inquiryType === 'featured-slot';

        // Honeypot check: silently accept bots without calling relay
        if (payload.website_url) {
          if (statusEl) {
            statusEl.style.color = 'var(--verified)';
            statusEl.textContent = isFeatured
              ? 'Reservation received. We verify physical warehouse eligibility within 1 business day and email your checkout link.'
              : 'Production spec received. Our desk will route it to matching local warehouses.';
          }
          return;
        }
        delete payload.website_url;

        if (isFeatured) {
          payload.subject = `[Featured Slot | ${payload.market || 'national'} | ${payload.tier || 'metro-hero'} (${payload.billing_cycle || 'monthly'})] ${payload.warehouse_name || 'Warehouse'}`;
          if (payload.contact_email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.contact_email)) {
            payload.replyto = payload.contact_email;
          }
        } else if (payload.inquiryType === 'contact') {
          payload.subject = `[Contact | Event Staging Guide] ${payload.name || 'Website Inquiry'}`;
          if (payload.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) {
            payload.replyto = payload.email;
          }
        } else {
          payload.subject = `[Event RFQ | ${payload.market || 'national'}] ${payload.company || payload.name || 'Production Inquiry'} — ${payload.event_date || 'Date TBD'}`;
          if (payload.contact && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.contact)) {
            payload.replyto = payload.contact;
          }
        }

        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = 'Sending...';
        }
        if (statusEl) {
          statusEl.textContent = '';
        }

        try {
          const res = await fetch(form.action, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Accept: 'application/json',
            },
            body: JSON.stringify(payload),
          });
          let result = {};
          try {
            result = await res.json();
          } catch {
            result = {};
          }
          if (res.ok && (result.success === true || result.ok === true)) {
            if (statusEl) {
              statusEl.style.color = 'var(--verified)';
              if (isFeatured) {
                statusEl.textContent = 'Reservation received. We verify physical warehouse eligibility within 1 business day and email your checkout link.';
              } else if (payload.inquiryType === 'contact') {
                statusEl.textContent = 'Message received. We will reply by email within 1 business day.';
              } else {
                statusEl.textContent = 'Spec received by our editorial desk. We review and forward inquiries manually within 1 business day—for immediate quotes, copy your spec and contact local yards directly.';
              }
            }
            const clearSelectors = isFeatured
              ? ['#feat-company', '#feat-url', '#feat-email']
              : payload.inquiryType === 'contact'
                ? ['#contact-name', '#contact-email', '#contact-message']
                : ['#rfq-name', '#rfq-company', '#rfq-date', '#rfq-neighborhood', '#rfq-contact'];
            clearSelectors.forEach((sel) => {
              const el = form.querySelector(sel);
              if (el) el.value = '';
            });
          } else {
            if (statusEl) {
              statusEl.style.color = 'var(--accent)';
              statusEl.textContent = 'Could not send right now. Please try again or copy your spec directly.';
            }
          }
        } catch {
          if (statusEl) {
            statusEl.style.color = 'var(--accent)';
            statusEl.textContent = 'Could not send right now. Please try again or copy your spec directly.';
          }
        } finally {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = origLabel;
          }
        }
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initCalculator();
    initDirectoryFilters();
    initMarketGridFilters();
    initAdvertisePage();
    initFormSubmissions();
  });
})();
