/**
 * Cloudflare Pages Function — POST /api/rfq
 * Zero-cost native RFQ and Featured Warehouse onboarding handler.
 *
 * Supported Cloudflare Pages Environment Variables:
 *   1. RESEND_API_KEY + NOTIFY_EMAIL (+ optional RESEND_FROM_EMAIL)
 *   2. Fallback: WEB3FORMS_ACCESS_KEY
 */

const MAX_BODY_BYTES = 16 * 1024;
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 6;
const ipHits = new Map();

function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function htmlResponse(title, message, status = 200, backUrl = '/') {
  const esc = (s) =>
    String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(title)} | Event Staging Guide</title>
  <link rel="stylesheet" href="/styles.css">
</head>
<body>
  <main class="section">
    <div class="container" style="max-width:640px;">
      <div class="panel">
        <p class="eyebrow">EVENT STAGING GUIDE</p>
        <h1 style="font-size:1.5rem;">${esc(title)}</h1>
        <p class="hero-sub" style="margin-bottom:18px;">${esc(message)}</p>
        <a class="btn btn-primary" href="${esc(backUrl)}">&larr; Return to Guide</a>
      </div>
    </div>
  </main>
</body>
</html>`;
  return new Response(html, {
    status,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function wantsJson(request) {
  const accept = request.headers.get('Accept') || '';
  const contentType = request.headers.get('Content-Type') || '';
  return accept.includes('application/json') || contentType.includes('application/json');
}

function checkRateLimit(ip) {
  const now = Date.now();
  const recent = (ipHits.get(ip) || []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (recent.length >= RATE_MAX_REQUESTS) {
    return false;
  }
  recent.push(now);
  ipHits.set(ip, recent);
  return true;
}

async function parsePayload(request) {
  const contentLength = Number(request.headers.get('Content-Length') || 0);
  if (contentLength > MAX_BODY_BYTES) {
    return { error: 'Payload exceeds maximum allowed size.' };
  }

  const contentType = (request.headers.get('Content-Type') || '').toLowerCase();
  const data = {};

  if (contentType.includes('application/json')) {
    const raw = await request.text();
    if (raw.length > MAX_BODY_BYTES) {
      return { error: 'Payload exceeds maximum allowed size.' };
    }
    const parsed = JSON.parse(raw || '{}');
    for (const [k, v] of Object.entries(parsed)) {
      data[k] = typeof v === 'string' ? v.trim() : String(v ?? '').trim();
    }
    return { data };
  }

  const formData = await request.formData();
  let totalChars = 0;
  for (const [k, v] of formData.entries()) {
    const str = typeof v === 'string' ? v.trim() : '';
    totalChars += str.length;
    if (totalChars > MAX_BODY_BYTES) {
      return { error: 'Payload exceeds maximum allowed size.' };
    }
    data[k] = str;
  }
  return { data };
}

function isFeaturedInquiry(data) {
  return (
    data.inquiryType === 'featured-slot' ||
    data.inquiryType === 'featured_slot_199' ||
    data.form_type === 'featured_warehouse_onboarding'
  );
}

function buildEmailText(data) {
  const isFeatured = isFeaturedInquiry(data);
  const marketLabel = data.market || 'national';

  if (isFeatured) {
    const tierLabel = data.tier || 'metro-hero';
    const billingLabel = data.billing_cycle || 'monthly';
    return {
      subject: `[Featured Slot | ${marketLabel} | ${tierLabel} (${billingLabel})] ${data.warehouse_name || 'Warehouse'}`,
      body: [
        'New Featured Warehouse Partner Slot Reservation',
        '-----------------------------------------------',
        `Inquiry Type: ${data.inquiryType || 'featured-slot'}`,
        `Target Metro Market: ${marketLabel}`,
        `Tier: ${tierLabel}`,
        `Billing Cycle: ${billingLabel}`,
        `Category Slot: ${data.primary_category || 'N/A'}`,
        `Warehouse / Company: ${data.warehouse_name || 'N/A'}`,
        `Warehouse Website URL: ${data.warehouse_url || 'N/A'}`,
        `Contact Email: ${data.contact_email || 'N/A'}`,
        `Submitted At (UTC): ${new Date().toISOString()}`,
      ].join('\n'),
      replyTo: data.contact_email || undefined,
      backUrl: '/advertise/',
    };
  }

  const replyTo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.contact || '')
    ? data.contact
    : undefined;

  return {
    subject: `[Event RFQ | ${marketLabel}] ${data.company || data.name || 'Production Inquiry'} — ${data.event_date || 'Date TBD'}`,
    body: [
      'New Event Staging Guide RFQ',
      '---------------------------',
      `Metro Market: ${marketLabel}`,
      `Name: ${data.name || 'N/A'}`,
      `Company / Agency: ${data.company || 'N/A'}`,
      `Event Date: ${data.event_date || 'N/A'}`,
      `Venue / Neighborhood: ${data.venue_location || 'N/A'}`,
      `Contact (Email/Phone): ${data.contact || 'N/A'}`,
      '',
      'Calculated Production Spec:',
      data.spec_summary || 'N/A',
      '',
      `Submitted At (UTC): ${new Date().toISOString()}`,
    ].join('\n'),
    replyTo,
    backUrl: '/calculator/',
  };
}

export async function onRequestPost(context) {
  const { request, env } = context;
  const asJson = wantsJson(request);
  const clientIp =
    request.headers.get('CF-Connecting-IP') ||
    request.headers.get('X-Forwarded-For') ||
    'unknown';

  if (!checkRateLimit(clientIp)) {
    const msg = 'Too many requests. Wait 60 seconds and try again.';
    return asJson
      ? jsonResponse({ ok: false, error: msg }, 429)
      : htmlResponse('Rate Limit Reached', msg, 429);
  }

  let parsed;
  try {
    parsed = await parsePayload(request);
  } catch {
    const msg = 'Invalid request payload.';
    return asJson
      ? jsonResponse({ ok: false, error: msg }, 400)
      : htmlResponse('Invalid Submission', msg, 400);
  }

  if (parsed.error) {
    return asJson
      ? jsonResponse({ ok: false, error: parsed.error }, 413)
      : htmlResponse('Submission Too Large', parsed.error, 413);
  }

  const data = parsed.data;

  // Honeypot check: silently accept bots without forwarding email
  if (data.website_url || data._gotcha) {
    const okMsg = 'Spec received.';
    return asJson
      ? jsonResponse({ ok: true, message: okMsg }, 200)
      : htmlResponse('Submission Received', okMsg, 200);
  }

  const isFeatured = isFeaturedInquiry(data);

  if (isFeatured) {
    if (!data.warehouse_name || !data.contact_email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.contact_email)) {
      const msg = 'Warehouse name and a valid contact email are required.';
      return asJson
        ? jsonResponse({ ok: false, error: msg }, 400)
        : htmlResponse('Missing Required Fields', msg, 400, '/advertise/');
    }
  } else {
    if (!data.name || !data.contact || !data.spec_summary) {
      const msg = 'Name, contact email or phone, and production spec summary are required.';
      return asJson
        ? jsonResponse({ ok: false, error: msg }, 400)
        : htmlResponse('Missing Required Fields', msg, 400, '/calculator/');
    }
  }

  const email = buildEmailText(data);

  // Primary provider: Resend API (free tier)
  if (env.RESEND_API_KEY && env.NOTIFY_EMAIL) {
    const fromAddr = env.RESEND_FROM_EMAIL || 'Event Staging Guide <onboarding@resend.dev>';
    const resendPayload = {
      from: fromAddr,
      to: [env.NOTIFY_EMAIL],
      subject: email.subject,
      text: email.body,
    };
    if (email.replyTo) resendPayload.reply_to = email.replyTo;

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(resendPayload),
    });

    if (!res.ok) {
      const msg = 'Email delivery failed. Please copy your spec and contact warehouses directly.';
      return asJson
        ? jsonResponse({ ok: false, error: msg }, 502)
        : htmlResponse('Delivery Error', msg, 502, email.backUrl);
    }

    const okMsg = isFeatured
      ? 'Featured warehouse slot reservation received. We verify physical warehouse eligibility within 1 business day and send your Stripe checkout link.'
      : 'Production spec received. Our dispatch desk will route it to matching local warehouses.';
    return asJson
      ? jsonResponse({ ok: true, message: okMsg }, 200)
      : htmlResponse('Reservation Received', okMsg, 200, email.backUrl);
  }

  // Fallback provider: Web3Forms (free tier)
  if (env.WEB3FORMS_ACCESS_KEY) {
    const res = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        access_key: env.WEB3FORMS_ACCESS_KEY,
        subject: email.subject,
        from_name: 'Event Staging Guide',
        message: email.body,
        ...(email.replyTo ? { replyto: email.replyTo } : {}),
      }),
    });

    if (!res.ok) {
      const msg = 'Email relay error. Please copy your spec and contact warehouses directly.';
      return asJson
        ? jsonResponse({ ok: false, error: msg }, 502)
        : htmlResponse('Delivery Error', msg, 502, email.backUrl);
    }

    const okMsg = isFeatured
      ? 'Featured warehouse slot reservation received. We verify physical warehouse eligibility within 1 business day and send your Stripe checkout link.'
      : 'Production spec received. Our dispatch desk will route it to matching local warehouses.';
    return asJson
      ? jsonResponse({ ok: true, message: okMsg }, 200)
      : htmlResponse('Reservation Received', okMsg, 200, email.backUrl);
  }

  const unconfiguredMsg =
    'Form backend is not configured yet (set RESEND_API_KEY + NOTIFY_EMAIL or WEB3FORMS_ACCESS_KEY in Cloudflare Pages Environment Variables). Use Copy Spec to Clipboard to email warehouses directly.';
  return asJson
    ? jsonResponse({ ok: false, error: unconfiguredMsg }, 503)
    : htmlResponse('Email Forwarding Not Configured', unconfiguredMsg, 503, email.backUrl);
}
