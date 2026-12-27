export const SITE_CONFIG = {
  siteName: 'LA Event Staging & Tent Guide',
  siteUrl: 'https://laeventstaging.com',
  // Optional: paste your live Stripe Payment Link for the $199/mo Featured Warehouse plan here.
  // When empty, /get-featured/ routes inquiries straight to /api/rfq with inquiryType="featured_slot_199".
  STRIPE_FEATURED_CHECKOUT_URL: '',
  // Native zero-cost Cloudflare Pages Function (functions/api/rfq.js):
  RFQ_FORM_ENDPOINT: '/api/rfq',
  featuredMonthlyPrice: 199,
  featuredSlotsPerCategory: 3,
  partnerPhotography: {
    text: 'Need corporate event or brand-activation photography in LA?',
    name: 'Kyle Espeleta Photography',
    url: 'https://kyleespeletaphotography.com',
  },
};
