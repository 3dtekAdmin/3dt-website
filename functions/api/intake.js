/**
 * Cloudflare Pages Function: POST /api/intake
 * -------------------------------------------
 * Keeps your Apps Script webhook URL and SHARED_SECRET strictly server-side
 * (never exposed in browser HTML/JS) and routes every website submission
 * directly into your 3DT Request Log Google Sheet + Gmail division aliases.
 *
 * Set these 2 encrypted Environment Variables in Cloudflare Pages:
 *   APPS_SCRIPT_URL = https://script.google.com/macros/s/.../exec
 *   WEBHOOK_SECRET  = <your exact SHARED_SECRET from google_apps_script_logger.js>
 */

export async function onRequestPost(context) {
  try {
    const { request, env } = context;
    const body = await request.json();

    // Basic input validation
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
      return jsonResponse({ ok: false, error: 'Server intake configuration pending.' }, 503);
    }

    // Route to matching division Gmail alias
    let toEmail = 'contact@thirddimensiontek.ca';
    if (division.includes('DIV.01')) toEmail = 'field@thirddimensiontek.ca';
    else if (division.includes('DIV.02')) toEmail = 'studio@thirddimensiontek.ca';
    else if (division.includes('DIV.03')) toEmail = 'lab@thirddimensiontek.ca';

    // Assemble clean structured summary for Sheet & Gmail ticket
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
      channel: 'Website Intake',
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
      return jsonResponse({ ok: false, error: parsed.error || 'Upstream logger rejected request.' }, 502);
    }

    return jsonResponse({ ok: true, ticketId: parsed.ticketId || null }, 200);
  } catch (err) {
    return jsonResponse({ ok: false, error: 'Invalid request payload.' }, 400);
  }
}

function jsonResponse(data, status) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' }
  });
}
