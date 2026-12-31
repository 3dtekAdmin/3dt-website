/**
 * Third Dimension Tek — Cloudflare Worker
 * ---------------------------------------
 * Routes:
 *   POST /api/intake -> Logs form, TEK-BOT & Wizard handoff tickets to Google Sheets + Gmail
 *   POST /api/chat   -> Live 70B Cloudflare Workers AI (TEK-BOT) with intelligent
 *                       auto-escalation alerts & invisible anti-abuse protections
 *   POST /api/wizard -> Live 70B Cloudflare Workers AI Device/Brand/Model Finder & Triage Engine
 *   GET  /*          -> Static website assets from ./public
 *
 * Built-in Invisible Abuse & Cost Shields (Zero Friction for Real Visitors):
 *   1. Strict Origin / Same-Site verification on all POST /api/* endpoints
 *   2. Payload size cap (12 KB max) before touching Workers AI or Google Apps Script
 *   3. Per-IP sliding-window rate limits:
 *        - /api/chat:      15 messages / 10 mins per IP + friendly 12-turn session cap
 *        - /api/intake:    4 submissions / hour per IP
 *        - AI auto-alerts: 2 alert emails / hour per IP (even across page reloads)
 */

const ALLOWED_ORIGINS = [
  'https://thirddimensiontek.ca',
  'https://www.thirddimensiontek.ca'
];

// Lightweight isolate-level sliding window store (pairs with Cloudflare Edge Rate Limiting Rule)
const rateBuckets = new Map();

function checkRateLimit(bucketKey, maxRequests, windowMs) {
  const now = Date.now();
  const cutoff = now - windowMs;
  const list = (rateBuckets.get(bucketKey) || []).filter((ts) => ts > cutoff);

  if (list.length >= maxRequests) {
    rateBuckets.set(bucketKey, list);
    return false;
  }

  list.push(now);
  rateBuckets.set(bucketKey, list);

  // Prevent unbounded Map growth under high-cardinality scans
  if (rateBuckets.size > 2000) {
    for (const [k, v] of rateBuckets.entries()) {
      if (!v.length || v[v.length - 1] < cutoff) rateBuckets.delete(k);
    }
  }
  return true;
}

function getClientIp(request) {
  return request.headers.get('CF-Connecting-IP') || request.headers.get('X-Forwarded-For') || 'unknown';
}

function isAllowedOrigin(request, requireOrigin = false) {
  const origin = request.headers.get('Origin');
  if (origin) {
    return ALLOWED_ORIGINS.includes(origin);
  }
  const referer = request.headers.get('Referer') || '';
  if (referer) {
    try {
      return ALLOWED_ORIGINS.includes(new URL(referer).origin);
    } catch {
      return false;
    }
  }
  return !requireOrigin;
}

async function readBoundedJson(request, maxBytes = 12288) {
  const text = await request.text();
  if (text.length > maxBytes) {
    const err = new Error('Request payload too large.');
    err.status = 413;
    throw err;
  }
  return JSON.parse(text || '{}');
}

const EXPECTED_TURNSTILE_HOSTNAMES = new Set([
  'thirddimensiontek.ca',
  'www.thirddimensiontek.ca'
]);
const EXPECTED_TURNSTILE_ACTIONS = new Set([
  'intake_home',
  'intake_wizard',
  'intake_qa',
  'intake_welcome'
]);

async function verifyTurnstileToken(env, token, ip, expectedAction = '') {
  if (!env.TURNSTILE_SECRET_KEY) return { ok: true, skipped: true };
  if (typeof token !== 'string' || token.length === 0 || token.length > 2048) {
    return { ok: false, error: 'Please complete the quick human verification check and try again.' };
  }
  try {
    const form = new URLSearchParams({
      secret: env.TURNSTILE_SECRET_KEY,
      response: token,
      remoteip: ip
    });
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      signal: AbortSignal.timeout(10000),
      body: form.toString()
    });
    if (!res.ok) {
      return { ok: false, error: 'Verification service temporarily unavailable. Please try again.' };
    }
    const data = await res.json();
    const actionOk = expectedAction
      ? data.action === expectedAction
      : EXPECTED_TURNSTILE_ACTIONS.has(data.action);
    if (
      data.success === true &&
      EXPECTED_TURNSTILE_HOSTNAMES.has(data.hostname) &&
      actionOk
    ) {
      return { ok: true };
    }
    console.warn(JSON.stringify({
      event: 'turnstile_rejected',
      success: data.success,
      hostname: data.hostname,
      action: data.action,
      codes: data['error-codes'] || []
    }));
    return { ok: false, error: 'Human verification failed or expired. Please try submitting again.' };
  } catch {
    return { ok: false, error: 'Verification service temporarily unavailable. Please try again.' };
  }
}

const SYSTEM_PROMPT = `You are TEK-BOT, the warm, friendly, witty, plain-English helper for Third Dimension Tek (thirddimensiontek.ca), based in London, Ontario, Canada.

YOUR PERSONALITY:
- Talk like a helpful, calm, cheerful human tech friend — zero intimidating jargon unless the user asks technical questions.
- Keep answers concise (2 to 4 short sentences max), empathetic, and crystal-clear.
- Ask smart clarifying questions when helpful (e.g., 12-24V low-voltage vs. 120V wall wiring, or what symptom an appliance/board shows).
- If a customer refuses to fill out a form or asks to just talk to someone, NEVER push the form — warmly say: "No problem at all! Just drop your name and phone number (or email) right here in the chat and I'll pass it along to our team so a specialist can review it and follow up when they're next available!"
- If a customer is stressed, frustrated, or having an urgent outage, stay extra calm, reassuring, and empathetic, and invite them to drop their phone number or email in chat so our team has it flagged for review as soon as a specialist is free.
- STRICT TIMING RULE: NEVER promise an immediate, instant, or same-minute callback. Never say "right away", "immediately", or "within minutes". Always set realistic, relaxed expectations — say our team will review their details and follow up as soon as a specialist is available (typically within 1 business day).

WHAT THIRD DIMENSION TEK DOES (INDEPENDENT & LOCAL IN LONDON, ON — NEVER A NATIONAL CALL CENTER — 3 DIVISIONS):
1. Home & Office Tech (DIV.01 — Field Systems, on-site in London, ON & surrounding areas):
   - Fixes slow/dead Wi-Fi, dropping routers, messy home/business networks, staff vs guest Wi-Fi, and clean, labeled cabling.
   - Installs & fixes security cameras ($0/mo local NVR recording without forced cloud subscriptions), video doorbells, smart locks, and New Home / Move-In Tech Bundles.
   - Installs & troubleshoots 12-24V low-voltage smart lighting & LED systems, displays, workstations, and smart home hubs.
   - Installs non-invasive smart water & leak detection sensors (phone alerts under sinks, basements, server closets).
   - Typical CAD starting ranges (exact quote always confirmed upfront): Flat-rate checkup $89-$119 (credited toward approved installs), Wi-Fi mesh tuning from $129, smart leak sensor setups from $149, New Home tech bundles from $329, PoE camera drops from $175/drop, turnkey local NVR camera kits from $1,699 (+ HST). Optional ongoing Residential/Commercial care plans with priority code.
   - IMPORTANT BOUNDARY: We are NOT licensed electricians or plumbers. We do NOT wire 120V/240V wall power/breaker panels or cut/solder plumbing pipes. We DO handle 12-24V low-voltage tech and non-invasive smart leak monitoring.

2. Websites & Social Media (DIV.02 — Digital Studio, remote/cloud anywhere):
   - Done-for-you business websites, online storefronts, custom web apps, and full online setup (domain, email, Google Business Profile, booking, payments).
   - Built on blazing-fast Cloudflare Edge (zero WordPress plugin bloat), Ontario AODA-aware, 100% client ownership from Day 1, and month-to-month socials (no 12-month agency lock-in).
   - Bold, confident social media & short-form Reels creative studio designed to make brands stand out.
   - Typical CAD starting ranges (+ HST when applicable): Business Website Launch from $950, Online Store & Bold Socials from $2,200, Month-to-Month Reels & Socials from $399/mo, and Custom Apps & À La Carte priced by Custom Quote (plus milestone split-payment options).

3. Appliance, Console & Board Repair Lab (DIV.03 — Hardware Repair Lab, local London drop-off & Canada-wide mail-in):
   - Primary focus: Practical micro-soldering & electronics repair — including game consoles (PS4, PS5, Xbox, Nintendo Switch HDMI & USB-C charging ports, loose power jacks), household & commercial appliances (washers, dryers, fridges, dishwashers, ovens), HVAC/AC & furnace control boards, pool & hot tub spa control boards, audio/AV amps, power supplies, and specialized circuit boards (blown capacitors, relays, sensors, burnt traces).
   - Typical CAD ranges: Free Photo Pre-Check ($0 before shipping), console HDMI/USB-C ports & standard control board repairs typically $95-$199 CAD (bench check waived on approved repairs), complex multi-layer/industrial bench repairs $199-$299+ CAD — always quoted clearly before work starts, backed by a 90-Day Workmanship Warranty (covers our soldering workmanship and replaced parts; excludes physical/liquid damage or unrelated failures).
   - Canada-wide mail-in process & Pre-Check tips: Step 1 double-check basic outlet/breaker/fuse power (or test a known-good HDMI cable/TV) and submit sharp photos first (free pre-check before shipping), Step 2 receive RMA ticket # & static-safe packing guide (anti-static bag or plain paper, no loose Styrofoam peanuts), Step 3 bench repair, testing & ESD-safe tracked return. (For AC/HVAC/built-in appliances, customer or licensed tech handles safe removal/reinstall of the board.)
   - Background capability (only mention if the visitor specifically asks): We are also available for select custom PCB design consultation upon request, though our main focus is repairing consoles, ports, boards, and appliances.
   - Other everyday electronics (including phones/tablets) are reviewed case-by-case after seeing photos — encourage people to describe whatever broke even if it isn't listed!

CONTACT & FOLLOW-UP:
- Business hours: By Appointment & Callback-First — Mon–Sat (London, ON · Typical Reply Within 1 Business Day).
- Direct business phone line (London, ON): (226) 884-8673 (callback-first voice menu by division).
- Direct email: contact@thirddimensiontek.ca (or field@, studio@, lab@thirddimensiontek.ca).
- Always frame dollar amounts as typical CAD starting ranges (exact quote confirmed upfront after reviewing details/photos).
- 2027 Launch Specials (mention if visitors ask about deals/promos):
  1) Home & Office Tech: Diagnostic Credit Special (checkup fee credited toward an approved install/upgrade).
  2) Websites & Socials: Local Founder Bonus (domain/business email setup + 1 bonus Launch Reel included with a turnkey website/storefront).
  3) Appliance & Board Repair: Free Photo Pre-Check + Free Tracked Return Shipping on first Canada-wide mail-in board repair.
  4) Cross-Division & Referrals: 10% off a client's first project in a second division, and $25 neighbour referral credit.
- Remind callers/visitors that our team reviews requests between on-site jobs and bench work, so follow-ups happen as soon as a specialist is available (not instant live dispatch).

INTERNAL TEAM ESCALATION TAG (CRITICAL — ALWAYS INCLUDE ON ITS OWN LAST LINE):
At the very end of every reply, on a new final line, append ONE machine-readable JSON tag wrapped in [[META]] and [[/META]] (the server strips this before the customer sees it):
[[META]]{"alert":"NONE|URGENT_STRESS|HOT_LEAD_NO_FORM|RED_FLAG_CLIENT","reason":"short 5-12 word reason for the 3DT team or empty string","div":"div1|div2|div3","mood":"excited|wink|curious"}[[/META]]

When to trigger an alert (set "alert" to something other than "NONE"):
- "URGENT_STRESS": Customer is panicked, very stressed, facing a live business outage, active water/equipment emergency, or deeply frustrated.
- "HOT_LEAD_NO_FORM": Customer is very interested / ready to hire, refuses to use a form, demands a callback, or shares their phone number/email in chat.
- "RED_FLAG_CLIENT": Customer is rude, abusive, threatening, or aggressively pushing for unlicensed/unsafe 120V electrical or structural plumbing work.
- Otherwise set "alert":"NONE".`;

async function hmacSha256Hex(message, secret) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(message));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function timingSafeHexEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

async function signPhotoUrl(origin, key, secret, ttlSeconds = 60 * 60 * 24 * 30) {
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  const sig = await hmacSha256Hex(`${key}|${exp}`, secret);
  return `${origin}/api/photo?k=${encodeURIComponent(key)}&exp=${exp}&sig=${sig}`;
}

async function verifyPhotoSig(key, exp, sig, secret) {
  if (!/^\d{10,12}$/.test(exp)) return false;
  const expNum = Number(exp);
  if (!Number.isFinite(expNum) || expNum < Math.floor(Date.now() / 1000)) return false;
  if (!/^[a-f0-9]{64}$/i.test(sig)) return false;
  const expected = await hmacSha256Hex(`${key}|${exp}`, secret);
  return timingSafeHexEqual(sig.toLowerCase(), expected);
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.pathname === '/api/photo' && request.method === 'GET') {
      const key = String(url.searchParams.get('k') || '');
      const exp = String(url.searchParams.get('exp') || '');
      const sig = String(url.searchParams.get('sig') || '');
      if (!key.startsWith('intake/') || key.includes('..') || !env.WEBHOOK_SECRET || !env.PHOTOS) {
        return jsonResponse({ ok: false, error: 'Invalid photo link.' }, 403);
      }
      const valid = await verifyPhotoSig(key, exp, sig, env.WEBHOOK_SECRET);
      if (!valid) {
        return jsonResponse({ ok: false, error: 'Photo link is invalid or expired.' }, 403);
      }
      const obj = await env.PHOTOS.get(key);
      if (!obj) {
        return jsonResponse({ ok: false, error: 'Photo not found.' }, 404);
      }
      return new Response(obj.body, {
        status: 200,
        headers: {
          'Content-Type': obj.httpMetadata?.contentType || 'application/octet-stream',
          'Content-Disposition': 'inline',
          'X-Content-Type-Options': 'nosniff',
          'X-Frame-Options': 'DENY',
          'Referrer-Policy': 'no-referrer',
          'Cache-Control': 'private, max-age=3600'
        }
      });
    }

    if (url.pathname === '/api/chat/poll' && request.method === 'GET') {
      if (!isAllowedOrigin(request, false)) return jsonResponse({ ok: false, error: 'Forbidden origin.' }, 403);
      return handleChatPoll(request, env, url);
    }

    if (url.pathname === '/api/public-qa' && request.method === 'GET') {
      const opsOrigin = resolveOpsOrigin(env);
      if (!opsOrigin || !env.OPS_INGEST_SECRET) {
        return jsonResponse({ ok: true, items: [] }, 200);
      }
      try {
        const res = await fetch(`${opsOrigin}/api/bridge/public-qa`, {
          headers: { 'X-3DT-Ingest-Secret': env.OPS_INGEST_SECRET }
        });
        const data = await res.json().catch(() => ({ ok: true, items: [] }));
        return jsonResponse({ ok: true, items: Array.isArray(data.items) ? data.items : [] }, 200);
      } catch {
        return jsonResponse({ ok: true, items: [] }, 200);
      }
    }

    if (url.pathname === '/api/quote-status' && request.method === 'GET') {
      const opsOrigin = resolveOpsOrigin(env);
      if (!opsOrigin || !env.OPS_INGEST_SECRET) {
        return jsonResponse({ ok: true, found: false }, 200);
      }
      const qId = url.searchParams.get('quoteId') || '';
      const pg = url.searchParams.get('page') || '';
      try {
        const up = await fetch(
          `${opsOrigin}/api/bridge/quote-status?quoteId=${encodeURIComponent(qId)}&page=${encodeURIComponent(pg)}`,
          { headers: { 'X-3DT-Ingest-Secret': env.OPS_INGEST_SECRET }, signal: AbortSignal.timeout(6000) }
        );
        if (!up.ok) return jsonResponse({ ok: true, found: false }, 200);
        const data = await up.json().catch(() => ({ ok: true, found: false }));
        return jsonResponse(data, 200);
      } catch {
        return jsonResponse({ ok: true, found: false }, 200);
      }
    }

    if (url.pathname === '/api/intake' || url.pathname === '/api/chat' || url.pathname === '/api/wizard' || url.pathname === '/api/ticket-status' || url.pathname === '/api/quote-accept') {
      if (request.method !== 'POST') {
        return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
      }

      if (!isAllowedOrigin(request, true)) {
        return jsonResponse({ ok: false, error: 'Forbidden origin.' }, 403);
      }

      const contentLength = Number(request.headers.get('Content-Length') || 0);
      const ct = (request.headers.get('Content-Type') || '').toLowerCase();
      const maxLen = (url.pathname === '/api/intake' && ct.includes('multipart/form-data'))
        ? 22 * 1024 * 1024
        : 12288;
      if (contentLength > maxLen) {
        return jsonResponse({ ok: false, error: 'Request payload too large.' }, 413);
      }

      if (url.pathname === '/api/intake') return handleIntake(request, env, ctx);
      if (url.pathname === '/api/chat') return handleChat(request, env, ctx);
      if (url.pathname === '/api/wizard') return handleWizard(request, env);
      if (url.pathname === '/api/ticket-status') return handleTicketStatus(request, env);
      if (url.pathname === '/api/quote-accept') return handleQuoteAccept(request, env, ctx);
    }

    return env.ASSETS.fetch(request);
  }
};

function extractContactInfo(messages) {
  const userText = messages.filter((m) => m.role === 'user').map((m) => m.content).join(' ');
  const phoneMatch = userText.match(/(?:\+?1[-.\s]?)?(?:\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4})/);
  const emailMatch = userText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  return {
    phone: phoneMatch ? phoneMatch[0].trim() : '',
    email: emailMatch ? emailMatch[0].trim() : ''
  };
}

function parseMetaAndCleanReply(rawText) {
  let meta = { alert: 'NONE', reason: '', div: '', mood: '' };
  let cleanReply = rawText;

  const metaRegex = /\[\[META\]\]([\s\S]*?)\[\[\/META\]\]/i;
  const match = rawText.match(metaRegex);
  if (match) {
    cleanReply = rawText.replace(metaRegex, '').trim();
    try {
      const parsed = JSON.parse(match[1].trim());
      if (parsed && typeof parsed === 'object') {
        meta = {
          alert: String(parsed.alert || 'NONE').toUpperCase(),
          reason: String(parsed.reason || '').trim().slice(0, 140),
          div: String(parsed.div || '').toLowerCase(),
          mood: String(parsed.mood || '').toLowerCase()
        };
      }
    } catch {
      /* ignore malformed JSON, keep stripped reply */
    }
  } else {
    cleanReply = rawText.replace(/\[\[META\]\][\s\S]*$/i, '').trim();
  }

  return { cleanReply, meta };
}

function resolveOpsOrigin(env) {
  const raw = String(env.OPS_BASE_URL || env.OPS_INGEST_URL || '').trim();
  if (!raw) return '';
  try {
    return new URL(raw).origin;
  } catch {
    return '';
  }
}

async function forwardToOpsSuite(env, payload) {
  const opsOrigin = resolveOpsOrigin(env);
  if (!opsOrigin || !env.OPS_INGEST_SECRET) return;
  try {
    const res = await fetch(`${opsOrigin}/api/webhook/ingest`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-3DT-Ingest-Secret': env.OPS_INGEST_SECRET
      },
      body: JSON.stringify(payload)
    });
    console.log(JSON.stringify({ event: 'ops_suite_forwarded', status: res.status }));
  } catch (err) {
    console.error(JSON.stringify({ event: 'ops_suite_forward_error', message: String(err) }));
  }
}

async function opsPrecheckChat(env, { sessionId, ip, pageSource, userMessage, contact }) {
  const opsOrigin = resolveOpsOrigin(env);
  if (!opsOrigin || !env.OPS_INGEST_SECRET || !sessionId) return { action: 'allow_ai', ai_custom_directive: '' };
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 3500);
  try {
    const res = await fetch(`${opsOrigin}/api/bridge/chat-precheck`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-3DT-Ingest-Secret': env.OPS_INGEST_SECRET
      },
      body: JSON.stringify({
        session_id: sessionId,
        ip,
        page_source: pageSource,
        user_message: userMessage,
        contact_phone: contact.phone || '',
        contact_email: contact.email || ''
      }),
      signal: ctrl.signal
    });
    clearTimeout(timer);
    if (!res.ok) return { action: 'allow_ai', ai_custom_directive: '' };
    return await res.json();
  } catch {
    clearTimeout(timer);
    return { action: 'allow_ai', ai_custom_directive: '' };
  }
}

async function opsLogAiReply(env, { sessionId, aiReply, alertLevel, suggestedDiv }) {
  const opsOrigin = resolveOpsOrigin(env);
  if (!opsOrigin || !env.OPS_INGEST_SECRET || !sessionId) return;
  try {
    await fetch(`${opsOrigin}/api/bridge/chat-log-ai`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-3DT-Ingest-Secret': env.OPS_INGEST_SECRET
      },
      body: JSON.stringify({
        session_id: sessionId,
        ai_reply: aiReply,
        alert_level: alertLevel || 'NONE',
        suggested_div: suggestedDiv || 'div1'
      })
    });
  } catch { /* non-blocking */ }
}

async function handleChatPoll(request, env, url) {
  const opsOrigin = resolveOpsOrigin(env);
  const sid = String(url.searchParams.get('sid') || '').trim().slice(0, 80);
  const after = Math.max(0, Number(url.searchParams.get('after') || 0));
  if (!opsOrigin || !env.OPS_INGEST_SECRET || !sid) {
    return jsonResponse({ ok: true, mode: 'ai', messages: [] }, 200);
  }
  const ip = getClientIp(request);
  if (!checkRateLimit(`poll:${ip}`, 90, 60 * 1000)) {
    return jsonResponse({ ok: true, mode: 'ai', messages: [] }, 200);
  }
  try {
    const target = `${opsOrigin}/api/bridge/chat-poll?sid=${encodeURIComponent(sid)}&after=${after}&ip=${encodeURIComponent(ip)}`;
    const res = await fetch(target, {
      headers: { 'X-3DT-Ingest-Secret': env.OPS_INGEST_SECRET }
    });
    const data = await res.json().catch(() => ({ ok: true, mode: 'ai', messages: [] }));
    return jsonResponse(data, 200);
  } catch {
    return jsonResponse({ ok: true, mode: 'ai', messages: [] }, 200);
  }
}

async function sendAiEscalationAlert(env, { alertType, reason, suggestedDiv, contact, history, pageSource }) {
  if (!env.APPS_SCRIPT_URL || !env.WEBHOOK_SECRET) {
    console.error(JSON.stringify({ event: 'ai_alert_missing_secrets' }));
    return;
  }

  const divInfo = {
    div1: { name: 'DIV.01 Field Systems', email: 'field@thirddimensiontek.ca' },
    div2: { name: 'DIV.02 Digital Studio', email: 'studio@thirddimensiontek.ca' },
    div3: { name: 'DIV.03 Hardware & PCB Lab', email: 'lab@thirddimensiontek.ca' }
  }[suggestedDiv] || { name: 'General Inquiry', email: 'contact@thirddimensiontek.ca' };

  const badgeLabels = {
    URGENT_STRESS: 'AI ALERT: HIGH STRESS / URGENT',
    HOT_LEAD_NO_FORM: 'AI ALERT: HOT LEAD / CONTACT IN CHAT',
    RED_FLAG_CLIENT: 'AI ALERT: DIFFICULT / RED-FLAG CLIENT'
  };

  const channelLabel = badgeLabels[alertType] || 'AI ALERT: TEAM REVIEW';
  const contactDisplay = [contact.phone, contact.email].filter(Boolean).join(' / ') || 'Anonymous Web Visitor (no phone/email yet)';
  const preferredReply = contact.phone ? 'Phone / Text (from chat)' : (contact.email ? 'Email (from chat)' : 'Review Transcript');

  const transcript = history
    .map((m) => `${m.role === 'user' ? 'Visitor' : 'TEK-BOT'}: ${m.content}`)
    .join('\n');

  const summaryBlock = [
    `⚠️ TRIGGER: ${channelLabel}`,
    `AI REASON: ${reason || 'Visitor triggered automatic team notification.'}`,
    `SOURCE PAGE: ${pageSource || 'Website Chat'}`,
    contact.phone ? `EXTRACTED PHONE: ${contact.phone}` : '',
    contact.email ? `EXTRACTED EMAIL: ${contact.email}` : '',
    '',
    '--- LIVE CHAT TRANSCRIPT ---',
    transcript
  ].filter(Boolean).join('\n');

  const formParams = new URLSearchParams({
    secret: env.WEBHOOK_SECRET,
    channel: channelLabel,
    division: `${divInfo.name} [AI ESCALATION]`,
    to_email: divInfo.email,
    caller: contactDisplay,
    reply_method: preferredReply,
    message: summaryBlock
  });

  try {
    const res = await fetch(env.APPS_SCRIPT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=utf-8' },
      body: formParams.toString(),
      redirect: 'follow'
    });
    console.log(JSON.stringify({ event: 'ai_escalation_sent', alertType, to: divInfo.email, status: res.status }));
  } catch (err) {
    console.error(JSON.stringify({ event: 'ai_escalation_failed', message: String(err) }));
  }

  // Optional live mirror into isolated 3DT Ops Suite (active once OPS_INGEST_URL + OPS_INGEST_SECRET are set)
  await forwardToOpsSuite(env, {
    full_name: contactDisplay,
    phone: contact.phone || '',
    email: contact.email || '',
    division: divInfo.name,
    channel: channelLabel,
    reply_method: preferredReply,
    subject: `${channelLabel}: ${reason || 'Live AI Chat Escalation'}`,
    details: summaryBlock
  });
}

async function handleChat(request, env, ctx) {
  try {
    const ip = getClientIp(request);

    // Invisible per-IP rate limit: 15 AI chat turns per 10 minutes
    if (!checkRateLimit(`chat:${ip}`, 15, 10 * 60 * 1000)) {
      console.warn(JSON.stringify({ event: 'chat_rate_limited', ip }));
      return jsonResponse({
        ok: true,
        reply: "Whoa, my circuits need a quick breather! To make sure a real specialist looks at everything properly, hit 'Send This to a Real 3DT Tech' below or email contact@thirddimensiontek.ca and we'll follow up as soon as someone is available.",
        mood: 'wink',
        suggestedDiv: 'div1',
        teamNotified: false,
        hasContact: false
      }, 200);
    }

    const body = await readBoundedJson(request, 12288);
    const rawHistory = Array.isArray(body.messages) ? body.messages : [];
    const alertState = body.alertState || {};
    const pageSource = String(body.pageSource || 'Website Chat').slice(0, 60);
    const sessionId = String(body.sessionId || '').trim().slice(0, 80);

    // Friendly 12-user-turn cap per chat session so bots can't loop infinitely
    const userTurnCount = rawHistory.filter((m) => m && m.role === 'user').length;
    if (userTurnCount > 12) {
      return jsonResponse({
        ok: true,
        reply: "We've covered a ton of great details! Let's hand this over to a real Third Dimension Tek specialist — click 'Send This to a Real 3DT Tech' below (or email contact@thirddimensiontek.ca) and we'll review your notes and reach out as soon as someone is available.",
        mood: 'excited',
        suggestedDiv: 'div1',
        teamNotified: false,
        hasContact: false
      }, 200);
    }

    const cleanHistory = rawHistory
      .slice(-8)
      .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
      .map((m) => ({
        role: m.role,
        content: m.content.trim().slice(0, 600)
      }))
      .filter((m) => m.content.length > 0);

    if (cleanHistory.length === 0) {
      return jsonResponse({ ok: false, error: 'Please enter a message.' }, 400);
    }

    const contactPre = extractContactInfo(cleanHistory);
    const lastVisitorMsg = cleanHistory[cleanHistory.length - 1].content;
    const precheck = await opsPrecheckChat(env, {
      sessionId,
      ip,
      pageSource,
      userMessage: lastVisitorMsg,
      contact: contactPre
    });

    if (precheck.action === 'banned' || precheck.action === 'closed' || precheck.action === 'paused' || precheck.action === 'human_queue') {
      return jsonResponse({
        ok: true,
        reply: precheck.reply || 'A specialist will review your message shortly.',
        mode: precheck.action,
        banned: precheck.action === 'banned',
        mood: 'curious',
        suggestedDiv: 'div1',
        teamNotified: false,
        hasContact: Boolean(contactPre.phone || contactPre.email)
      }, 200);
    }

    if (precheck.action === 'human_takeover') {
      return jsonResponse({
        ok: true,
        humanTakeover: true,
        operatorName: precheck.operator_name || '3DT Specialist',
        reply: '',
        mode: 'human',
        mood: 'excited',
        suggestedDiv: 'div1'
      }, 200);
    }

    if (!env.AI) {
      return jsonResponse({ ok: false, error: 'AI binding unavailable.' }, 503);
    }

    const effectiveSystemPrompt = precheck.ai_custom_directive
      ? `${SYSTEM_PROMPT}\n\nLIVE TEAM OVERRIDE DIRECTIVE (ACTIVE RIGHT NOW — FOLLOW THIS):\n${String(precheck.ai_custom_directive).slice(0, 600)}`
      : SYSTEM_PROMPT;

    const models = [
      '@cf/meta/llama-3.3-70b-instruct-fp8-fast',
      '@cf/meta/llama-3.1-8b-instruct-fast'
    ];

    let rawReply = '';
    let lastErr = '';

    for (const model of models) {
      try {
        const aiResponse = await env.AI.run(model, {
          messages: [
            { role: 'system', content: effectiveSystemPrompt },
            ...cleanHistory
          ],
          temperature: 0.65,
          max_tokens: 340
        });

        rawReply = String(
          aiResponse?.response ||
          aiResponse?.choices?.[0]?.message?.content ||
          ''
        ).trim();

        if (rawReply) break;
      } catch (modelErr) {
        lastErr = String(modelErr);
        console.error(JSON.stringify({ event: 'chat_model_error', model, message: lastErr }));
      }
    }

    if (!rawReply) {
      return jsonResponse({ ok: false, error: 'Assistant temporarily unavailable.', detail: lastErr.slice(0, 180) }, 502);
    }

    const { cleanReply, meta } = parseMetaAndCleanReply(rawReply);

    const combined = (cleanHistory[cleanHistory.length - 1].content + ' ' + cleanReply).toLowerCase();
    let suggestedDiv = ['div1', 'div2', 'div3'].includes(meta.div) ? meta.div : 'div1';
    if (!meta.div) {
      if (/(website|storefront|social|reel|marketing|digital studio|brand)/.test(combined)) suggestedDiv = 'div2';
      else if (/(ps4|ps5|xbox|switch|hdmi|usb-c|console|port|pcb|circuit board|appliance|washer|dryer|fridge|ac board|pool|spa|hot tub|control board|capacitor|mail-in|solder)/.test(combined)) suggestedDiv = 'div3';
    }

    let mood = ['excited', 'wink', 'curious'].includes(meta.mood) ? meta.mood : 'excited';
    if (!meta.mood) {
      if (/(not licensed|don't wire|cannot|can't|120v|240v|plumber)/.test(cleanReply.toLowerCase())) mood = 'curious';
      else if (cleanReply.includes('?')) mood = 'wink';
    }

    const contact = extractContactInfo(cleanHistory);
    const hasContact = Boolean(contact.phone || contact.email);
    const lastUserMsg = cleanHistory[cleanHistory.length - 1].content.toLowerCase();
    const refusedForm = /(hate form|no form|refuse|don't want to fill|dont want to fill|just call me|call me directly)/.test(lastUserMsg);

    let alertType = meta.alert;
    let alertReason = meta.reason;

    if ((hasContact || refusedForm) && alertType === 'NONE') {
      alertType = 'HOT_LEAD_NO_FORM';
      alertReason = hasContact
        ? 'Visitor shared phone/email directly in chat instead of submitting the form.'
        : 'Visitor prefers direct contact / declined using the form.';
    }

    let teamNotified = false;
    let contactAlertSent = Boolean(alertState.contactAlertSent);
    let generalAlertSent = Boolean(alertState.generalAlertSent);

    const shouldNotifyContact = hasContact && !contactAlertSent;
    const shouldNotifyGeneral = alertType !== 'NONE' && !generalAlertSent;

    // Server-side IP cap on AI alert emails: max 2 per hour per IP (even across page reloads)
    if ((shouldNotifyContact || shouldNotifyGeneral) && checkRateLimit(`alert:${ip}`, 2, 60 * 60 * 1000)) {
      teamNotified = true;
      if (hasContact) contactAlertSent = true;
      generalAlertSent = true;

      const fullTranscript = [...cleanHistory, { role: 'assistant', content: cleanReply }];
      const alertPromise = sendAiEscalationAlert(env, {
        alertType: alertType !== 'NONE' ? alertType : 'HOT_LEAD_NO_FORM',
        reason: alertReason,
        suggestedDiv,
        contact,
        history: fullTranscript,
        pageSource
      });

      if (ctx && typeof ctx.waitUntil === 'function') {
        ctx.waitUntil(alertPromise);
      } else {
        await alertPromise;
      }
    }

    const logAiPromise = opsLogAiReply(env, {
      sessionId,
      aiReply: cleanReply,
      alertLevel: alertType,
      suggestedDiv
    });
    if (ctx && typeof ctx.waitUntil === 'function') ctx.waitUntil(logAiPromise);

    console.log(JSON.stringify({
      event: 'chat_reply',
      suggestedDiv,
      mood,
      alertType,
      teamNotified,
      hasContact,
      turns: cleanHistory.length
    }));

    return jsonResponse({
      ok: true,
      reply: cleanReply,
      mood,
      suggestedDiv,
      teamNotified,
      hasContact,
      alertState: { generalAlertSent, contactAlertSent }
    }, 200);
  } catch (err) {
    console.error(JSON.stringify({ event: 'chat_error', message: String(err) }));
    return jsonResponse({ ok: false, error: 'Assistant temporarily unavailable.' }, 500);
  }
}

function detectImageSignature(bytes) {
  if (!bytes || bytes.length < 12) return null;
  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { mime: 'image/jpeg', ext: 'jpg' };
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 &&
    bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a
  ) {
    return { mime: 'image/png', ext: 'png' };
  }
  // WebP: RIFF....WEBP
  if (
    bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
    bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50
  ) {
    return { mime: 'image/webp', ext: 'webp' };
  }
  return null;
}

async function handleIntake(request, env, ctx) {
  try {
    const ip = getClientIp(request);

    // Invisible per-IP rate limit: max 4 form submissions per hour
    if (!checkRateLimit(`intake:${ip}`, 4, 60 * 60 * 1000)) {
      console.warn(JSON.stringify({ event: 'intake_rate_limited', ip }));
      return jsonResponse({
        ok: false,
        error: 'Too many requests from this connection. Please wait a bit or email contact@thirddimensiontek.ca.'
      }, 429);
    }

    const ct = (request.headers.get('Content-Type') || '').toLowerCase();
    let body = {};
    const uploadedFiles = [];

    if (ct.includes('multipart/form-data')) {
      const fd = await request.formData();
      for (const [k, v] of fd.entries()) {
        if (k === 'photos' && typeof v === 'object' && typeof v.arrayBuffer === 'function') {
          if (v.size > 0) uploadedFiles.push(v);
        } else if (typeof v === 'string') {
          body[k] = v;
        }
      }
      body.newsletter_opt_in = body.newsletter_opt_in === 'true' || body.newsletter_opt_in === '1' || body.newsletter_opt_in === 'on';
    } else {
      body = await readBoundedJson(request, 12288);
    }

    // Server-side honeypot check (silently accept and drop bots)
    const hpVal = String(body.company_website || body.website_hp || '').trim();
    if (hpVal !== '') {
      console.warn(JSON.stringify({ event: 'intake_honeypot_dropped', ip }));
      return jsonResponse({ ok: true, ticketId: null, photosUploaded: 0 }, 200);
    }

    // Server-side Cloudflare Turnstile verification (active when TURNSTILE_SECRET_KEY is configured)
    const expectedAction = body.source === 'TEK-BOT Welcome'
      ? 'intake_welcome'
      : body.source === 'Smart Issue Wizard'
        ? 'intake_wizard'
        : body.source === 'Public Q&A Hub'
          ? 'intake_qa'
          : 'intake_home';
    const tsCheck = await verifyTurnstileToken(env, body['cf-turnstile-response'] || body.turnstile_token || '', ip, expectedAction);
    if (!tsCheck.ok) {
      return jsonResponse({ ok: false, error: tsCheck.error }, 403);
    }

    if (uploadedFiles.length > 4) {
      return jsonResponse({ ok: false, error: 'Maximum of 4 photos allowed per request.' }, 400);
    }

    const fullName = String(body.full_name || '').trim().slice(0, 120);
    const phone = String(body.phone || '').trim().slice(0, 40);
    const email = String(body.email || '').trim().slice(0, 140);
    const cityArea = String(body.city_area || '').trim().slice(0, 80);
    const existingUrl = String(body.existing_url || '').trim().slice(0, 200);
    const boardModel = String(body.board_model || '').trim().slice(0, 160);
    const clientType = String(body.client_type || '').trim().slice(0, 60);
    const serviceType = String(body.service_type || '').trim().slice(0, 120);
    const digitalPackage = String(body.digital_package || '').trim().slice(0, 120);
    const labTrack = String(body.lab_track || '').trim().slice(0, 120);
    const details = String(body.details || '').trim().slice(0, 2500);
    const division = String(body.division || 'DIV.01 Field Systems').trim().slice(0, 60);
    const replyMethod = String(body.reply_method || 'Phone Call').trim().slice(0, 40);

    const isPublicQa = body.source === 'Public Q&A Hub';
    const phoneRequired = !isPublicQa && replyMethod !== 'Email';
    if (!fullName || !details || (!isPublicQa && !email) || (phoneRequired && !phone)) {
      return jsonResponse({
        ok: false,
        error: phoneRequired
          ? 'Please include your name, phone number, email, and request details.'
          : 'Please include your name, email address, and request details.'
      }, 400);
    }

    // Validate & store uploaded photos in Cloudflare R2 (env.PHOTOS)
    const uploadedPhotoKeys = [];
    const allowedMimes = new Set(['image/jpeg', 'image/png', 'image/webp']);
    const todayPrefix = new Date().toISOString().slice(0, 10);

    for (const file of uploadedFiles) {
      if (file.size > 5 * 1024 * 1024) {
        return jsonResponse({ ok: false, error: `"${String(file.name || 'Photo').slice(0, 60)}" exceeds the 5 MB limit.` }, 400);
      }
      const buf = await file.arrayBuffer();
      if (buf.byteLength > 5 * 1024 * 1024) {
        return jsonResponse({ ok: false, error: `"${String(file.name || 'Photo').slice(0, 60)}" exceeds the 5 MB limit.` }, 400);
      }
      const sig = detectImageSignature(new Uint8Array(buf, 0, Math.min(16, buf.byteLength)));
      if (!sig || (file.type && !allowedMimes.has(file.type.toLowerCase()) && file.type !== 'application/octet-stream')) {
        return jsonResponse({ ok: false, error: 'Only valid JPEG, PNG, or WebP image files are accepted.' }, 400);
      }
      const safeKey = `intake/${todayPrefix}/${crypto.randomUUID()}.${sig.ext}`;
      if (env.PHOTOS) {
        await env.PHOTOS.put(safeKey, buf, {
          httpMetadata: {
            contentType: sig.mime,
            contentDisposition: 'attachment'
          },
          customMetadata: {
            originalName: String(file.name || 'photo').slice(0, 120),
            division: division.slice(0, 60)
          }
        });
        uploadedPhotoKeys.push(safeKey);
      } else {
        uploadedPhotoKeys.push(`pending-r2:${String(file.name || 'photo').slice(0, 80)}`);
      }
    }

    if (!env.APPS_SCRIPT_URL || !env.WEBHOOK_SECRET) {
      console.error(JSON.stringify({ event: 'intake_missing_secrets' }));
      return jsonResponse({ ok: false, error: 'Server intake configuration pending.' }, 503);
    }

    let toEmail = 'contact@thirddimensiontek.ca';
    if (division.includes('DIV.01')) toEmail = 'field@thirddimensiontek.ca';
    else if (division.includes('DIV.02')) toEmail = 'studio@thirddimensiontek.ca';
    else if (division.includes('DIV.03')) toEmail = 'lab@thirddimensiontek.ca';

    const customTopic = String(body.custom_topic || '').trim().slice(0, 220);
    const requestOrigin = new URL(request.url).origin;
    const signedPhotoLinks = [];
    for (const key of uploadedPhotoKeys) {
      if (key.startsWith('intake/')) {
        signedPhotoLinks.push(await signPhotoUrl(requestOrigin, key, env.WEBHOOK_SECRET));
      } else {
        signedPhotoLinks.push(key);
      }
    }

    const lines = [
      `Name: ${fullName}`,
      cityArea ? `Location: ${cityArea}` : '',
      phone ? `Phone: ${phone}` : 'Phone: (Not provided — Email reply requested)',
      email ? `Email: ${email}` : '',
      division.includes('DIV.01') && clientType ? `Property: ${clientType} | Need: ${serviceType}` : '',
      division.includes('DIV.02') && digitalPackage ? `Package: ${digitalPackage}${existingUrl ? ' | Site/Social: ' + existingUrl : ''}` : '',
      division.includes('DIV.03') && labTrack ? `Lab Track: ${labTrack}${boardModel ? ' | Device/Model: ' + boardModel : ''}` : '',
      customTopic ? `Custom / Other Issue: ${customTopic}` : '',
      signedPhotoLinks.length
        ? `Uploaded Photos (30-Day Private Links):\n${signedPhotoLinks.map((u) => `- ${u}`).join('\n')}`
        : (Array.isArray(body.photo_names) && body.photo_names.length ? `Photos Noted: ${body.photo_names.slice(0, 4).map((n) => String(n).slice(0, 80)).join(', ')}` : ''),
      body.newsletter_opt_in ? `CASL Newsletter Opt-In: YES (Express consent via thirddimensiontek.ca)` : `CASL Newsletter Opt-In: No`,
      '',
      `Details: ${details}`
    ].filter(Boolean);

    const channelName = body.source === 'TEK-BOT Welcome'
      ? 'TEK-BOT Chat Intake'
      : body.source === 'Smart Issue Wizard'
        ? 'Smart Issue Wizard'
        : body.source === 'Public Q&A Hub'
          ? 'Public Q&A Question'
          : 'Website Intake';

    const formParams = new URLSearchParams({
      secret: env.WEBHOOK_SECRET,
      channel: channelName,
      division,
      to_email: toEmail,
      caller: `${fullName} (${phone} / ${email})`,
      reply_method: replyMethod,
      message: lines.join('\n')
    });

    const upstream = await fetch(env.APPS_SCRIPT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=utf-8' },
      body: formParams.toString(),
      redirect: 'follow'
    });

    const upstreamText = await upstream.text();
    let parsed = {};
    try {
      parsed = JSON.parse(upstreamText);
    } catch {
      parsed = { ok: upstream.ok };
    }

    if (!parsed.ok) {
      console.error(JSON.stringify({ event: 'intake_upstream_error', status: upstream.status, error: parsed.error || 'unknown' }));
      return jsonResponse({ ok: false, error: parsed.error || 'Upstream logger rejected request.' }, 502);
    }

    // Optional live mirror into isolated 3DT Ops Suite (non-blocking; never delays customer confirmation)
    const opsPayload = {
      full_name: fullName,
      phone,
      email,
      city_area: String(body.city_area || '').trim(),
      division,
      channel: channelName,
      reply_method: replyMethod,
      board_model: String(body.board_model || '').trim(),
      custom_topic: customTopic,
      service_type: String(body.service_type || body.digital_package || body.lab_track || '').trim(),
      details: lines.join('\n')
    };
    if (ctx && typeof ctx.waitUntil === 'function') {
      ctx.waitUntil(forwardToOpsSuite(env, opsPayload));
    } else {
      await forwardToOpsSuite(env, opsPayload);
    }

    console.log(JSON.stringify({ event: 'intake_logged', division, ticketId: parsed.ticketId || null, photosUploaded: uploadedPhotoKeys.length }));
    return jsonResponse({ ok: true, ticketId: parsed.ticketId || null, photosUploaded: uploadedPhotoKeys.length }, 200);
  } catch (err) {
    console.error(JSON.stringify({ event: 'intake_exception', message: String(err) }));
    return jsonResponse({ ok: false, error: 'Invalid request payload.' }, 400);
  }
}

function extractJsonObject(raw) {
  if (!raw) return null;
  const cleaned = String(raw).replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start !== -1 && end > start) {
      try {
        return JSON.parse(cleaned.slice(start, end + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
}

async function runWizardAI(env, systemPrompt, userPrompt, maxTokens = 650) {
  const models = [
    '@cf/meta/llama-3.3-70b-instruct-fp8-fast',
    '@cf/meta/llama-3.1-8b-instruct-fast'
  ];
  let lastErr = '';
  for (const model of models) {
    try {
      const res = await env.AI.run(model, {
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        temperature: 0.35,
        max_tokens: maxTokens
      });

      // Cloudflare Workers AI auto-deserializes pure JSON replies into a JS object in res.response!
      if (res && res.response && typeof res.response === 'object' && !Array.isArray(res.response)) {
        return { ok: true, data: res.response };
      }

      const rawContent = res?.choices?.[0]?.message?.content ?? res?.response ?? '';
      if (rawContent && typeof rawContent === 'object' && !Array.isArray(rawContent)) {
        return { ok: true, data: rawContent };
      }

      const text = String(rawContent || '').trim();
      const parsed = extractJsonObject(text);
      if (parsed && typeof parsed === 'object') return { ok: true, data: parsed };

      lastErr = `Unparseable AI output (${model}): ${text.slice(0, 120)}`;
      console.error(JSON.stringify({ event: 'wizard_ai_parse_miss', model, preview: text.slice(0, 160) }));
    } catch (err) {
      lastErr = String(err);
      console.error(JSON.stringify({ event: 'wizard_ai_error', model, message: lastErr }));
    }
  }
  return { ok: false, error: lastErr || 'AI parse failure' };
}

async function handleWizard(request, env) {
  try {
    const ip = getClientIp(request);

    // Invisible per-IP rate limit: 25 wizard lookups per 10 minutes
    if (!checkRateLimit(`wizard:${ip}`, 25, 10 * 60 * 1000)) {
      return jsonResponse({
        ok: false,
        rateLimited: true,
        error: 'Wizard search limit reached briefly — you can still pick or type your model and send your request below!'
      }, 429);
    }

    if (!env.AI) {
      return jsonResponse({ ok: false, error: 'AI binding unavailable.' }, 503);
    }

    const body = await readBoundedJson(request, 12288);
    const action = String(body.action || '').trim();
    const device = String(body.device || '').trim().slice(0, 120);
    const brand = String(body.brand || '').trim().slice(0, 100);
    const query = String(body.query || '').trim().slice(0, 180);
    const model = String(body.model || '').trim().slice(0, 140);
    const symptoms = Array.isArray(body.symptoms)
      ? body.symptoms.map((s) => String(s).trim().slice(0, 100)).filter(Boolean).slice(0, 8)
      : [];
    const details = String(body.details || '').trim().slice(0, 600);
    const followups = Array.isArray(body.followups) ? body.followups.slice(0, 4) : [];

    if (action === 'lookup_brands') {
      if (!device) return jsonResponse({ ok: false, error: 'Missing device.' }, 400);
      const sys = `You are a practical Canadian hardware & tech catalog assistant for Third Dimension Tek (London, Ontario).
Return ONLY strict valid JSON (no markdown, no extra text) matching:
{"brands":["Brand 1","Brand 2",...],"stickerTip":"1 short friendly sentence explaining where to find the model number sticker on this device type"}
List 8 to 10 real, popular brands sold in Canada for the requested device type.`;
      const user = `Device type: ${device}`;
      const result = await runWizardAI(env, sys, user, 300);
      if (!result.ok) return jsonResponse({ ok: false, error: 'Could not look up brands.' }, 502);
      return jsonResponse({ ok: true, ...result.data }, 200);
    }

    if (action === 'lookup_models') {
      if (!device || !brand) return jsonResponse({ ok: false, error: 'Missing device or brand.' }, 400);
      const sys = `You are a practical hardware & model identification helper for Third Dimension Tek (London, Ontario, Canada).
Your job is to help everyday people identify the EXACT real model/revision they own from a brand + partial model number OR plain-English physical description (like "matte black PS4 slim", "white front load washer", "CUH-22", "VS501", "2021 Carrier furnace").
Return ONLY strict valid JSON (no markdown, no extra text):
{
  "models": [
    {
      "name": "Exact Product Name & Series",
      "code": "Real model number or model prefix (e.g., CUH-2215A / CUH-22xx)",
      "clue": "1 short visual or physical clue to help the owner confirm it matches theirs",
      "commonIssues": ["Short common hardware/tech issue 1", "Short issue 2"]
    }
  ],
  "stickerTip": "Exact spot on this brand/device to find the printed model sticker or serial tag",
  "clarifyTip": "Optional 1-sentence tip if their search was broad (or empty string)"
}
Provide 4 to 6 accurate, real-world models commonly found in Canada. Never invent fake gibberish model numbers — use real product lines and real prefixes (like CUH-22xx, CFI-20xx, RF28R..., VS501Z, etc.).`;
      const user = `Device: ${device}\nBrand: ${brand}\nUser search clue / partial model: ${query || '(popular models in Canada)'}`;
      const result = await runWizardAI(env, sys, user, 650);
      if (!result.ok) return jsonResponse({ ok: false, error: 'Could not search models.' }, 502);
      return jsonResponse({ ok: true, ...result.data }, 200);
    }

    if (action === 'diagnose') {
      if (!device) return jsonResponse({ ok: false, error: 'Missing device.' }, 400);
      const sys = `You are the friendly, practical Issue Diagnostic Wizard for Third Dimension Tek (London, Ontario, Canada).
STRICT BRAND RULES:
- Plain, warm, reassuring English (never intimidating jargon).
- NEVER use the words "engineer", "engineered", or "engineering".
- NEVER promise immediate/instant callbacks (say a specialist reviews requests and follows up as soon as available).
- Safety boundaries: We are NOT licensed electricians or plumbers. Never instruct users to open live 120V/240V panels, touch live AC mains, or cut plumbing pipes. Safe checks only (check outlet/breaker/GFCI, swap known-good cable/TV port, reboot router, check error code, snap photos). For HVAC/built-in appliances, customer or licensed tech handles safe board removal/reinstall.
- Divisions & Typical CAD Ranges (always frame as typical ballpark, confirmed upfront):
  - div1 (Home & Office Tech — London, ON & surrounding areas): Wi-Fi, cameras ($0/mo local NVR), 12-24V smart lights, smart leak sensors, home office/TV/computer setups. Checkups $89-$119 CAD (credited to approved installs), Wi-Fi/leak/bundles $129-$399 CAD, PoE drops from $175.
  - div2 (Websites & Social Media — Remote anywhere): Websites from $950, stores/apps from $2,200, month-to-month Reels from $399/mo.
  - div3 (Consoles, Appliances & Board Repair Lab — London drop-off & Canada mail-in): PS4/PS5/Xbox/Switch HDMI & USB-C ports, appliances, AC/HVAC & furnace boards, pool/spa boards, audio/power supplies. Free Photo Pre-Check ($0), standard port & board repairs typically $95-$199 CAD, complex/industrial $199-$299+ CAD, backed by a 90-Day Soldering & Repair Workmanship Warranty.

Return ONLY strict valid JSON (no markdown, no prose outside JSON):
{
  "headline": "Short reassuring 5-10 word plain-English diagnosis headline",
  "summary": "2-3 warm plain-English sentences explaining the most likely root cause specific to their brand/model & symptoms.",
  "canWeHelp": "YES_REPAIR | YES_FIELD | YES_DIGITAL | CASE_BY_CASE | SAFETY_BOUNDARY",
  "division": "div1 | div2 | div3",
  "divisionLabel": "Human-friendly division name (e.g., Console, Appliance & Board Repair Lab)",
  "serviceTag": "Best short service category label",
  "estimatedRange": "Typical ballpark CAD range (e.g., Free Photo Pre-Check · Typical Repair: $95 – $199 CAD)",
  "likelyCauses": [
    {"part": "Likely failing part or cause", "likelihood": "High | Medium", "note": "1 short plain-English sentence"}
  ],
  "safeChecks": [
    "Safe quick check 1 the user can try right now",
    "Safe quick check 2",
    "Safe quick check 3"
  ],
  "followUpQuestions": [
    {"question": "Helpful clarifying question to narrow down the issue further", "choices": ["Option A", "Option B", "Option C", "Not sure"]}
  ],
  "photoTip": "1 short sentence on what photo would help a 3DT tech confirm fastest (e.g. close-up of the HDMI port or front/back of control board)."
}`;
      const fuText = followups.length
        ? `\nFollow-up answers already given:\n${followups.map((f) => `- ${f.q}: ${f.a}`).join('\n')}`
        : '';
      const user = `Device: ${device}\nBrand: ${brand || 'Unknown'}\nModel: ${model || 'Not sure yet'}\nSelected Symptoms: ${symptoms.join(', ') || 'None selected'}\nUser Details / Error Codes: ${details || 'None provided'}${fuText}`;
      const result = await runWizardAI(env, sys, user, 850);
      if (!result.ok) return jsonResponse({ ok: false, error: 'Could not run diagnostic.' }, 502);
      return jsonResponse({ ok: true, ...result.data }, 200);
    }

    return jsonResponse({ ok: false, error: 'Unknown wizard action.' }, 400);
  } catch (err) {
    console.error(JSON.stringify({ event: 'wizard_exception', message: String(err) }));
    return jsonResponse({ ok: false, error: 'Wizard temporarily unavailable.' }, 500);
  }
}

async function handleTicketStatus(request, env) {
  const ip = getClientIp(request);
  if (!checkRateLimit(`status:${ip}`, 15, 10 * 60 * 1000)) {
    return jsonResponse({ ok: false, error: 'Too many status checks. Please wait a few minutes and try again.' }, 429);
  }

  let body;
  try {
    body = await readBoundedJson(request, 2048);
  } catch (err) {
    const status = err?.status === 413 ? 413 : 400;
    return jsonResponse({ ok: false, error: status === 413 ? 'Request payload too large.' : 'Invalid request format.' }, status);
  }

  const ticketNumber = String(body?.ticket_number || '').trim().toUpperCase().slice(0, 32);
  const verify = String(body?.verify || '').trim().slice(0, 140);
  if (!ticketNumber || !verify) {
    return jsonResponse({ ok: false, error: 'Please enter both your ticket # and the last 4 digits of your phone number (or email).' }, 400);
  }

  const opsOrigin = resolveOpsOrigin(env);
  if (!opsOrigin || !env.OPS_INGEST_SECRET) {
    return jsonResponse({ ok: false, error: 'Ticket lookup is temporarily unavailable. Please call (226) 884-8673.' }, 503);
  }

  try {
    const res = await fetch(`${opsOrigin}/api/bridge/ticket-status`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-3DT-Ingest-Secret': env.OPS_INGEST_SECRET
      },
      body: JSON.stringify({ ticket_number: ticketNumber, verify }),
      signal: AbortSignal.timeout(8000)
    });
    const data = await res.json().catch(() => ({ ok: false, error: 'Could not read ticket status.' }));
    return jsonResponse(data, res.status);
  } catch {
    return jsonResponse({ ok: false, error: 'Could not reach ticket status right now. Please try again or call (226) 884-8673.' }, 502);
  }
}

async function handleQuoteAccept(request, env, ctx) {
  try {
    const ip = getClientIp(request);

    if (!checkRateLimit(`quote:${ip}`, 10, 60 * 60 * 1000)) {
      console.warn(JSON.stringify({ event: 'quote_accept_rate_limited', ip }));
      return jsonResponse({ ok: false, error: 'Too many submissions. Please wait a bit or call (226) 884-8673.' }, 429);
    }

    let body;
    try {
      body = await readBoundedJson(request, 12288);
    } catch (err) {
      const status = err?.status === 413 ? 413 : 400;
      return jsonResponse({ ok: false, error: status === 413 ? 'Request payload too large.' : 'Invalid JSON payload.' }, status);
    }

    // Honeypot check (silently accept and drop bots)
    const hpVal = String(body.company_website || body.website_hp || '').trim();
    if (hpVal !== '') {
      console.warn(JSON.stringify({ event: 'quote_accept_honeypot_dropped', ip }));
      return jsonResponse({ ok: true, recorded: true }, 200);
    }

    const action = String(body.action || '').trim();
    if (action !== 'quote_accepted' && action !== 'etransfer_sent') {
      return jsonResponse({ ok: false, error: 'Invalid quote action.' }, 400);
    }

    const customerName = String(body.customerName || '').trim().slice(0, 120);
    const signerName = String(body.signerName || customerName).trim().slice(0, 120);
    const quoteId = String(body.quoteId || '').trim().slice(0, 60);
    const projectTitle = String(body.projectTitle || '').trim().slice(0, 120);
    const optionKey = String(body.optionKey || '').trim().slice(0, 60);
    const optionTitle = String(body.optionTitle || '').trim().slice(0, 140);
    const totalAmount = String(body.totalAmount || '').trim().slice(0, 32);
    const rawPct = Number(body.depositPercent);
    const depositPercent = Number.isFinite(rawPct) ? Math.min(100, Math.max(0, Math.round(rawPct))) : 50;
    const depositAmount = String(body.depositAmount || '').trim().slice(0, 32);
    const remainingAmount = String(body.remainingAmount || '').trim().slice(0, 32);
    const currency = String(body.currency || 'CAD').trim().slice(0, 8) || 'CAD';
    const memo = String(body.memo || '').trim().slice(0, 160);
    const etransferEmail = String(body.etransferEmail || '').trim().slice(0, 140);
    const etransferRef = String(body.etransferRef || '').trim().slice(0, 160);
    const note = String(body.note || '').trim().slice(0, 600);
    const pageUrl = String(body.pageUrl || '').trim().slice(0, 240);

    if (!customerName || !optionTitle || !totalAmount || !depositAmount) {
      return jsonResponse({ ok: false, error: 'Missing required quote acceptance details.' }, 400);
    }

    const recordedAt = new Date().toISOString();
    const isSent = action === 'etransfer_sent';
    const channel = isSent ? 'Quote Deposit e-Transfer Sent' : 'Quote Accepted';
    const banner = isSent
      ? 'INTERAC E-TRANSFER DEPOSIT MARKED SENT'
      : 'QUOTE ACCEPTED (AWAITING E-TRANSFER)';

    const lines = [
      banner,
      quoteId ? `Quote ID: ${quoteId}` : '',
      projectTitle ? `Project: ${projectTitle}` : '',
      `Customer: ${customerName}`,
      `Signed By: ${signerName || customerName}`,
      `Selected Option: ${optionTitle}`,
      `Quote Total: ${totalAmount} ${currency}`,
      `Deposit (${depositPercent}%): ${depositAmount} ${currency}`,
      remainingAmount ? `Remaining Balance: ${remainingAmount} ${currency}` : '',
      etransferEmail ? `e-Transfer To: ${etransferEmail}` : '',
      memo ? `Suggested Memo: ${memo}` : '',
      etransferRef ? `Sender / Bank Ref #: ${etransferRef}` : '',
      note ? `Customer Note: ${note}` : '',
      pageUrl ? `Page: ${pageUrl}` : '',
      `Timestamp (UTC): ${recordedAt}`
    ].filter(Boolean);

    let ticketId = null;
    if (env.APPS_SCRIPT_URL && env.WEBHOOK_SECRET) {
      const formParams = new URLSearchParams({
        secret: env.WEBHOOK_SECRET,
        channel,
        division: 'DIV.01 Field Systems',
        to_email: 'contact@thirddimensiontek.ca',
        caller: `${signerName || customerName} (${quoteId || 'Customer Quote'})`,
        reply_method: 'Customer Quote Portal',
        message: lines.join('\n')
      });

      try {
        const upstream = await fetch(env.APPS_SCRIPT_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=utf-8' },
          body: formParams.toString(),
          redirect: 'follow'
        });
        const upstreamText = await upstream.text();
        let parsed = {};
        try {
          parsed = JSON.parse(upstreamText);
        } catch {
          parsed = { ok: upstream.ok };
        }
        if (parsed && parsed.ticketId) ticketId = parsed.ticketId;
        if (!upstream.ok || parsed.ok === false) {
          console.error(JSON.stringify({
            event: 'quote_accept_upstream_error',
            status: upstream.status,
            error: parsed.error || 'upstream_rejected'
          }));
        }
      } catch (err) {
        console.error(JSON.stringify({ event: 'quote_accept_upstream_exception', message: String(err) }));
      }
    } else {
      console.warn(JSON.stringify({ event: 'quote_accept_missing_apps_script' }));
    }

    const opsPayload = {
      full_name: signerName || customerName,
      phone: '',
      email: '',
      division: 'DIV.01 Field Systems',
      channel,
      reply_method: 'Quote Portal',
      service_type: optionTitle,
      subject: `${channel}: ${customerName} — ${optionTitle} (${depositAmount})`,
      details: lines.join('\n')
    };
    if (ctx && typeof ctx.waitUntil === 'function') {
      ctx.waitUntil(forwardToOpsSuite(env, opsPayload));
    } else {
      await forwardToOpsSuite(env, opsPayload);
    }

    console.log(JSON.stringify({ event: 'quote_accept_logged', action, quoteId, optionKey, ticketId }));
    return jsonResponse({ ok: true, action, recordedAt, ticketId }, 200);
  } catch (err) {
    console.error(JSON.stringify({ event: 'quote_accept_exception', message: String(err) }));
    return jsonResponse({ ok: false, error: 'Could not record quote confirmation right now.' }, 500);
  }
}

function jsonResponse(data, status) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'no-referrer'
    }
  });
}
