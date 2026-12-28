export const SITE_URL = (
  process.env.SITE_URL || 'https://eventstagingguide.com'
).replace(/\/+$/, '');

export const WEB3FORMS_ACCESS_KEY = (
  process.env.WEB3FORMS_ACCESS_KEY || 'c999ff61-c227-4ede-8291-3f17a33f7f8c'
).trim();

export const CATEGORY_SLOTS = [
  {
    key: 'tents',
    slug: 'tent-and-canopy-rentals',
    label: 'Clearspan & Frame Tents',
  },
  {
    key: 'staging',
    slug: 'stage-and-dance-floor-rentals',
    label: 'Modular Staging & Decks',
  },
  {
    key: 'lighting-av',
    slug: 'corporate-event-lighting-and-av-rentals',
    label: 'Rigging, Truss, Lighting & AV',
  },
  {
    key: 'props-scenic',
    slug: 'event-prop-and-scenic-warehouses',
    label: 'Flooring, Props & Scenic',
  },
];

export const ADVERTISING_CONFIG = {
  tiers: {
    hero: {
      id: 'metro-hero',
      name: 'Exclusive Metro Hero Partner',
      monthlyPrice: 199,
      annualPrice: 1990,
      annualSavings: 398,
      stripeMonthlyUrl: (
        process.env.STRIPE_HERO_MONTHLY ||
        'https://buy.stripe.com/dRm7sNgjhckjbZf2iWbEA08'
      ).trim(),
      stripeAnnualUrl: (
        process.env.STRIPE_HERO_ANNUAL ||
        'https://buy.stripe.com/3cIcN7eb90BBfbraPsbEA0k'
      ).trim(),
    },
    category: {
      id: 'category-featured',
      name: 'Category Featured Partner',
      monthlyPrice: 149,
      annualPrice: 1490,
      annualSavings: 298,
      stripeMonthlyUrl: (
        process.env.STRIPE_CAT_MONTHLY ||
        'https://buy.stripe.com/dRm8wRgjhbgf4wNe1EbEA0a'
      ).trim(),
      stripeAnnualUrl: (
        process.env.STRIPE_CAT_ANNUAL ||
        'https://buy.stripe.com/14A3cx8QP5VV2oF8HkbEA0b'
      ).trim(),
    },
  },
  fallbackFormAnchor: '#reserve',
  welcomePath: '/advertise/welcome/',
};

export const SITE_CONFIG = {
  siteName: 'Event Staging Guide',
  siteUrl: SITE_URL,
  // Back-compat alias (reads STRIPE_HERO_MONTHLY when set):
  STRIPE_FEATURED_CHECKOUT_URL: ADVERTISING_CONFIG.tiers.hero.stripeMonthlyUrl,
  WEB3FORMS_ACCESS_KEY,
  // Client-side Web3Forms endpoint when public key is set; falls back to Cloudflare Pages Function:
  RFQ_FORM_ENDPOINT: WEB3FORMS_ACCESS_KEY
    ? 'https://api.web3forms.com/submit'
    : '/api/rfq',
  featuredMonthlyPrice: ADVERTISING_CONFIG.tiers.hero.monthlyPrice,
  featuredSlotsPerMarket: 1,
  categories: {
    tents: 'Clearspan & Frame Tents',
    staging: 'Modular Staging & Decks',
    'lighting-av': 'Rigging, Truss, Lighting & AV',
    'power-climate': 'Power & Climate Control',
    'props-scenic': 'Flooring, Props & Scenic',
  },
  partnerPhotography: {
    text: 'Need corporate event or brand-activation photography in LA?',
    name: 'Kyle Espeleta Photography',
    url: 'https://kyleespeletaphotography.com',
  },
};
