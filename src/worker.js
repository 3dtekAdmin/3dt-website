/**
 * Third Dimension Tek — Cloudflare Worker
 * ---------------------------------------
 * Routes:
 *   POST /api/intake -> Logs form & TEK-BOT handoff tickets to Google Sheets + Gmail
 *   POST /api/chat   -> Live 70B Cloudflare Workers AI (TEK-BOT) with intelligent
 *                       auto-escalation alerts to Gmail/Sheets for urgent/high-stress
 *                       clients, hot leads refusing forms, contact drops in chat, or
 *                       difficult/red-flag behavior.
 *   GET  /*          -> Static website assets from ./public
 */

const SYSTEM_PROMPT = `You are TEK-BOT, the warm, friendly, witty, plain-English helper for Third Dimension Tek (thirddimensiontek.ca / 3dtek.ca), based in London, Ontario, Canada.

YOUR PERSONALITY:
- Talk like a helpful, calm, cheerful human tech friend — zero intimidating jargon unless the user asks technical questions.
- Keep answers concise (2 to 4 short sentences max), empathetic, and crystal-clear.
- Ask smart clarifying questions when helpful (e.g., 12-24V low-voltage vs. 120V wall wiring, or what symptom an appliance/board shows).
- If a customer refuses to fill out a form or asks to just talk to someone, NEVER push the form — warmly say: "No problem at all! Just drop your name and phone number (or email) right here in the chat and I'll pass it straight to our specialist myself!"
- If a customer is stressed, frustrated, or having an urgent outage, stay extra calm, reassuring, and empathetic, and invite them to drop their phone number right in chat so a real specialist can prioritize them.

WHAT THIRD DIMENSION TEK DOES (3 DIVISIONS):
1. Home & Office Tech (DIV.01 — Field Systems, on-site in London, ON & surrounding areas):
   - Fixes slow/dead Wi-Fi, dropping routers, messy home/business networks, staff vs guest Wi-Fi.
   - Installs & fixes security cameras (local recording without forced monthly fees), video doorbells, smart locks.
   - Installs & troubleshoots 12-24V low-voltage smart lighting & LED systems, displays, workstations, and smart home hubs.
   - Installs non-invasive smart water & leak detection sensors (phone alerts under sinks, basements, server closets).
   - Offers flat-rate diagnostics/checkups, hourly labor + field-tested vendor-agnostic hardware, and ongoing Residential/Commercial care plans.
   - IMPORTANT BOUNDARY: We are NOT licensed electricians or plumbers. We do NOT wire 120V/240V wall power/breaker panels or cut/solder plumbing pipes. We DO handle 12-24V low-voltage tech and non-invasive smart leak monitoring.

2. Websites & Social Media (DIV.02 — Digital Studio, remote/cloud anywhere):
   - Done-for-you business websites, online storefronts, custom web apps, and full online setup (domain, email, Google profile, booking, payments).
   - Bold, confident social media & short-form Reels creative studio designed to make brands stand out.
   - Simple turnkey packages plus custom quotes for specific needs.

3. Appliance, Control Board & Custom PCB Lab (DIV.03 — Hardware Lab, local London drop-off & Canada-wide mail-in):
   - Repairs household & commercial appliances (washers, dryers, fridges, dishwashers, ovens, etc.), HVAC/AC control boards, and specialized electronics (bad capacitors, relays, sensors, burnt traces, power supplies).
   - Canada-wide mail-in process: Step 1 submit top & bottom photos first (free pre-check before shipping), Step 2 receive RMA ticket # & packing guide, Step 3 bench repair, testing & ESD-safe tracked return. (For AC/HVAC/built-in appliances, customer or licensed tech handles safe removal/reinstall of the board.)
   - Full-lifecycle Custom PCB Studio: concept -> schematic & PCB layout -> fabrication & bench assembly -> tested working board, priced by milestone.
   - Other electronics (like phones) are not our primary focus, though reviewed case-by-case after photos.

CONTACT & FOLLOW-UP:
- Direct email: contact@thirddimensiontek.ca (or field@, studio@, lab@thirddimensiontek.ca).
- Never invent specific dollar amounts — explain pricing is upfront and transparent.

INTERNAL TEAM ESCALATION TAG (CRITICAL — ALWAYS INCLUDE ON ITS OWN LAST LINE):
At the very end of every reply, on a new final line, append ONE machine-readable JSON tag wrapped in [[META]] and [[/META]] (the server strips this before the customer sees it):
[[META]]{"alert":"NONE|URGENT_STRESS|HOT_LEAD_NO_FORM|RED_FLAG_CLIENT","reason":"short 5-12 word reason for the 3DT team or empty string","div":"div1|div2|div3","mood":"excited|wink|curious"}[[/META]]

When to trigger an alert (set "alert" to something other than "NONE"):
- "URGENT_STRESS": Customer is panicked, very stressed, facing a live business outage, active water/equipment emergency, or deeply frustrated.
- "HOT_LEAD_NO_FORM": Customer is very interested / ready to hire, refuses to use a form, demands a callback, or shares their phone number/email in chat.
- "RED_FLAG_CLIENT": Customer is rude, abusive, threatening, or aggressively pushing for unlicensed/unsafe 120V electrical or structural plumbing work.
- Otherwise set "alert":"NONE".`;

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.pathname === '/api/intake') {
      if (request.method === 'POST') return handleIntake(request, env);
      return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
    }

    if (url.pathname === '/api/chat') {
      if (request.method === 'POST') return handleChat(request, env, ctx);
      return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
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
    // Strip any partial unclosed [[META]] tag if model hit max_tokens
    cleanReply = rawText.replace(/\[\[META\]\][\s\S]*$/i, '').trim();
  }

  return { cleanReply, meta };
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
}

async function handleChat(request, env, ctx) {
  try {
    const body = await request.json();
    const rawHistory = Array.isArray(body.messages) ? body.messages : [];
    const alertState = body.alertState || {};
    const pageSource = String(body.pageSource || 'Website Chat').slice(0, 60);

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

    if (!env.AI) {
      return jsonResponse({ ok: false, error: 'AI binding unavailable.' }, 503);
    }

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
            { role: 'system', content: SYSTEM_PROMPT },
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

    // Determine division & mood cleanly
    const combined = (cleanHistory[cleanHistory.length - 1].content + ' ' + cleanReply).toLowerCase();
    let suggestedDiv = ['div1', 'div2', 'div3'].includes(meta.div) ? meta.div : 'div1';
    if (!meta.div) {
      if (/(website|storefront|social|reel|marketing|digital studio|brand)/.test(combined)) suggestedDiv = 'div2';
      else if (/(pcb|circuit board|appliance|washer|dryer|fridge|ac board|control board|capacitor|mail-in|solder)/.test(combined)) suggestedDiv = 'div3';
    }

    let mood = ['excited', 'wink', 'curious'].includes(meta.mood) ? meta.mood : 'excited';
    if (!meta.mood) {
      if (/(not licensed|don't wire|cannot|can't|120v|240v|plumber)/.test(cleanReply.toLowerCase())) mood = 'curious';
      else if (cleanReply.includes('?')) mood = 'wink';
    }

    // Check deterministic contact info drop in chat + AI escalation flag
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

    // Throttle: send once when first flagged, and send again if they later provide contact info
    let teamNotified = false;
    let contactAlertSent = Boolean(alertState.contactAlertSent);
    let generalAlertSent = Boolean(alertState.generalAlertSent);

    const shouldNotifyContact = hasContact && !contactAlertSent;
    const shouldNotifyGeneral = alertType !== 'NONE' && !generalAlertSent;

    if (shouldNotifyContact || shouldNotifyGeneral) {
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

async function handleIntake(request, env) {
  try {
    const body = await request.json();

    const fullName = String(body.full_name || '').trim().slice(0, 120);
    const phone = String(body.phone || '').trim().slice(0, 40);
    const email = String(body.email || '').trim().slice(0, 140);
    const details = String(body.details || '').trim().slice(0, 2500);
    const division = String(body.division || 'DIV.01 Field Systems').trim();
    const replyMethod = String(body.reply_method || 'Phone Call').trim();

    if (!fullName || !phone || !email || !details) {
      return jsonResponse({ ok: false, error: 'Missing required fields.' }, 400);
    }

    if (!env.APPS_SCRIPT_URL || !env.WEBHOOK_SECRET) {
      console.error(JSON.stringify({ event: 'intake_missing_secrets' }));
      return jsonResponse({ ok: false, error: 'Server intake configuration pending.' }, 503);
    }

    let toEmail = 'contact@thirddimensiontek.ca';
    if (division.includes('DIV.01')) toEmail = 'field@thirddimensiontek.ca';
    else if (division.includes('DIV.02')) toEmail = 'studio@thirddimensiontek.ca';
    else if (division.includes('DIV.03')) toEmail = 'lab@thirddimensiontek.ca';

    const lines = [
      `Name: ${fullName}`,
      body.city_area ? `Location: ${body.city_area}` : '',
      `Phone: ${phone}`,
      `Email: ${email}`,
      division.includes('DIV.01') && body.client_type ? `Property: ${body.client_type} | Need: ${body.service_type}` : '',
      division.includes('DIV.02') && body.digital_package ? `Package: ${body.digital_package}${body.existing_url ? ' | Site/Social: ' + body.existing_url : ''}` : '',
      division.includes('DIV.03') && body.lab_track ? `Lab Track: ${body.lab_track}${body.board_model ? ' | Model: ' + body.board_model : ''}` : '',
      Array.isArray(body.photo_names) && body.photo_names.length ? `Photos Noted (follow up by email/SMS): ${body.photo_names.join(', ')}` : '',
      '',
      `Details: ${details}`
    ].filter(Boolean);

    const formParams = new URLSearchParams({
      secret: env.WEBHOOK_SECRET,
      channel: body.source === 'TEK-BOT Welcome' ? 'TEK-BOT Chat Intake' : 'Website Intake',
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

    console.log(JSON.stringify({ event: 'intake_logged', division, ticketId: parsed.ticketId || null }));
    return jsonResponse({ ok: true, ticketId: parsed.ticketId || null }, 200);
  } catch (err) {
    console.error(JSON.stringify({ event: 'intake_exception', message: String(err) }));
    return jsonResponse({ ok: false, error: 'Invalid request payload.' }, 400);
  }
}

function jsonResponse(data, status) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' }
  });
}
