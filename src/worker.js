/**
 * Third Dimension Tek — Cloudflare Worker (Static Assets + /api/intake)
 * ---------------------------------------------------------------------
 * Keeps APPS_SCRIPT_URL and WEBHOOK_SECRET strictly server-side inside
 * Cloudflare encrypted secrets and routes website requests directly to your
 * 3DT Request Log Google Sheet + Gmail division aliases.
 */

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/api/intake') {
      if (request.method === 'POST') {
        return handleIntake(request, env);
      }
      return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
    }

    // Serve static website files from ./public
    return env.ASSETS.fetch(request);
  }
};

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
