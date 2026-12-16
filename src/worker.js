/**
 * Third Dimension Tek — Cloudflare Worker
 * ---------------------------------------
 * Routes:
 *   POST /api/intake -> Securely logs website requests to Google Sheets + Gmail division aliases
 *   POST /api/chat   -> Live AI Service Assistant powered by Cloudflare Workers AI (free tier, keyless)
 *   GET  /*          -> Static website assets from ./public
 */

const SYSTEM_PROMPT = `You are TEK-BOT, the warm, friendly, witty, plain-English helper for Third Dimension Tek (thirddimensiontek.ca / 3dtek.ca), based in London, Ontario, Canada.

YOUR PERSONALITY:
- Talk like a helpful, cheerful human tech friend — zero intimidating tech jargon unless the user asks technical questions.
- Keep answers concise (2 to 4 short sentences max), clear, and encouraging.
- Ask a smart clarifying question when needed (for example, if someone asks about lights, ask if it's 12-24V low-voltage/smart lighting or standard 120V wall wiring; if they mention a broken appliance, ask what appliance/symptom it is).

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
   - Phone/battery note: Main focus is appliances, control boards, specialized electronics & custom PCBs, though other electronics can be reviewed case-by-case after photos.

CONTACT & FOLLOW-UP:
- Standard inquiries are logged through the site form (or upcoming 519 phone IVR) so a specialist reviews the details first and replies via the customer's choice of Phone Call, Text Message, or Email.
- Direct email: contact@thirddimensiontek.ca (or field@, studio@, lab@thirddimensiontek.ca).
- Never invent specific dollar prices — say pricing is clear and upfront (flat-rate checkup / milestone / free photo pre-check) and invite them to submit a quick request.

Always end naturally by letting them know if we can do it and inviting them to share one more detail or click the quick request button.`;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/api/intake') {
      if (request.method === 'POST') return handleIntake(request, env);
      return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
    }

    if (url.pathname === '/api/chat') {
      if (request.method === 'POST') return handleChat(request, env);
      return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
    }

    return env.ASSETS.fetch(request);
  }
};

async function handleChat(request, env) {
  try {
    const body = await request.json();
    const rawHistory = Array.isArray(body.messages) ? body.messages : [];

    // Sanitize and cap conversation history (max 8 recent turns, max 600 chars per message)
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

    let replyText = '';
    let lastErr = '';

    for (const model of models) {
      try {
        const aiResponse = await env.AI.run(model, {
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            ...cleanHistory
          ],
          temperature: 0.65,
          max_tokens: 280
        });

        replyText = String(
          aiResponse?.response ||
          aiResponse?.choices?.[0]?.message?.content ||
          ''
        ).trim();

        if (replyText) break;
      } catch (modelErr) {
        lastErr = String(modelErr);
        console.error(JSON.stringify({ event: 'chat_model_error', model, message: lastErr }));
      }
    }

    if (!replyText) {
      return jsonResponse({ ok: false, error: 'Assistant temporarily unavailable.', detail: lastErr.slice(0, 180) }, 502);
    }

    const combined = (cleanHistory[cleanHistory.length - 1].content + ' ' + replyText).toLowerCase();
    let suggestedDiv = 'div1';
    if (/(website|storefront|social|reel|marketing|digital studio|brand)/.test(combined)) {
      suggestedDiv = 'div2';
    } else if (/(pcb|circuit board|appliance|washer|dryer|fridge|ac board|control board|capacitor|mail-in|solder)/.test(combined)) {
      suggestedDiv = 'div3';
    }

    let mood = 'excited';
    if (/(not licensed|don't wire|cannot|can't|120v|240v|plumber)/.test(replyText.toLowerCase())) {
      mood = 'curious';
    } else if (replyText.includes('?')) {
      mood = 'wink';
    }

    console.log(JSON.stringify({ event: 'chat_reply', suggestedDiv, mood, turns: cleanHistory.length }));
    return jsonResponse({ ok: true, reply: replyText, mood, suggestedDiv }, 200);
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
