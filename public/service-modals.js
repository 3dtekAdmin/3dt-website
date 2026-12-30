/**
 * Third Dimension Tek — Interactive Service Detail Pop-ups & Diagrams (v4.12.0)
 * -----------------------------------------------------------------------------
 * Clicking any service card on thirddimensiontek.ca opens a clear, visual
 * popup with a custom SVG diagram, plain-English breakdown, price/turnaround,
 * and a direct call to action into our intake form or Web Studio.
 * Strict CSP: zero inline event handlers, zero restricted PEO words.
 */
(() => {
  const STUDIO_URL = 'https://studio.thirddimensiontek.ca';

  const DIAGRAMS = {
    'field-checkup': `
      <svg viewBox="0 0 640 165" class="svc-svg" role="img" aria-label="On-site checkup process: Test, Pinpoint, Fix Plan">
        <defs><linearGradient id="g-c1" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#00D4FF"/><stop offset="100%" stop-color="#38BDF8"/></linearGradient></defs>
        <rect x="20" y="34" width="160" height="96" rx="12" fill="#0B1320" stroke="#00D4FF" stroke-width="2"/>
        <text x="100" y="64" text-anchor="middle" fill="#00D4FF" font-size="11" font-weight="700" font-family="monospace">STEP 1</text>
        <text x="100" y="88" text-anchor="middle" fill="#F8FAFC" font-size="14" font-weight="700">We Visit &amp; Test</text>
        <text x="100" y="109" text-anchor="middle" fill="#94A3B8" font-size="11">Wi-Fi · Routers · Gear</text>
        <path d="M188 82 L228 82" stroke="url(#g-c1)" stroke-width="3" marker-end="url(#arrC)"/>
        <rect x="240" y="34" width="160" height="96" rx="12" fill="#0B1320" stroke="#00D4FF" stroke-width="2"/>
        <text x="320" y="64" text-anchor="middle" fill="#00D4FF" font-size="11" font-weight="700" font-family="monospace">STEP 2</text>
        <text x="320" y="88" text-anchor="middle" fill="#F8FAFC" font-size="14" font-weight="700">Find Root Cause</text>
        <text x="320" y="109" text-anchor="middle" fill="#94A3B8" font-size="11">No Guessing or Upsells</text>
        <path d="M408 82 L448 82" stroke="url(#g-c1)" stroke-width="3"/>
        <rect x="460" y="34" width="160" height="96" rx="12" fill="#0B1320" stroke="#10B981" stroke-width="2"/>
        <text x="540" y="64" text-anchor="middle" fill="#34D399" font-size="11" font-weight="700" font-family="monospace">STEP 3</text>
        <text x="540" y="88" text-anchor="middle" fill="#F8FAFC" font-size="14" font-weight="700">Clear Fix Plan</text>
        <text x="540" y="109" text-anchor="middle" fill="#94A3B8" font-size="11">Fee Credited to Install</text>
      </svg>`,

    'field-wifi-leak': `
      <svg viewBox="0 0 640 165" class="svc-svg" role="img" aria-label="Mesh Wi-Fi halfway placement rule and smart water leak phone alert">
        <rect x="20" y="22" width="286" height="122" rx="12" fill="#0B1320" stroke="#00D4FF" stroke-width="1.8"/>
        <text x="163" y="44" text-anchor="middle" fill="#00D4FF" font-size="10.5" font-weight="700" font-family="monospace">MESH WI-FI HALFWAY RULE</text>
        <circle cx="72" cy="92" r="18" fill="rgba(0,212,255,0.18)" stroke="#00D4FF" stroke-width="2"/>
        <text x="72" y="96" text-anchor="middle" fill="#F8FAFC" font-size="10" font-weight="700">MODEM</text>
        <line x1="94" y1="92" x2="142" y2="92" stroke="#10B981" stroke-width="3" stroke-dasharray="5 3"/>
        <circle cx="163" cy="92" r="20" fill="rgba(16,185,129,0.2)" stroke="#10B981" stroke-width="2"/>
        <text x="163" y="90" text-anchor="middle" fill="#F8FAFC" font-size="9.5" font-weight="700">NODE</text>
        <text x="163" y="102" text-anchor="middle" fill="#6EE7B7" font-size="8.5">Strong</text>
        <line x1="186" y1="92" x2="232" y2="92" stroke="#00D4FF" stroke-width="3" stroke-dasharray="5 3"/>
        <rect x="236" y="76" width="52" height="32" rx="6" fill="rgba(0,212,255,0.12)" stroke="#38BDF8"/>
        <text x="262" y="96" text-anchor="middle" fill="#F8FAFC" font-size="9">Basement</text>
        <text x="163" y="132" text-anchor="middle" fill="#94A3B8" font-size="10">Fast roaming · Zero dead zones</text>

        <rect x="334" y="22" width="286" height="122" rx="12" fill="#0B1320" stroke="#38BDF8" stroke-width="1.8"/>
        <text x="477" y="44" text-anchor="middle" fill="#38BDF8" font-size="10.5" font-weight="700" font-family="monospace">WATER LEAK ALERT FLOW</text>
        <rect x="356" y="70" width="70" height="44" rx="8" fill="rgba(0,212,255,0.14)" stroke="#00D4FF"/>
        <text x="391" y="90" text-anchor="middle" fill="#F8FAFC" font-size="10" font-weight="700">Sensor</text>
        <text x="391" y="103" text-anchor="middle" fill="#94A3B8" font-size="8.5">Sink/Sump</text>
        <line x1="430" y1="92" x2="458" y2="92" stroke="#F59E0B" stroke-width="2.5"/>
        <rect x="462" y="70" width="58" height="44" rx="8" fill="rgba(245,158,11,0.15)" stroke="#F59E0B"/>
        <text x="491" y="96" text-anchor="middle" fill="#FDE68A" font-size="10" font-weight="700">Hub</text>
        <line x1="524" y1="92" x2="546" y2="92" stroke="#10B981" stroke-width="2.5"/>
        <rect x="550" y="64" width="50" height="56" rx="8" fill="rgba(16,185,129,0.16)" stroke="#10B981"/>
        <text x="575" y="90" text-anchor="middle" fill="#F8FAFC" font-size="9.5" font-weight="700">Phone</text>
        <text x="575" y="103" text-anchor="middle" fill="#6EE7B7" font-size="8.5">Alert!</text>
        <text x="477" y="132" text-anchor="middle" fill="#94A3B8" font-size="10">Non-invasive · No pipe cutting</text>
      </svg>`,

    'field-poe-cameras': `
      <svg viewBox="0 0 640 165" class="svc-svg" role="img" aria-label="Local PoE camera network diagram with $0 monthly fees">
        <rect x="20" y="24" width="128" height="50" rx="10" fill="#0B1320" stroke="#00D4FF" stroke-width="1.8"/>
        <text x="84" y="47" text-anchor="middle" fill="#F8FAFC" font-size="11.5" font-weight="700">4K PoE Cam 1</text>
        <text x="84" y="63" text-anchor="middle" fill="#94A3B8" font-size="9.5">Power + Video</text>
        <rect x="20" y="92" width="128" height="50" rx="10" fill="#0B1320" stroke="#00D4FF" stroke-width="1.8"/>
        <text x="84" y="115" text-anchor="middle" fill="#F8FAFC" font-size="11.5" font-weight="700">4K PoE Cam 2+</text>
        <text x="84" y="131" text-anchor="middle" fill="#94A3B8" font-size="9.5">Single Cat6 Wire</text>
        <path d="M148 49 L235 83 M148 117 L235 83" stroke="#00D4FF" stroke-width="2.5"/>
        <rect x="235" y="44" width="160" height="78" rx="12" fill="#0B1320" stroke="#10B981" stroke-width="2"/>
        <text x="315" y="72" text-anchor="middle" fill="#34D399" font-size="10.5" font-weight="700" font-family="monospace">YOUR LOCAL NVR</text>
        <text x="315" y="92" text-anchor="middle" fill="#F8FAFC" font-size="13" font-weight="700">Private Hard Drive</text>
        <text x="315" y="110" text-anchor="middle" fill="#6EE7B7" font-size="10">$0/mo Cloud Ransom</text>
        <line x1="395" y1="83" x2="455" y2="83" stroke="#10B981" stroke-width="2.5"/>
        <rect x="455" y="44" width="165" height="78" rx="12" fill="#0B1320" stroke="#6366F1" stroke-width="2"/>
        <text x="537" y="72" text-anchor="middle" fill="#818CF8" font-size="10.5" font-weight="700" font-family="monospace">ENCRYPTED VIEW</text>
        <text x="537" y="92" text-anchor="middle" fill="#F8FAFC" font-size="13" font-weight="700">Phone &amp; Desktop</text>
        <text x="537" y="110" text-anchor="middle" fill="#94A3B8" font-size="10">Check Live Anywhere</text>
      </svg>`,

    'cyber-audit': `
      <svg viewBox="0 0 640 165" class="svc-svg" role="img" aria-label="Vulnerability audit flow inspecting network, devices, and email to build a ranked fix checklist">
        <rect x="18" y="30" width="142" height="104" rx="11" fill="#0B1320" stroke="#00D4FF" stroke-width="2"/>
        <text x="89" y="56" text-anchor="middle" fill="#00D4FF" font-size="10" font-weight="700" font-family="monospace">1. NETWORK</text>
        <text x="89" y="78" text-anchor="middle" fill="#F8FAFC" font-size="12.5" font-weight="700">Router &amp; Wi-Fi</text>
        <text x="89" y="98" text-anchor="middle" fill="#94A3B8" font-size="9.5">Open ports · Defaults</text>
        <text x="89" y="114" text-anchor="middle" fill="#94A3B8" font-size="9.5">Guest vs. POS split</text>

        <rect x="174" y="30" width="142" height="104" rx="11" fill="#0B1320" stroke="#6366F1" stroke-width="2"/>
        <text x="245" y="56" text-anchor="middle" fill="#818CF8" font-size="10" font-weight="700" font-family="monospace">2. SYSTEMS</text>
        <text x="245" y="78" text-anchor="middle" fill="#F8FAFC" font-size="12.5" font-weight="700">PCs &amp; Backups</text>
        <text x="245" y="98" text-anchor="middle" fill="#94A3B8" font-size="9.5">Patches · Malware</text>
        <text x="245" y="114" text-anchor="middle" fill="#94A3B8" font-size="9.5">2FA · 3-2-1 Backups</text>

        <rect x="330" y="30" width="142" height="104" rx="11" fill="#0B1320" stroke="#F59E0B" stroke-width="2"/>
        <text x="401" y="56" text-anchor="middle" fill="#F59E0B" font-size="10" font-weight="700" font-family="monospace">3. DATA &amp; MAIL</text>
        <text x="401" y="78" text-anchor="middle" fill="#F8FAFC" font-size="12.5" font-weight="700">Web &amp; Email</text>
        <text x="401" y="98" text-anchor="middle" fill="#94A3B8" font-size="9.5">HTTPS · Headers</text>
        <text x="401" y="114" text-anchor="middle" fill="#94A3B8" font-size="9.5">SPF / DKIM / DMARC</text>

        <path d="M476 82 L494 82" stroke="#10B981" stroke-width="3"/>
        <rect x="498" y="30" width="124" height="104" rx="11" fill="rgba(16,185,129,0.12)" stroke="#10B981" stroke-width="2"/>
        <text x="560" y="58" text-anchor="middle" fill="#34D399" font-size="10" font-weight="700" font-family="monospace">YOU GET</text>
        <text x="560" y="80" text-anchor="middle" fill="#F8FAFC" font-size="12.5" font-weight="700">Ranked Fix</text>
        <text x="560" y="97" text-anchor="middle" fill="#F8FAFC" font-size="12.5" font-weight="700">Checklist</text>
        <text x="560" y="117" text-anchor="middle" fill="#6EE7B7" font-size="9.5">Plain English</text>
      </svg>`,

    'cyber-hardening': `
      <svg viewBox="0 0 640 165" class="svc-svg" role="img" aria-label="Layered network hardening shield diagram isolating Guest Wi-Fi, Staff, and POS">
        <rect x="20" y="28" width="118" height="108" rx="12" fill="rgba(239,68,68,0.12)" stroke="#EF4444" stroke-width="2"/>
        <text x="79" y="64" text-anchor="middle" fill="#FCA5A5" font-size="10" font-weight="700" font-family="monospace">THREATS</text>
        <text x="79" y="86" text-anchor="middle" fill="#F8FAFC" font-size="12" font-weight="700">Phishing</text>
        <text x="79" y="104" text-anchor="middle" fill="#F8FAFC" font-size="12" font-weight="700">Ransomware</text>
        <text x="79" y="122" text-anchor="middle" fill="#FCA5A5" font-size="9.5">Blocked Early</text>

        <line x1="142" y1="82" x2="176" y2="82" stroke="#EF4444" stroke-width="3" stroke-dasharray="4 3"/>

        <rect x="180" y="18" width="136" height="128" rx="14" fill="rgba(0,212,255,0.12)" stroke="#00D4FF" stroke-width="2.4"/>
        <text x="248" y="48" text-anchor="middle" fill="#00D4FF" font-size="10" font-weight="700" font-family="monospace">FIREWALL + DNS</text>
        <text x="248" y="72" text-anchor="middle" fill="#F8FAFC" font-size="12.5" font-weight="700">Hardened</text>
        <text x="248" y="90" text-anchor="middle" fill="#F8FAFC" font-size="12.5" font-weight="700">Gateway</text>
        <text x="248" y="114" text-anchor="middle" fill="#67E8F9" font-size="9.5">Threat Filtering</text>
        <text x="248" y="129" text-anchor="middle" fill="#67E8F9" font-size="9.5">Latest Firmware</text>

        <path d="M320 48 L368 48 M320 82 L368 82 M320 116 L368 116" stroke="#10B981" stroke-width="2"/>
        <rect x="372" y="24" width="134" height="36" rx="8" fill="#0B1320" stroke="#F59E0B" stroke-width="1.6"/>
        <text x="439" y="46" text-anchor="middle" fill="#FDE68A" font-size="11" font-weight="700">Guest Wi-Fi (Isolated)</text>
        <rect x="372" y="64" width="134" height="36" rx="8" fill="#0B1320" stroke="#00D4FF" stroke-width="1.6"/>
        <text x="439" y="86" text-anchor="middle" fill="#F8FAFC" font-size="11" font-weight="700">Staff PCs + 2FA</text>
        <rect x="372" y="104" width="134" height="36" rx="8" fill="#0B1320" stroke="#10B981" stroke-width="1.6"/>
        <text x="439" y="126" text-anchor="middle" fill="#6EE7B7" font-size="11" font-weight="700">POS / Payment VLAN</text>

        <rect x="520" y="34" width="102" height="96" rx="11" fill="rgba(99,102,241,0.14)" stroke="#6366F1" stroke-width="2"/>
        <text x="571" y="64" text-anchor="middle" fill="#818CF8" font-size="9.5" font-weight="700" font-family="monospace">SAFETY NET</text>
        <text x="571" y="86" text-anchor="middle" fill="#F8FAFC" font-size="12" font-weight="700">3-2-1</text>
        <text x="571" y="104" text-anchor="middle" fill="#F8FAFC" font-size="12" font-weight="700">Backups</text>
      </svg>`,

    'web-launch': `
      <svg viewBox="0 0 640 165" class="svc-svg" role="img" aria-label="Business website launch pipeline from design to live leads in 2 to 5 days">
        <rect x="20" y="34" width="134" height="96" rx="11" fill="#0B1320" stroke="#6366F1" stroke-width="2"/>
        <text x="87" y="62" text-anchor="middle" fill="#818CF8" font-size="10" font-weight="700" font-family="monospace">DAY 1</text>
        <text x="87" y="84" text-anchor="middle" fill="#F8FAFC" font-size="13" font-weight="700">Brand &amp; Copy</text>
        <text x="87" y="104" text-anchor="middle" fill="#94A3B8" font-size="9.5">Studio Onboarding</text>
        <line x1="158" y1="82" x2="180" y2="82" stroke="#6366F1" stroke-width="3"/>
        <rect x="184" y="34" width="134" height="96" rx="11" fill="#0B1320" stroke="#6366F1" stroke-width="2"/>
        <text x="251" y="62" text-anchor="middle" fill="#818CF8" font-size="10" font-weight="700" font-family="monospace">DAYS 2–3</text>
        <text x="251" y="84" text-anchor="middle" fill="#F8FAFC" font-size="13" font-weight="700">Custom Build</text>
        <text x="251" y="104" text-anchor="middle" fill="#94A3B8" font-size="9.5">Mobile-First · Fast</text>
        <line x1="322" y1="82" x2="344" y2="82" stroke="#6366F1" stroke-width="3"/>
        <rect x="348" y="34" width="134" height="96" rx="11" fill="#0B1320" stroke="#00D4FF" stroke-width="2"/>
        <text x="415" y="62" text-anchor="middle" fill="#00D4FF" font-size="10" font-weight="700" font-family="monospace">DAY 4</text>
        <text x="415" y="84" text-anchor="middle" fill="#F8FAFC" font-size="13" font-weight="700">Forms &amp; DNS</text>
        <text x="415" y="104" text-anchor="middle" fill="#94A3B8" font-size="9.5">Email · Google Profile</text>
        <line x1="486" y1="82" x2="508" y2="82" stroke="#10B981" stroke-width="3"/>
        <rect x="512" y="34" width="108" height="96" rx="11" fill="rgba(16,185,129,0.12)" stroke="#10B981" stroke-width="2"/>
        <text x="566" y="62" text-anchor="middle" fill="#34D399" font-size="10" font-weight="700" font-family="monospace">LIVE</text>
        <text x="566" y="84" text-anchor="middle" fill="#F8FAFC" font-size="12.5" font-weight="700">100% Yours</text>
        <text x="566" y="104" text-anchor="middle" fill="#6EE7B7" font-size="9.5">Day 1 Owner</text>
      </svg>`,

    'web-store-socials': `
      <svg viewBox="0 0 640 165" class="svc-svg" role="img" aria-label="Online store connected with short-form Reels driving local sales">
        <rect x="20" y="30" width="166" height="104" rx="12" fill="#0B1320" stroke="#F59E0B" stroke-width="2"/>
        <text x="103" y="58" text-anchor="middle" fill="#F59E0B" font-size="10" font-weight="700" font-family="monospace">ATTENTION</text>
        <text x="103" y="82" text-anchor="middle" fill="#F8FAFC" font-size="13" font-weight="700">Reels &amp; Shorts</text>
        <text x="103" y="102" text-anchor="middle" fill="#94A3B8" font-size="9.5">TikTok · IG · YouTube</text>
        <text x="103" y="118" text-anchor="middle" fill="#FDE68A" font-size="9">Month-to-Month</text>
        <line x1="190" y1="82" x2="226" y2="82" stroke="#6366F1" stroke-width="3"/>
        <rect x="230" y="30" width="180" height="104" rx="12" fill="#0B1320" stroke="#6366F1" stroke-width="2.2"/>
        <text x="320" y="58" text-anchor="middle" fill="#818CF8" font-size="10" font-weight="700" font-family="monospace">CONVERSION</text>
        <text x="320" y="82" text-anchor="middle" fill="#F8FAFC" font-size="13" font-weight="700">Your Online Store</text>
        <text x="320" y="102" text-anchor="middle" fill="#94A3B8" font-size="9.5">Cart · Shipping · Mobile</text>
        <text x="320" y="118" text-anchor="middle" fill="#C7D2FE" font-size="9">Fast Cloudflare Edge</text>
        <line x1="414" y1="82" x2="450" y2="82" stroke="#10B981" stroke-width="3"/>
        <rect x="454" y="30" width="166" height="104" rx="12" fill="rgba(16,185,129,0.12)" stroke="#10B981" stroke-width="2"/>
        <text x="537" y="58" text-anchor="middle" fill="#34D399" font-size="10" font-weight="700" font-family="monospace">REVENUE</text>
        <text x="537" y="82" text-anchor="middle" fill="#F8FAFC" font-size="13" font-weight="700">Stripe Payouts</text>
        <text x="537" y="102" text-anchor="middle" fill="#94A3B8" font-size="9.5">Direct to Your Bank</text>
        <text x="537" y="118" text-anchor="middle" fill="#6EE7B7" font-size="9">No Middleman Lock-In</text>
      </svg>`,

    'web-custom': `
      <svg viewBox="0 0 640 165" class="svc-svg" role="img" aria-label="Custom modular tools and workflows built per milestone">
        <rect x="26" y="28" width="174" height="48" rx="9" fill="#0B1320" stroke="#6366F1" stroke-width="1.8"/>
        <text x="113" y="56" text-anchor="middle" fill="#F8FAFC" font-size="11.5" font-weight="700">Client Portals &amp; Forms</text>
        <rect x="26" y="88" width="174" height="48" rx="9" fill="#0B1320" stroke="#00D4FF" stroke-width="1.8"/>
        <text x="113" y="116" text-anchor="middle" fill="#F8FAFC" font-size="11.5" font-weight="700">AI Helpers &amp; Booking</text>
        <path d="M204 52 L252 82 M204 112 L252 82" stroke="#818CF8" stroke-width="2.5"/>
        <rect x="256" y="42" width="150" height="80" rx="12" fill="rgba(99,102,241,0.16)" stroke="#6366F1" stroke-width="2"/>
        <text x="331" y="76" text-anchor="middle" fill="#F8FAFC" font-size="13" font-weight="700">Built to Fit</text>
        <text x="331" y="96" text-anchor="middle" fill="#C7D2FE" font-size="10">Milestone Quotes</text>
        <line x1="410" y1="82" x2="448" y2="82" stroke="#10B981" stroke-width="2.5"/>
        <rect x="452" y="42" width="162" height="80" rx="12" fill="#0B1320" stroke="#10B981" stroke-width="2"/>
        <text x="533" y="76" text-anchor="middle" fill="#6EE7B7" font-size="12.5" font-weight="700">Saves Hours Weekly</text>
        <text x="533" y="96" text-anchor="middle" fill="#94A3B8" font-size="9.5">Rescues · Edits · More</text>
      </svg>`,

    'plan-edge-care': `
      <svg viewBox="0 0 640 165" class="svc-svg" role="img" aria-label="Edge Care and Hosting shield covering uptime, SSL, and updates">
        <rect x="30" y="34" width="176" height="96" rx="11" fill="#0B1320" stroke="#6366F1" stroke-width="2"/>
        <text x="118" y="64" text-anchor="middle" fill="#818CF8" font-size="10" font-weight="700" font-family="monospace">SPEED &amp; SECURITY</text>
        <text x="118" y="88" text-anchor="middle" fill="#F8FAFC" font-size="13" font-weight="700">Cloudflare Edge</text>
        <text x="118" y="108" text-anchor="middle" fill="#94A3B8" font-size="10">SSL · A+ Headers</text>
        <rect x="232" y="34" width="176" height="96" rx="11" fill="#0B1320" stroke="#00D4FF" stroke-width="2"/>
        <text x="320" y="64" text-anchor="middle" fill="#00D4FF" font-size="10" font-weight="700" font-family="monospace">MONITORING</text>
        <text x="320" y="88" text-anchor="middle" fill="#F8FAFC" font-size="13" font-weight="700">24/7 Uptime Watch</text>
        <text x="320" y="108" text-anchor="middle" fill="#94A3B8" font-size="10">DNS &amp; Email Support</text>
        <rect x="434" y="34" width="176" height="96" rx="11" fill="rgba(16,185,129,0.12)" stroke="#10B981" stroke-width="2"/>
        <text x="522" y="64" text-anchor="middle" fill="#34D399" font-size="10" font-weight="700" font-family="monospace">UPDATES</text>
        <text x="522" y="88" text-anchor="middle" fill="#F8FAFC" font-size="13" font-weight="700">2 Edits / Month</text>
        <text x="522" y="108" text-anchor="middle" fill="#6EE7B7" font-size="10">Save $289/yr Yearly</text>
      </svg>`,

    'plan-local-seo': `
      <svg viewBox="0 0 640 165" class="svc-svg" role="img" aria-label="Local SEO flywheel turning Google searches into phone calls and reviews">
        <rect x="22" y="34" width="136" height="96" rx="11" fill="#0B1320" stroke="#6366F1" stroke-width="2"/>
        <text x="90" y="68" text-anchor="middle" fill="#F8FAFC" font-size="12.5" font-weight="700">Google Profile</text>
        <text x="90" y="88" text-anchor="middle" fill="#94A3B8" font-size="9.5">Weekly Posts</text>
        <text x="90" y="106" text-anchor="middle" fill="#818CF8" font-size="9">Local Keywords</text>
        <line x1="162" y1="82" x2="184" y2="82" stroke="#00D4FF" stroke-width="3"/>
        <rect x="188" y="34" width="136" height="96" rx="11" fill="#0B1320" stroke="#00D4FF" stroke-width="2"/>
        <text x="256" y="68" text-anchor="middle" fill="#F8FAFC" font-size="12.5" font-weight="700">Map Pack Rank</text>
        <text x="256" y="88" text-anchor="middle" fill="#94A3B8" font-size="9.5">London, ON Buyers</text>
        <text x="256" y="106" text-anchor="middle" fill="#67E8F9" font-size="9">Edge Care Incl.</text>
        <line x1="328" y1="82" x2="350" y2="82" stroke="#10B981" stroke-width="3"/>
        <rect x="354" y="34" width="130" height="96" rx="11" fill="#0B1320" stroke="#10B981" stroke-width="2"/>
        <text x="419" y="68" text-anchor="middle" fill="#F8FAFC" font-size="12.5" font-weight="700">More Calls</text>
        <text x="419" y="88" text-anchor="middle" fill="#94A3B8" font-size="9.5">Monthly Report</text>
        <text x="419" y="106" text-anchor="middle" fill="#6EE7B7" font-size="9">4 Edits/mo</text>
        <line x1="488" y1="82" x2="508" y2="82" stroke="#F59E0B" stroke-width="3"/>
        <rect x="512" y="34" width="108" height="96" rx="11" fill="rgba(245,158,11,0.12)" stroke="#F59E0B" stroke-width="2"/>
        <text x="566" y="68" text-anchor="middle" fill="#FDE68A" font-size="12.5" font-weight="700">5-Star</text>
        <text x="566" y="86" text-anchor="middle" fill="#FDE68A" font-size="12.5" font-weight="700">Reviews</text>
        <text x="566" y="106" text-anchor="middle" fill="#94A3B8" font-size="9">1-Tap Link</text>
      </svg>`,

    'plan-full-mkt': `
      <svg viewBox="0 0 640 165" class="svc-svg" role="img" aria-label="Full marketing growth stack combining Local SEO, Reels, and paid ads">
        <rect x="26" y="24" width="180" height="116" rx="12" fill="#0B1320" stroke="#6366F1" stroke-width="2"/>
        <text x="116" y="54" text-anchor="middle" fill="#818CF8" font-size="10" font-weight="700" font-family="monospace">LAYER 1</text>
        <text x="116" y="78" text-anchor="middle" fill="#F8FAFC" font-size="13" font-weight="700">Care + Local SEO</text>
        <text x="116" y="100" text-anchor="middle" fill="#94A3B8" font-size="10">Rank &amp; Convert</text>
        <text x="116" y="120" text-anchor="middle" fill="#C7D2FE" font-size="9.5">Everything Included</text>
        <rect x="230" y="24" width="180" height="116" rx="12" fill="#0B1320" stroke="#F59E0B" stroke-width="2"/>
        <text x="320" y="54" text-anchor="middle" fill="#F59E0B" font-size="10" font-weight="700" font-family="monospace">LAYER 2</text>
        <text x="320" y="78" text-anchor="middle" fill="#F8FAFC" font-size="13" font-weight="700">Monthly Reels</text>
        <text x="320" y="100" text-anchor="middle" fill="#94A3B8" font-size="10">Scroll-Stopping Video</text>
        <text x="320" y="120" text-anchor="middle" fill="#FDE68A" font-size="9.5">Build Local Trust</text>
        <rect x="434" y="24" width="180" height="116" rx="12" fill="rgba(16,185,129,0.12)" stroke="#10B981" stroke-width="2"/>
        <text x="524" y="54" text-anchor="middle" fill="#34D399" font-size="10" font-weight="700" font-family="monospace">LAYER 3</text>
        <text x="524" y="78" text-anchor="middle" fill="#F8FAFC" font-size="13" font-weight="700">Meta &amp; Google Ads</text>
        <text x="524" y="100" text-anchor="middle" fill="#94A3B8" font-size="10">Ad Spend Direct</text>
        <text x="524" y="120" text-anchor="middle" fill="#6EE7B7" font-size="9.5">Save $1,289/yr Yearly</text>
      </svg>`,

    'lab-precheck': `
      <svg viewBox="0 0 640 165" class="svc-svg" role="img" aria-label="Free photo pre-check workflow before shipping or drop-off">
        <rect x="26" y="34" width="166" height="96" rx="11" fill="#0B1320" stroke="#F59E0B" stroke-width="2"/>
        <text x="109" y="64" text-anchor="middle" fill="#F59E0B" font-size="10" font-weight="700" font-family="monospace">1. SNAP PHOTOS</text>
        <text x="109" y="88" text-anchor="middle" fill="#F8FAFC" font-size="13" font-weight="700">Front &amp; Back</text>
        <text x="109" y="108" text-anchor="middle" fill="#94A3B8" font-size="9.5">+ Model Sticker</text>
        <line x1="196" y1="82" x2="230" y2="82" stroke="#F59E0B" stroke-width="3"/>
        <rect x="234" y="34" width="172" height="96" rx="11" fill="#0B1320" stroke="#F59E0B" stroke-width="2"/>
        <text x="320" y="64" text-anchor="middle" fill="#F59E0B" font-size="10" font-weight="700" font-family="monospace">2. BENCH REVIEW</text>
        <text x="320" y="88" text-anchor="middle" fill="#F8FAFC" font-size="13" font-weight="700">We Inspect Free</text>
        <text x="320" y="108" text-anchor="middle" fill="#94A3B8" font-size="9.5">Spotting Burnt Parts</text>
        <line x1="410" y1="82" x2="444" y2="82" stroke="#10B981" stroke-width="3"/>
        <rect x="448" y="34" width="166" height="96" rx="11" fill="rgba(16,185,129,0.12)" stroke="#10B981" stroke-width="2"/>
        <text x="531" y="64" text-anchor="middle" fill="#34D399" font-size="10" font-weight="700" font-family="monospace">3. GREEN LIGHT</text>
        <text x="531" y="88" text-anchor="middle" fill="#F8FAFC" font-size="13" font-weight="700">$0 Before Shipping</text>
        <text x="531" y="108" text-anchor="middle" fill="#6EE7B7" font-size="9.5">Clear Estimate First</text>
      </svg>`,

    'lab-standard': `
      <svg viewBox="0 0 640 165" class="svc-svg" role="img" aria-label="Component-level repair saving hundreds over replacing the whole board or console">
        <rect x="24" y="30" width="180" height="104" rx="12" fill="rgba(239,68,68,0.1)" stroke="#EF4444" stroke-width="1.8"/>
        <text x="114" y="58" text-anchor="middle" fill="#FCA5A5" font-size="10" font-weight="700" font-family="monospace">THE OLD WAY</text>
        <text x="114" y="82" text-anchor="middle" fill="#F8FAFC" font-size="13" font-weight="700">Replace Whole Unit</text>
        <text x="114" y="106" text-anchor="middle" fill="#FCA5A5" font-size="12" font-weight="700">$500 – $1,000+</text>
        <text x="114" y="122" text-anchor="middle" fill="#94A3B8" font-size="9">E-Waste &amp; Wait Time</text>

        <text x="234" y="88" text-anchor="middle" fill="#94A3B8" font-size="16" font-weight="700">VS</text>

        <rect x="262" y="24" width="214" height="116" rx="12" fill="#0B1320" stroke="#F59E0B" stroke-width="2.2"/>
        <text x="369" y="54" text-anchor="middle" fill="#F59E0B" font-size="10" font-weight="700" font-family="monospace">3DT REPAIR LAB</text>
        <text x="369" y="78" text-anchor="middle" fill="#F8FAFC" font-size="13" font-weight="700">Fix the Failed Part</text>
        <text x="369" y="99" text-anchor="middle" fill="#FDE68A" font-size="10">HDMI Port · Relay · Cap · Trace</text>
        <text x="369" y="120" text-anchor="middle" fill="#6EE7B7" font-size="11" font-weight="700">Typical $95 – $199 CAD</text>

        <rect x="492" y="34" width="124" height="96" rx="11" fill="rgba(16,185,129,0.12)" stroke="#10B981" stroke-width="2"/>
        <text x="554" y="64" text-anchor="middle" fill="#34D399" font-size="10" font-weight="700" font-family="monospace">TESTED QC</text>
        <text x="554" y="88" text-anchor="middle" fill="#F8FAFC" font-size="13" font-weight="700">90-Day</text>
        <text x="554" y="106" text-anchor="middle" fill="#F8FAFC" font-size="13" font-weight="700">Warranty</text>
      </svg>`,

    'lab-complex': `
      <svg viewBox="0 0 640 165" class="svc-svg" role="img" aria-label="Complex multi-layer board diagnostics and precision micro-soldering workflow">
        <rect x="20" y="34" width="142" height="96" rx="11" fill="#0B1320" stroke="#F59E0B" stroke-width="2"/>
        <text x="91" y="64" text-anchor="middle" fill="#F59E0B" font-size="10" font-weight="700" font-family="monospace">INSPECT</text>
        <text x="91" y="88" text-anchor="middle" fill="#F8FAFC" font-size="12.5" font-weight="700">Scope &amp; ESR</text>
        <text x="91" y="108" text-anchor="middle" fill="#94A3B8" font-size="9.5">Power-Rail Mapping</text>
        <line x1="166" y1="82" x2="188" y2="82" stroke="#F59E0B" stroke-width="3"/>
        <rect x="192" y="34" width="142" height="96" rx="11" fill="#0B1320" stroke="#F59E0B" stroke-width="2"/>
        <text x="263" y="64" text-anchor="middle" fill="#F59E0B" font-size="10" font-weight="700" font-family="monospace">QUOTE</text>
        <text x="263" y="88" text-anchor="middle" fill="#F8FAFC" font-size="12.5" font-weight="700">Upfront Approval</text>
        <text x="263" y="108" text-anchor="middle" fill="#94A3B8" font-size="9.5">No Surprise Bills</text>
        <line x1="338" y1="82" x2="360" y2="82" stroke="#F59E0B" stroke-width="3"/>
        <rect x="364" y="34" width="142" height="96" rx="11" fill="#0B1320" stroke="#00D4FF" stroke-width="2"/>
        <text x="435" y="64" text-anchor="middle" fill="#00D4FF" font-size="10" font-weight="700" font-family="monospace">REBUILD</text>
        <text x="435" y="88" text-anchor="middle" fill="#F8FAFC" font-size="12.5" font-weight="700">Micro-Solder</text>
        <text x="435" y="108" text-anchor="middle" fill="#94A3B8" font-size="9.5">SMD · Multi-Layer</text>
        <line x1="510" y1="82" x2="528" y2="82" stroke="#10B981" stroke-width="3"/>
        <rect x="532" y="34" width="90" height="96" rx="11" fill="rgba(16,185,129,0.12)" stroke="#10B981" stroke-width="2"/>
        <text x="577" y="74" text-anchor="middle" fill="#6EE7B7" font-size="11.5" font-weight="700">ESD-Safe</text>
        <text x="577" y="92" text-anchor="middle" fill="#F8FAFC" font-size="11.5" font-weight="700">Return</text>
        <text x="577" y="111" text-anchor="middle" fill="#94A3B8" font-size="9">90d Warr.</text>
      </svg>`
  };

  const SERVICES = {
    'field-checkup': {
      div: 'div1',
      accent: 'cyan',
      badge: 'DIV.01 · FIELD SYSTEMS',
      title: 'Flat-Rate Tech & Network Checkup',
      price: '$89 – $119 CAD (+ HST)',
      turnaround: '2–5 business days (same-day visits)',
      summary: 'A straightforward on-site visit in London, ON to test your Wi-Fi, internet gear, cameras, or smart devices, pinpoint what is actually wrong, and give you a plain-English fix plan.',
      bullets: [
        'Full root-cause check of routers, cabling, Wi-Fi coverage & connected devices',
        'Written plain-English summary — zero jargon or pressure to buy branded gear',
        'Checkup fee is credited 100% toward any approved follow-up installation'
      ],
      note: 'Low-voltage (12–24V max) and networking only. No 120V/240V electrical wiring or cutting plumbing pipes.',
      cta: 'Book a Flat-Rate Checkup →',
      prefill: 'Interested in a Flat-Rate Tech & Network Checkup ($89–$119 CAD). Issue: '
    },
    'field-wifi-leak': {
      div: 'div1',
      accent: 'cyan',
      badge: 'DIV.01 · FIELD SYSTEMS',
      title: 'Wi-Fi Mesh, Leak Sensors & Move-In Bundles',
      price: 'Wi-Fi $129 · Leaks $149 · Bundle $329+ CAD',
      turnaround: 'Usually 1 visit (2–4 hours)',
      summary: 'Fix dead zones across basements, garages, and offices using proper node placement — plus non-invasive water leak sensors that ping your phone before small drips become floods.',
      bullets: [
        'Mesh Wi-Fi tuning with separate Staff & Guest networks for shops/offices',
        'Non-invasive smart water leak sensors under sinks, laundry & sump areas',
        'New Home Move-In Bundle combines Wi-Fi, smart doorbell/lock pairing & TV/office setup'
      ],
      note: 'Tested hardware is quoted transparently upfront (+ HST). No monthly monitoring contracts required.',
      cta: 'Request Wi-Fi / Leak Setup →',
      prefill: 'Interested in Wi-Fi Tuning / Leak Sensors / Move-In Bundle. Details: '
    },
    'field-poe-cameras': {
      div: 'div1',
      accent: 'cyan',
      badge: 'DIV.01 · FIELD SYSTEMS',
      title: 'Local PoE Cameras & Care Plans',
      price: 'Drops from $175 · Kits $1,699+ CAD',
      turnaround: '1–2 days on site',
      summary: 'Hardwired 4K Power-over-Ethernet security cameras that record privately on your own local NVR box — giving you clear footage on your phone with zero monthly cloud ransom fees.',
      bullets: [
        'Clean, labeled Cat6 cabling (power + video in one wire)',
        'Local NVR storage you own outright — $0/mo subscription',
        'Phone & desktop viewing setup with optional priority Care Plan'
      ],
      note: 'Strictly low-voltage PoE (12–48V telecom standard) — no 120V/240V electrical panel work.',
      cta: 'Quote PoE Cameras →',
      prefill: 'Interested in hardwired local PoE security cameras ($0/mo storage). # of cameras / property: '
    },
    'cyber-audit': {
      div: 'div1',
      accent: 'cyan',
      badge: 'DIV.01 · CYBER SECURITY',
      title: 'Small Business Security & Vulnerability Audit',
      price: 'From $398 CAD (+ HST)',
      turnaround: '2–4 business days',
      summary: 'A non-destructive, plain-English inspection of your business network, Wi-Fi, computers, email, and website so you know exactly where you are exposed before an attack happens.',
      bullets: [
        'Network & Wi-Fi review: firmware, open ports, weak defaults & Guest/POS isolation',
        'Systems & software review: patch gaps, malware checks, 2FA & 3-2-1 backup test',
        'Customer data & email checks: HTTPS security headers & SPF/DKIM/DMARC anti-spoofing',
        'Delivered with a prioritized, easy-to-follow Fix Checklist (zero scare tactics)'
      ],
      note: 'Passive, non-destructive audit by default under a signed authorization agreement. Active/invasive testing is only performed when requested in writing.',
      cta: 'Book Security Audit ($398+) →',
      prefill: 'Interested in a Small Business Cyber Security & Vulnerability Audit (from $398 CAD). Business / devices: '
    },
    'cyber-hardening': {
      div: 'div1',
      accent: 'cyan',
      badge: 'DIV.01 · FULL PROTECTION',
      title: 'Network Hardening & Threat Protection',
      price: 'From $698 CAD (+ HST)',
      turnaround: '3–5 business days',
      summary: 'Everything in the Security & Vulnerability Audit — plus hands-on lockdown of your router, firewall, Wi-Fi separation, accounts, and backups so threats are blocked automatically.',
      bullets: [
        'Complete Vulnerability Audit & Fix Checklist included',
        'Router/firewall lockdown + separate Guest, Staff & POS payment networks',
        '2-factor authentication (2FA) rollout & DNS phishing/malware threat blocking',
        'Verified 3-2-1 backup setup so ransomware cannot wipe your business'
      ],
      note: 'Written Network Access & Authorization Agreement signed before changes begin. No downtime guarantee for legacy equipment; backups verified first.',
      cta: 'Book Network Hardening ($698+) →',
      prefill: 'Interested in Network Hardening & Threat Protection (from $698 CAD). Business / setup: '
    },
    'web-launch': {
      div: 'div2',
      accent: 'indigo',
      badge: 'DIV.02 · DIGITAL STUDIO',
      title: 'Business Website Package',
      price: 'From $950 CAD (+ HST)',
      turnaround: '2–5 business days',
      summary: 'A fast, modern, mobile-friendly website built on Cloudflare Edge (zero slow WordPress plugins). You get full ownership of your domain, code, and accounts from Day 1.',
      bullets: [
        'Custom mobile-first design with clear brand colors & plain-English messaging',
        'Contact/intake forms, click-to-call & Google Business Profile setup',
        '$250 CAD Studio onboarding deposit credited 100% toward final site cost',
        'Ontario AODA-aware accessibility & A+ security headers included'
      ],
      note: 'You own 100% of everything Day 1 — no agency lock-in. Optional monthly Care/SEO plans available after launch.',
      cta: 'Request Website Launch →',
      studioBtn: true,
      prefill: 'Interested in the Business Website Package (from $950 CAD). Business name & goals: '
    },
    'web-store-socials': {
      div: 'div2',
      accent: 'indigo',
      badge: 'DIV.02 · DIGITAL STUDIO',
      title: 'Online Store & Bold Socials',
      price: 'From $2,200 · Reels $399/mo CAD',
      turnaround: '1–2 weeks for stores',
      summary: 'Sell products online smoothly with Stripe payouts straight to your bank, paired with bold short-form Reels and local campaigns to put real eyes on your business.',
      bullets: [
        'Complete mobile storefront with cart, checkout & shipping setup',
        'Short-form Reels/Shorts creative (month-to-month, zero 12-month lock-in)',
        'Google Business Profile & local search setup so nearby buyers find you',
        'Flexible split-payment milestones available'
      ],
      note: 'Direct ad spend stays on your own Meta/Google account. Cancel or pause monthly creative anytime.',
      cta: 'Start Store & Socials →',
      studioBtn: true,
      prefill: 'Interested in Online Store & Bold Socials (from $2,200 CAD / Reels $399/mo). Tell us what you sell: '
    },
    'web-custom': {
      div: 'div2',
      accent: 'indigo',
      badge: 'DIV.02 · DIGITAL STUDIO',
      title: 'Custom Apps & À La Carte',
      price: 'Custom Milestone Quote (CAD)',
      turnaround: 'Scoped per milestone',
      summary: 'Need a client portal, booking tool, interactive helper, logo kit, website rescue, or email migration? We scope exactly what you need with clear milestone pricing.',
      bullets: [
        'Custom web apps, internal dashboards & customer portals',
        'Automated forms, scheduling & lead-routing tools',
        'Standalone brand kits, Reels shoots, site rescues & email migrations'
      ],
      note: 'No bloated retainers — you only pay for the features you approve.',
      cta: 'Get a Custom Quote →',
      studioBtn: true,
      prefill: 'Interested in a Custom App / À La Carte upgrade. What we need: '
    },
    'plan-edge-care': {
      div: 'div2',
      accent: 'indigo',
      badge: 'DIV.02 · CARE PLAN',
      title: 'Edge Care & Hosting',
      price: '$99/mo · $899/yr (Save $289)',
      turnaround: 'Ongoing · Cancel Anytime',
      summary: 'Hands-off Cloudflare Edge hosting, uptime monitoring, SSL/security maintenance, and small content updates so your site stays fast, safe, and online.',
      bullets: [
        'Cloudflare Edge hosting, SSL certificates & A+ security headers',
        '24/7 uptime & security monitoring plus DNS/business email support',
        'Up to 2 photo, text, or promo updates per month'
      ],
      note: 'No long-term lock-in. Annual billing saves $289/yr (~25% off).',
      cta: 'Add Edge Care Plan →',
      studioBtn: true,
      prefill: 'Interested in Edge Care & Hosting ($99/mo or $899/yr). Website URL: '
    },
    'plan-local-seo': {
      div: 'div2',
      accent: 'indigo',
      badge: 'DIV.02 · GROWTH PLAN',
      title: 'Local SEO & Lead Growth',
      price: '$199/mo · $1,799/yr (Save $589)',
      turnaround: 'Ongoing · Cancel Anytime',
      summary: 'Everything in Edge Care plus active local Google visibility designed to bring steady London, ON phone calls and 5-star reviews every month.',
      bullets: [
        'Everything in Edge Care & Hosting included',
        'Google Business Profile tuning, weekly posts & local keyword updates',
        '1-tap review link + monthly plain-English lead report',
        'Up to 4 content or photo updates per month'
      ],
      note: 'No long-term lock-in. Annual billing saves $589/yr (~25% off).',
      cta: 'Start Local SEO & Growth →',
      studioBtn: true,
      prefill: 'Interested in Local SEO & Lead Growth ($199/mo or $1,799/yr). Business & area: '
    },
    'plan-full-mkt': {
      div: 'div2',
      accent: 'indigo',
      badge: 'DIV.02 · FULL LAUNCH',
      title: 'Full Marketing & Reels',
      price: '$399/mo · $3,499/yr (Save $1,289)',
      turnaround: 'Ongoing · Cancel Anytime',
      summary: 'Your complete online visibility engine: Edge Care hosting, Local SEO, monthly short-form Reels/Shorts creative, and local Meta/Google ad management.',
      bullets: [
        'Everything in Edge Care & Local SEO included',
        'Monthly short-form Reels / Shorts creative built to drive local calls',
        'Local Meta & Google ad campaign management (ad spend billed direct to you)'
      ],
      note: 'No long-term lock-in. Annual billing saves $1,289/yr (~27% off).',
      cta: 'Start Full Marketing →',
      studioBtn: true,
      prefill: 'Interested in Full Marketing & Reels ($399/mo or $3,499/yr). Business goals: '
    },
    'lab-precheck': {
      div: 'div3',
      accent: 'amber',
      badge: 'DIV.03 · REPAIR LAB',
      title: 'Free Photo Pre-Check',
      price: '$0 CAD · Free',
      turnaround: 'Usually same day',
      summary: 'Before paying a cent to ship or drive over, send sharp front & back photos of your board or port. We confirm visually whether it looks fixable and share a realistic estimate first.',
      bullets: [
        'Works for PS4/PS5/Xbox/Switch ports, furnace/AC, appliance & spa boards',
        'Honest thumbs-up/down before you spend money on shipping',
        'Includes simple ESD-safe packing instructions if you mail it in'
      ],
      note: 'For live 120V/240V furnace or appliance boards, a licensed HVAC/appliance technician must remove and reinstall the board.',
      cta: 'Send Free Photos Now →',
      prefill: 'Free Photo Pre-Check request. Device / appliance model & issue: '
    },
    'lab-standard': {
      div: 'div3',
      accent: 'amber',
      badge: 'DIV.03 · REPAIR LAB',
      title: 'Ports & Standard Board Repair',
      price: 'Typical: $95 – $199 CAD (+ HST)',
      turnaround: '2–5 business days once received',
      summary: 'Why pay $500–$1,000 for a whole replacement? Most dead consoles, washers, furnaces, and spa packs only need one failed HDMI port, relay, capacitor, or burnt trace replaced.',
      bullets: [
        'Console HDMI & USB-C charging port replacements (PS4, PS5, Xbox, Switch)',
        'Appliance, furnace/AC, and pool/spa control board relays, caps & trace repair',
        '90-Day Soldering & Repair Warranty + ESD-safe bench testing included',
        'Local London, ON drop-off or tracked Canada-wide mail-in'
      ],
      note: 'Bench check fee is waived when you approve the repair. Exact quote confirmed before soldering begins.',
      cta: 'Start Standard Repair →',
      prefill: 'Interested in port or standard control board repair ($95–$199 CAD typical). Device / symptom: '
    },
    'lab-complex': {
      div: 'div3',
      accent: 'amber',
      badge: 'DIV.03 · REPAIR LAB',
      title: 'Complex & Industrial Bench Repair',
      price: 'Typical: $199 – $299+ CAD (+ HST)',
      turnaround: '3–7 business days (parts permitting)',
      summary: 'Deep component-level troubleshooting for multi-layer boards, heavy power supplies, audio amps, liquid-damaged traces, or specialty commercial control modules.',
      bullets: [
        'SMD micro-soldering, torn pad reconstruction & power-rail diagnostics',
        'Commercial appliances, AV amplifiers, treadmills & niche control electronics',
        'Written quote approved before any parts are ordered or soldered',
        '90-Day Workmanship Warranty on completed repairs'
      ],
      note: 'Uncommon replacement chips/parts may affect lead time — we keep you updated every step.',
      cta: 'Request Complex Quote →',
      prefill: 'Interested in Complex / Industrial Bench Repair. Board/device model & issue: '
    }
  };

  let modalEl = null;

  function ensureModal() {
    if (modalEl) return modalEl;
    modalEl = document.createElement('div');
    modalEl.id = 'svcDetailModal';
    modalEl.className = 'svc-modal-backdrop';
    modalEl.setAttribute('hidden', '');
    modalEl.setAttribute('role', 'dialog');
    modalEl.setAttribute('aria-modal', 'true');
    modalEl.setAttribute('aria-labelledby', 'svcModalTitle');
    modalEl.innerHTML = `
      <div class="svc-modal-card" id="svcModalCard">
        <button type="button" class="svc-modal-close" id="svcModalClose" aria-label="Close service details">&times;</button>
        <div class="svc-modal-body" id="svcModalBody"></div>
      </div>
    `;
    document.body.appendChild(modalEl);

    modalEl.addEventListener('click', (e) => {
      if (e.target === modalEl) closeModal();
    });
    modalEl.querySelector('#svcModalClose').addEventListener('click', closeModal);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !modalEl.hasAttribute('hidden')) closeModal();
    });
    return modalEl;
  }

  function closeModal() {
    if (!modalEl) return;
    modalEl.setAttribute('hidden', '');
    document.body.style.overflow = '';
  }

  function triggerIntake(divKey, prefillText) {
    closeModal();
    const mapVal = {
      div1: 'DIV.01 Field Systems',
      div2: 'DIV.02 Digital Studio',
      div3: 'DIV.03 Hardware & PCB Lab'
    };
    const wantVal = mapVal[divKey] || mapVal.div1;
    const labels = document.querySelectorAll('.div-radio');
    labels.forEach((lbl) => {
      const inp = lbl.querySelector('input');
      if (inp && inp.value === wantVal) lbl.click();
    });
    const detailsBox = document.getElementById('details');
    if (detailsBox && !detailsBox.value.trim()) {
      detailsBox.value = prefillText || '';
    }
    const intake = document.getElementById('intake');
    if (intake) {
      intake.scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => { detailsBox?.focus?.({ preventScroll: true }); }, 450);
    }
  }

  function openServiceModal(key) {
    const svc = SERVICES[key];
    if (!svc) return;
    const modal = ensureModal();
    const card = modal.querySelector('#svcModalCard');
    card.className = `svc-modal-card svc-accent-${svc.accent}`;

    const svgHtml = DIAGRAMS[key] || '';
    const bulletsHtml = svc.bullets.map((b) => `<li>${b}</li>`).join('');
    const btnCls = svc.accent === 'indigo' ? 'btn-indigo' : svc.accent === 'amber' ? 'btn-amber' : 'btn-primary';

    modal.querySelector('#svcModalBody').innerHTML = `
      <div class="svc-modal-top">
        <span class="svc-modal-badge svc-b-${svc.accent}">${svc.badge}</span>
        <h3 id="svcModalTitle">${svc.title}</h3>
        <div class="svc-modal-meta">
          <span class="svc-meta-pill">${svc.price}</span>
          <span class="svc-meta-pill muted">Turnaround: ${svc.turnaround}</span>
        </div>
      </div>

      ${svgHtml ? `<div class="svc-diagram-wrap">${svgHtml}</div>` : ''}

      <p class="svc-modal-summary">${svc.summary}</p>

      <div class="svc-modal-list-wrap">
        <span class="mono-label">WHAT'S INCLUDED / HOW IT WORKS</span>
        <ul class="svc-modal-list">${bulletsHtml}</ul>
      </div>

      <div class="svc-modal-note">${svc.note}</div>

      <div class="svc-modal-actions">
        <button type="button" class="btn ${btnCls}" id="svcModalCta">${svc.cta}</button>
        ${svc.studioBtn ? `<a href="${STUDIO_URL}" class="btn btn-outline-indigo">Open Web Studio &rarr;</a>` : ''}
        <button type="button" class="btn btn-ghost" id="svcModalDismiss">Close</button>
      </div>
    `;

    modal.querySelector('#svcModalCta').addEventListener('click', () => triggerIntake(svc.div, svc.prefill));
    modal.querySelector('#svcModalDismiss').addEventListener('click', closeModal);

    modal.removeAttribute('hidden');
    document.body.style.overflow = 'hidden';
    modal.querySelector('#svcModalClose').focus();
  }

  function bindCards() {
    document.querySelectorAll('[data-service-modal]').forEach((el) => {
      el.classList.add('svc-clickable');
      if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '0');
      if (!el.hasAttribute('role')) el.setAttribute('role', 'button');
      el.addEventListener('click', (e) => {
        if (e.target.closest('a, button, summary, input, select, textarea')) return;
        openServiceModal(el.dataset.serviceModal);
      });
      el.addEventListener('keydown', (e) => {
        if (e.target !== el) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openServiceModal(el.dataset.serviceModal);
        }
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindCards);
  } else {
    bindCards();
  }
})();
