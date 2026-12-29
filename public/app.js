/**
 * Third Dimension Tek — Friendly Guided UX, Tabs & Service Assistant (v3)
 * -----------------------------------------------------------------------
 * Edit SITE_CONFIG below once Twilio approves your 519/226 number.
 */

const SITE_CONFIG = {
  phoneDisplay: '(226) 884-8673',
  phoneHref: 'tel:+12268848673',
  apiEndpoint: '/api/intake'
};

/* Guided 2-Step Helper Data (Plain English + Everyday Consumer Friendly) */
const GUIDE_FLOWS = {
  home: [
    {
      label: 'My Wi-Fi is slow or drops out',
      div: 'div1',
      accent: 'cyan',
      service: 'Wi-Fi / Networking Audit or Install',
      title: 'Yes — we fix home Wi-Fi dead zones & drops!',
      text: 'We come to your home in London & surrounding areas, test where your signal is dropping, and install reliable, tested routers or access points so every room (even the basement) stays fast.',
      prefill: 'My home Wi-Fi is slow or drops out in certain rooms and I need help fixing it.'
    },
    {
      label: 'Install security cameras or doorbell',
      div: 'div1',
      accent: 'cyan',
      service: 'Security Cameras / Smart Access',
      title: 'Yes — we install & fix cameras and video doorbells!',
      text: 'We mount and configure wired or Wi-Fi cameras, video doorbells, and local recording — no pushy monthly cloud fees required.',
      prefill: 'I would like help installing or fixing security cameras / a video doorbell at home.'
    },
    {
      label: 'Fix a PS4/PS5/Xbox HDMI or charging port',
      div: 'div3',
      accent: 'amber',
      labTrack: 'Game Console / HDMI / USB-C Port Repair',
      title: 'Yes — we solder & replace broken console HDMI & USB-C ports!',
      text: 'No picture on your PS4, PS5, Xbox, or Nintendo Switch? Bent pins or a loose charging port? Drop it off locally in London or ship it in — typical port & board repairs start around $95–$199 CAD.',
      prefill: 'I have a game console with a broken HDMI or charging port that needs repair. Console model:'
    },
    {
      label: 'My washer, fridge, or AC board broke',
      div: 'div3',
      accent: 'amber',
      labTrack: 'Appliance Diagnostics & Repair',
      title: 'Yes — we repair appliances & control boards!',
      text: 'Many appliances fail from a single bad relay, sensor, capacitor, or control board. Send us your model number and photos first so we can confirm we can help before you pay a dime.',
      prefill: 'My home appliance or AC control board stopped working properly. Here is what is happening:'
    },
    {
      label: 'Smart lights (12–24V) or water leak sensors',
      div: 'div1',
      accent: 'cyan',
      service: 'Smart Water / Leak Monitoring',
      title: 'Yes — we set up smart leak sensors & 12–24V lights!',
      text: 'We install smart leak detectors under sinks/basements (that alert your phone) and troubleshoot or install 12–24V low-voltage smart lighting. (High-voltage 120V electrical & pipe cutting stay with licensed trades.)',
      prefill: 'I need help with 12-24V smart lighting or installing smart water leak sensors at home.'
    },
    {
      label: 'Home office, TV, computer or general tech setup',
      div: 'div1',
      accent: 'cyan',
      service: 'Home Office / TV / Computer / General Tech Setup',
      title: 'Yes — we handle everyday home tech setups & troubleshooting!',
      text: 'From setting up monitors, home offices, printers, and streaming/TV gear to cleaning up tangled cables and mystery tech glitches — we make it simple.',
      prefill: 'I need help setting up or troubleshooting my home tech / computer / TV gear:'
    },
    {
      label: '+ Other — Type My Own Issue',
      isOther: true,
      div: 'other',
      accent: 'cyan',
      title: 'Tell us what you need — we probably fix or set it up!',
      text: 'Type your own issue above and click below — we\'ll route your request straight to the right specialist with zero guesswork.',
      prefill: ''
    }
  ],
  business: [
    {
      label: 'Office/shop Wi-Fi, cameras & cabling',
      div: 'div1',
      accent: 'cyan',
      service: 'Wi-Fi / Networking Audit or Install',
      clientType: 'Commercial (Business / Office)',
      title: 'Yes — we upgrade & clean up business tech!',
      text: 'We separate staff and guest Wi-Fi, clean up messy network racks, install local-recording security cameras, and offer ongoing care plans with a priority support code.',
      prefill: 'We need help with business Wi-Fi, network cleanup, or security cameras at our location.'
    },
    {
      label: 'Build a done-for-you business website',
      div: 'div2',
      accent: 'indigo',
      pkg: 'Turnkey Business Launch',
      title: 'Yes — we build fast, done-for-you websites!',
      text: 'We handle the entire launch for you: clean mobile-friendly site (100% yours Day 1), domain, business email, Google profile, and contact/booking forms — zero tech stress.',
      prefill: 'I want a clean, done-for-you website for my business.'
    },
    {
      label: 'Online store & bold social media / Reels',
      div: 'div2',
      accent: 'indigo',
      pkg: 'Turnkey Storefront & Bold Growth',
      title: 'Yes — we build storefronts & scroll-stopping Reels!',
      text: 'Our creative team sets up your online store and builds bold, confident short-form video campaigns that actually get local and online buyers noticing your brand — month-to-month, no lock-in.',
      prefill: 'I am interested in an online storefront and/or bold Reels & social media campaigns.'
    },
    {
      label: 'Fix my existing site or Google listing',
      div: 'div2',
      accent: 'indigo',
      pkg: 'Website Fix / Speed Upgrade / Google Profile',
      title: 'Yes — we rescue slow sites & fix broken online setups!',
      text: 'Stuck with a sluggish WordPress site, broken contact form, or messy Google Business Profile? We clean it up or migrate you to blazing-fast edge hosting.',
      prefill: 'I already have a business website or Google profile and need help fixing or upgrading it:'
    },
    {
      label: 'Commercial equipment or control board repair',
      div: 'div3',
      accent: 'amber',
      labTrack: 'Mail-In Control Board Repair (RMA)',
      title: 'Yes — we repair commercial control boards & equipment!',
      text: 'Skip 6-week OEM backorders. Send photos of the board or equipment first, and we will verify feasibility for local London drop-off or tracked mail-in repair.',
      prefill: 'We have a commercial control board or specialized piece of equipment that needs repair.'
    },
    {
      label: '+ Other — Type My Own Request',
      isOther: true,
      div: 'other',
      accent: 'indigo',
      title: 'Got something unique for your business? Let\'s hear it!',
      text: 'Type what you need in the box above and hit the button below — we\'ll match you with the right specialist.',
      prefill: ''
    }
  ],
  custom: [
    {
      label: 'PS4 / PS5 / Xbox / Switch HDMI or USB-C port',
      div: 'div3',
      accent: 'amber',
      labTrack: 'Game Console / HDMI / USB-C Port Repair',
      title: 'Yes — console HDMI & charging port micro-soldering!',
      text: 'Whether a PS4/PS5 HDMI port got knocked loose or a Switch USB-C port won\'t charge, we replace ports cleanly under magnification and test video/power before returning it.',
      prefill: 'I need a game console HDMI or charging port repaired. Console model & symptom:'
    },
    {
      label: 'Broken washer, fridge, dryer, or oven',
      div: 'div3',
      accent: 'amber',
      labTrack: 'Appliance Diagnostics & Repair',
      title: 'Yes — appliance diagnostics & control board repair!',
      text: 'Don\'t scrap a good appliance over a burnt relay, bad capacitor, or faulty module. Send your model # and photos first for a free pre-check.',
      prefill: 'My appliance stopped working properly and needs repair. Model & symptom:'
    },
    {
      label: 'Mail in an AC / HVAC or furnace control board',
      div: 'div3',
      accent: 'amber',
      labTrack: 'Mail-In Control Board Repair (RMA)',
      title: 'Yes — Canada-wide mail-in board repair!',
      text: 'Step 1: Send top & bottom photos in our form below. Step 2: We confirm we can fix it and send your ticket # & packing guide. Step 3: We replace failed parts (caps/relays/traces), test it, and mail it back safely.',
      prefill: 'I want to mail in an AC/HVAC or furnace control board for repair. Model / symptoms:'
    },
    {
      label: 'Pool / hot tub spa pack control board',
      div: 'div3',
      accent: 'amber',
      labTrack: 'Mail-In Control Board Repair (RMA)',
      title: 'Yes — we repair pool, spa & hot tub control boards!',
      text: 'Don\'t spend $600–$1,200 on a whole new spa pack or OEM board over one burnt relay or blown capacitor. Send clear front & back photos first for a free pre-check.',
      prefill: 'I have a pool or hot tub spa control board that needs repair. Model / symptoms:'
    },
    {
      label: 'Audio amp, power supply, or broken jack/port',
      div: 'div3',
      accent: 'amber',
      labTrack: 'Audio / Power Supply / Everyday Electronics',
      title: 'Yes — everyday & specialized electronics bench repair!',
      text: 'Loose power jacks, dead guitar/home amps, faulty power supplies, or snapped board connectors — drop off in London or mail in after a quick photo check.',
      prefill: 'I have an electronic device / amp / power supply with a broken port or fault:'
    },
    {
      label: '+ Other — Type What Broke',
      isOther: true,
      div: 'div3',
      accent: 'amber',
      labTrack: 'Other',
      title: 'Not on the list? Send us a photo — we review case-by-case!',
      text: 'Type what broke in the box above and we\'ll give you an honest answer on whether our bench can save it.',
      prefill: ''
    }
  ]
};

/* Smart Conversational Service Assistant (Zero-Cost Client Engine — Worker AI Ready) */
function answerAssistantQuestion(rawText) {
  const q = rawText.toLowerCase();

  if (/(120v|240v|breaker|panel|outlet|electrician|plumber|cut pipe|solder pipe|pipe)/.test(q)) {
    return {
      text: "Great question! We are <strong>not licensed electricians or plumbers</strong>, so we don't wire 120V/240V wall power, breaker panels, or cut plumbing pipes. We <strong>do</strong> handle all <strong>12–24V low-voltage lighting &amp; tech</strong>, Wi-Fi, cameras, and non-invasive smart water leak sensors!",
      actionLabel: 'Ask About Low-Voltage / Leak Sensors',
      div: 'div1'
    };
  }

  if (/(wifi|wi-fi|internet|router|modem|network|dead zone|basement|mesh|ethernet|cable|camera|doorbell|security|cctv|ring|reolink|unifi)/.test(q)) {
    return {
      text: "<strong>Yes — we do that every day!</strong> Through our Home &amp; Office Tech team (London, ON &amp; surrounding areas), we fix slow/dropping Wi-Fi, install security cameras &amp; doorbells, clean up cables, and do flat-rate checkups. Just fill out our quick form and choose Phone, Text, or Email reply.",
      actionLabel: 'Start a Wi-Fi / Camera Request',
      div: 'div1'
    };
  }

  if (/(water|leak|flood|sensor|light|led|smart home|thermostat|12v|24v)/.test(q)) {
    return {
      text: "<strong>Yes!</strong> We install smart water/leak detection sensors (so your phone alerts you before water causes damage) and install or fix <strong>12–24V low-voltage smart lighting</strong> and smart home hubs in London &amp; surrounding areas.",
      actionLabel: 'Request Smart Tech Help',
      div: 'div1'
    };
  }

  if (/(website|web site|store|shopify|ecommerce|e-commerce|social|reel|tiktok|instagram|marketing|logo|brand|app|seo)/.test(q)) {
    return {
      text: "<strong>Yes!</strong> Our Digital Studio builds done-for-you business websites, online storefronts, custom web apps, and bold short-form Reels &amp; social campaigns — available remotely anywhere. We keep packages simple and handle all the tech setup for you.",
      actionLabel: 'Inquire About Web & Socials',
      div: 'div2'
    };
  }

  if (/(mail|ship|canada|send in|rma|how does mail)/.test(q)) {
    return {
      text: "<strong>Mail-in repair is super easy (3 steps):</strong><br/>1) Submit our form below with top &amp; bottom photos of your board first so we confirm we can help before you pay to ship.<br/>2) We send you a ticket # and safe packing tips for tracked Canada-wide shipping.<br/>3) We repair, bench-test, and ship it back in an anti-static bag!",
      actionLabel: 'Start a Mail-In Photo Check',
      div: 'div3',
      labTrack: 'Mail-In Control Board Repair (RMA)'
    };
  }

  if (/(ps4|ps5|playstation|xbox|switch|nintendo|hdmi|usb-c|usbc|charging port|console|controller|jack)/.test(q)) {
    return {
      text: "<strong>Yes — we do HDMI &amp; USB-C port repairs on consoles and electronics!</strong> Whether it's a PS4, PS5, Xbox, Switch, or broken charging/power jack, we handle precision micro-soldering via local London drop-off or Canada mail-in (typically $95–$199 CAD).",
      actionLabel: 'Start a Console / Port Repair',
      div: 'div3',
      labTrack: 'Game Console / HDMI / USB-C Port Repair'
    };
  }

  if (/(pcb|circuit|schematic|custom board|prototype|design a board)/.test(q)) {
    return {
      text: "Our main focus is repairing appliances, control boards, and specialized electronics — and we're also available for select custom circuit board consultations upon request! Drop your details in our form and a specialist will review it.",
      actionLabel: 'Ask About Board Repair / Consult',
      div: 'div3',
      labTrack: 'Board Consultation / Other Electronics'
    };
  }

  if (/(appliance|washer|dryer|fridge|refrigerator|dishwasher|oven|stove|ac |hvac|furnace|pool|spa|hot tub|control board|capacitor|relay|solder|repair|broken|fix)/.test(q)) {
    return {
      text: "<strong>Yes — we repair appliances, HVAC/AC, pool/spa control boards, and specialized electronics!</strong> Many failures come down to a bad capacitor, relay, sensor, or burnt trace. Send your model # and sharp front/back photos in the form below for a free pre-check before shipping or drop-off.",
      actionLabel: 'Start a Free Photo Pre-Check',
      div: 'div3',
      labTrack: 'Appliance Diagnostics & Repair'
    };
  }

  if (/(phone|iphone|samsung|screen|battery)/.test(q)) {
    return {
      text: "Our main focus is appliances, control boards, and specialized electronics — though we review other devices case-by-case after seeing photos. Drop a quick note in our form with what device you have and we'll give you an honest answer!",
      actionLabel: 'Ask About My Device',
      div: 'div3'
    };
  }

  if (/(price|cost|much|rate|quote|free|fee)/.test(q)) {
    return {
      text: "We keep pricing transparent (typical CAD starting ranges, confirmed upfront before work begins):<br/>• <strong>Home &amp; Office Tech:</strong> Checkups $89–$119 (credited to approved installs), Wi-Fi/leak setups $129–$399, PoE drops from $175.<br/>• <strong>Web &amp; Social:</strong> Launch sites from $950, Online Store &amp; Bold Socials from $2,200, month-to-month Reels from $399/mo, Custom Apps &amp; À La Carte by Custom Quote.<br/>• <strong>Repair Lab:</strong> Free photo pre-check ($0), console HDMI/USB-C ports &amp; standard board repairs typically $95–$199 CAD.",
      actionLabel: 'Request an Upfront Quote',
      div: 'div1'
    };
  }

  if (/(where|london|area|location|near|ontario|hours|book|schedule)/.test(q)) {
    return {
      text: "We're based in <strong>London, Ontario</strong>! On-site Home &amp; Office Tech visits serve London &amp; surrounding areas (with easy automated scheduling). Websites, Social Media, and Mail-In Console/Board Repairs serve clients <strong>across Canada</strong>.",
      actionLabel: 'Send Us a Request',
      div: 'div1'
    };
  }

  return {
    text: "Great question! In short, we cover three areas:<br/>1) <strong>Home &amp; Office Tech</strong> (Wi-Fi, cameras, 12–24V smart lights, leak sensors, home tech setups)<br/>2) <strong>Websites &amp; Bold Social Media</strong><br/>3) <strong>Console, Appliance &amp; Control Board Repair</strong> (PS4/PS5 HDMI ports, appliances, HVAC &amp; spa boards)<br/>Not listed? Pick <strong>Other</strong> in the form below and describe what you need!",
    actionLabel: 'Open the Quick Request Form',
    div: 'other'
  };
}

document.addEventListener('DOMContentLoaded', () => {
  // Copyright year (2027 launch year minimum)
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = Math.max(2027, new Date().getFullYear());

  // Phone display
  const phoneEl = document.getElementById('displayPhone');
  if (phoneEl) {
    if (SITE_CONFIG.phoneHref) {
      phoneEl.innerHTML = `<a href="${SITE_CONFIG.phoneHref}">${SITE_CONFIG.phoneDisplay}</a>`;
    } else {
      phoneEl.textContent = SITE_CONFIG.phoneDisplay;
    }
  }

  // Mobile Menu
  const menuBtn = document.getElementById('mobileMenuBtn');
  const mobileNav = document.getElementById('mobileNav');
  if (menuBtn && mobileNav) {
    menuBtn.addEventListener('click', () => {
      const isHidden = mobileNav.hasAttribute('hidden');
      mobileNav.toggleAttribute('hidden', !isHidden);
      menuBtn.setAttribute('aria-expanded', String(isHidden));
    });
    mobileNav.querySelectorAll('.mobile-link').forEach((link) => {
      link.addEventListener('click', () => {
        mobileNav.setAttribute('hidden', '');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // ========================================================================
  // SERVICE TABS
  // ========================================================================
  const serviceTabs = document.querySelectorAll('.service-tab');
  const tabPanels = {
    div1: document.getElementById('panel-div1'),
    div2: document.getElementById('panel-div2'),
    div3: document.getElementById('panel-div3')
  };

  function activateServiceTab(tabKey) {
    serviceTabs.forEach((btn) => {
      const active = btn.dataset.tab === tabKey;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    Object.entries(tabPanels).forEach(([key, panel]) => {
      if (!panel) return;
      panel.toggleAttribute('hidden', key !== tabKey);
    });
  }

  serviceTabs.forEach((btn) => {
    btn.addEventListener('click', () => activateServiceTab(btn.dataset.tab));
  });

  document.querySelectorAll('.nav-tab-jump').forEach((link) => {
    link.addEventListener('click', () => {
      if (link.dataset.tab) activateServiceTab(link.dataset.tab);
    });
  });

  // ========================================================================
  // INTAKE FORM DIVISION SWITCHING & PRE-FILL HELPER
  // ========================================================================
  const divRadios = document.querySelectorAll('.div-radio');
  const divFieldBlocks = {
    div1: document.getElementById('fields-div1'),
    div2: document.getElementById('fields-div2'),
    div3: document.getElementById('fields-div3'),
    other: document.getElementById('fields-other')
  };

  function syncOtherInputs() {
    const pairs = [
      ['fieldServiceType', 'other-div1-wrap'],
      ['digitalPackage', 'other-div2-wrap'],
      ['labTrack', 'other-div3-wrap']
    ];
    pairs.forEach(([selectId, wrapId]) => {
      const sel = document.getElementById(selectId);
      const wrap = document.getElementById(wrapId);
      if (sel && wrap) {
        wrap.toggleAttribute('hidden', sel.value !== 'Other');
      }
    });
  }

  ['fieldServiceType', 'digitalPackage', 'labTrack'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('change', syncOtherInputs);
  });

  function selectDivisionInForm(divKey, opts = {}) {
    const mapVal = {
      div1: 'DIV.01 Field Systems',
      div2: 'DIV.02 Digital Studio',
      div3: 'DIV.03 Hardware & PCB Lab',
      other: 'General / Other Inquiry'
    };
    const targetValue = mapVal[divKey] || mapVal.div1;

    divRadios.forEach((label) => {
      const input = label.querySelector('input');
      const match = input.value === targetValue;
      input.checked = match;
      label.classList.toggle('active', match);
    });

    Object.entries(divFieldBlocks).forEach(([key, block]) => {
      if (!block) return;
      block.toggleAttribute('hidden', key !== divKey);
    });

    const studioSubmitBtn = document.getElementById('submitAndStudioBtn');
    if (studioSubmitBtn) {
      studioSubmitBtn.toggleAttribute('hidden', divKey !== 'div2');
    }

    if (opts.pkg && divKey === 'div2') {
      const pkgSelect = document.getElementById('digitalPackage');
      if (pkgSelect) pkgSelect.value = opts.pkg;
    }
    if (opts.service && divKey === 'div1') {
      const svcSelect = document.getElementById('fieldServiceType');
      if (svcSelect) svcSelect.value = opts.service;
    }
    if (opts.clientType && divKey === 'div1') {
      const ctSelect = document.getElementById('fieldClientType');
      if (ctSelect) ctSelect.value = opts.clientType;
    }
    if (opts.labTrack && divKey === 'div3') {
      const ltSelect = document.getElementById('labTrack');
      if (ltSelect) ltSelect.value = opts.labTrack;
    }
    syncOtherInputs();

    if (opts.customTopic) {
      const targetInputId = divKey === 'div1' ? 'customTopicDiv1'
        : divKey === 'div2' ? 'customTopicDiv2'
        : divKey === 'div3' ? 'customTopicDiv3'
        : 'customTopicGeneral';
      const customEl = document.getElementById(targetInputId);
      if (customEl) customEl.value = opts.customTopic;
    }

    if (opts.prefill) {
      const detailsBox = document.getElementById('details');
      if (detailsBox && (opts.forcePrefill || !detailsBox.value.trim())) {
        detailsBox.value = opts.prefill;
      }
    }
  }

  divRadios.forEach((label) => {
    label.addEventListener('click', () => {
      const val = label.querySelector('input').value;
      if (val.includes('DIV.02')) selectDivisionInForm('div2');
      else if (val.includes('DIV.03')) selectDivisionInForm('div3');
      else if (val.includes('General / Other')) selectDivisionInForm('other');
      else selectDivisionInForm('div1');
    });
  });

  function jumpToIntake(divKey, opts = {}) {
    selectDivisionInForm(divKey, opts);
    const intakeSection = document.getElementById('intake');
    if (intakeSection) intakeSection.scrollIntoView({ behavior: 'smooth' });
  }

  document.querySelectorAll('.jump-intake').forEach((btn) => {
    btn.addEventListener('click', () => {
      jumpToIntake(btn.dataset.selectDiv || 'div1', { pkg: btn.dataset.package || '' });
    });
  });

  // 2027 Launch Specials buttons pre-select division & mention the promo cleanly
  document.querySelectorAll('.promo-claim-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const divKey = btn.dataset.div || 'div1';
      const promoText = btn.dataset.promo || '';
      const detailsBox = document.getElementById('details');
      if (detailsBox && promoText) detailsBox.value = promoText;
      jumpToIntake(divKey);
    });
  });

  // ========================================================================
  // GUIDED 2-STEP HELPER LOGIC
  // ========================================================================
  const guideStep1Btns = document.querySelectorAll('#guideStep1 .guide-btn');
  const guideTopicsEl = document.getElementById('guideTopics');
  const guideResultEl = document.getElementById('guideResult');
  const guideCustomWrap = document.getElementById('guideCustomWrap');
  const guideCustomInput = document.getElementById('guideCustomInput');

  let currentAudience = 'home';

  function detectDivFromCustomText(text, fallbackDiv) {
    const q = (text || '').toLowerCase();
    if (/(ps4|ps5|xbox|switch|hdmi|usb-c|port|solder|board|appliance|washer|fridge|dryer|oven|ac |hvac|furnace|spa|amp|jack|broken|repair)/.test(q)) return 'div3';
    if (/(website|web |store|shopify|social|reel|instagram|tiktok|logo|google profile|seo|marketing)/.test(q)) return 'div2';
    if (/(wifi|wi-fi|router|camera|doorbell|ethernet|cable|leak|sensor|light|tv|printer|office|network)/.test(q)) return 'div1';
    return fallbackDiv || 'other';
  }

  function renderGuideResult(item) {
    if (!guideResultEl || !item) return;
    if (guideCustomWrap) {
      guideCustomWrap.toggleAttribute('hidden', !item.isOther);
      if (item.isOther && guideCustomInput) {
        guideCustomInput.focus();
      }
    }

    guideResultEl.className = `guide-result accent-border-${item.accent}`;
    const btnClass = item.accent === 'indigo' ? 'btn-indigo' : item.accent === 'amber' ? 'btn-amber' : 'btn-primary';
    guideResultEl.innerHTML = `
      <div class="guide-result-copy">
        <span class="mono-label accent-${item.accent}">WE'VE GOT YOU COVERED</span>
        <h3>${item.title}</h3>
        <p>${item.text}</p>
      </div>
      <button type="button" class="btn ${btnClass}" id="guideJumpBtn">
        Start This Request &rarr;
      </button>
    `;
    const jumpBtn = document.getElementById('guideJumpBtn');
    if (jumpBtn) {
      jumpBtn.addEventListener('click', () => {
        if (item.isOther) {
          const typed = guideCustomInput ? guideCustomInput.value.trim() : '';
          const targetDiv = detectDivFromCustomText(typed, item.div);
          if (targetDiv !== 'other') activateServiceTab(targetDiv);
          jumpToIntake(targetDiv, {
            service: targetDiv === 'div1' ? 'Other' : undefined,
            pkg: targetDiv === 'div2' ? 'Other' : undefined,
            labTrack: targetDiv === 'div3' ? 'Other' : undefined,
            customTopic: typed,
            prefill: typed ? `My issue / request: ${typed}` : '',
            forcePrefill: Boolean(typed)
          });
          return;
        }
        activateServiceTab(item.div);
        jumpToIntake(item.div, {
          service: item.service,
          clientType: item.clientType,
          pkg: item.pkg,
          labTrack: item.labTrack,
          prefill: item.prefill
        });
      });
    }
  }

  function renderGuideTopics(audienceKey) {
    currentAudience = audienceKey;
    const list = GUIDE_FLOWS[audienceKey] || GUIDE_FLOWS.home;

    guideStep1Btns.forEach((b) => {
      b.classList.toggle('active', b.dataset.audience === audienceKey);
    });

    if (!guideTopicsEl) return;
    guideTopicsEl.innerHTML = list.map((item, idx) => `
      <button type="button" class="topic-pill ${item.isOther ? 'topic-pill-other' : ''} ${idx === 0 ? 'active' : ''}" data-idx="${idx}">
        ${item.label}
      </button>
    `).join('');

    guideTopicsEl.querySelectorAll('.topic-pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        guideTopicsEl.querySelectorAll('.topic-pill').forEach((p) => p.classList.remove('active'));
        pill.classList.add('active');
        renderGuideResult(list[Number(pill.dataset.idx)]);
      });
    });

    renderGuideResult(list[0]);
  }

  guideStep1Btns.forEach((btn) => {
    btn.addEventListener('click', () => renderGuideTopics(btn.dataset.audience));
  });
  renderGuideTopics('home');

  // ========================================================================
  // FLOATING 3DT ASSISTANT CHAT WIDGET
  // ========================================================================
  const chatLauncher = document.getElementById('chatLauncher');
  const chatDrawer = document.getElementById('chatDrawer');
  const chatClose = document.getElementById('chatClose');
  const chatMessages = document.getElementById('chatMessages');
  const chatForm = document.getElementById('chatForm');
  const chatInput = document.getElementById('chatInput');
  let chatInitialized = false;

  function escHtml(s) {
    return String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function appendChatMsg(role, html, actionObj = null) {
    if (!chatMessages) return;
    const div = document.createElement('div');
    div.className = `chat-msg ${role === 'user' ? 'chat-msg-user' : 'chat-msg-bot'}`;
    div.innerHTML = html;

    if (actionObj) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chat-action-btn';
      btn.textContent = actionObj.actionLabel;
      btn.addEventListener('click', () => {
        if (chatDrawer) chatDrawer.setAttribute('hidden', '');
        const userSummary = chatHistory
          .filter((m) => m.role === 'user')
          .map((m) => m.content)
          .join(' | ')
          .slice(0, 800);
        if (actionObj.div && actionObj.div !== 'other') activateServiceTab(actionObj.div);
        jumpToIntake(actionObj.div || 'div1', {
          labTrack: actionObj.labTrack,
          prefill: userSummary ? `From website chat: ${userSummary}` : '',
          forcePrefill: Boolean(userSummary)
        });
      });
      div.appendChild(document.createElement('br'));
      div.appendChild(btn);
    }

    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  let typingBubbleEl = null;
  function showTypingIndicator() {
    if (!chatMessages || typingBubbleEl) return;
    const div = document.createElement('div');
    div.className = 'chat-msg chat-msg-bot chat-typing';
    div.innerHTML = '<span class="typing-label">Thinking</span><span class="typing-dots"><span></span><span></span><span></span></span>';
    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    typingBubbleEl = div;
  }

  function removeTypingIndicator() {
    if (typingBubbleEl && typingBubbleEl.parentNode) {
      typingBubbleEl.parentNode.removeChild(typingBubbleEl);
    }
    typingBubbleEl = null;
  }

  function openChat() {
    if (!chatDrawer) return;
    chatDrawer.removeAttribute('hidden');
    if (!chatInitialized) {
      chatInitialized = true;
      appendChatMsg(
        'bot',
        "Hi! I'm the <strong>Third Dimension Tek Helper</strong>. Ask me anything in plain English — like <em>\"Can you fix my basement Wi-Fi?\"</em> or <em>\"Do you repair AC control boards?\"</em> — or tap a quick question below."
      );
    }
    if (chatInput) chatInput.focus();
  }

  const chatHistory = [];
  let chatAlertState = { generalAlertSent: false, contactAlertSent: false };
  let lastStaffMsgId = 0;
  let chatPollTimer = null;
  let lastChatActivityMs = 0;
  let chatSessionId = '';
  try {
    chatSessionId = sessionStorage.getItem('tdt_chat_sid') || '';
    if (!chatSessionId) {
      const rnd = Array.from(crypto.getRandomValues(new Uint8Array(10))).map((b) => b.toString(16).padStart(2, '0')).join('');
      chatSessionId = `chat_${rnd}`;
      sessionStorage.setItem('tdt_chat_sid', chatSessionId);
    }
  } catch {
    chatSessionId = `chat_${Date.now()}`;
  }

  function setLiveSpecialistHeader(operatorName, active) {
    const titleEl = document.getElementById('chatHeaderTitle');
    const subEl = document.getElementById('chatHeaderSub');
    const chipsEl = document.getElementById('chatQuickChips');
    if (chipsEl) chipsEl.toggleAttribute('hidden', Boolean(active));
    if (!titleEl || !subEl) return;
    if (active) {
      titleEl.textContent = `LIVE: ${operatorName || '3DT Specialist'}`;
      subEl.textContent = 'Connected live with our London team';
    } else {
      titleEl.textContent = '3DT Service Helper';
      subEl.textContent = 'Ask if we do it & how it works';
    }
  }

  function startLiveChatPolling() {
    if (window.location.protocol === 'file:' || chatPollTimer) return;
    chatPollTimer = setInterval(async () => {
      if (!chatDrawer || chatDrawer.hasAttribute('hidden') || document.hidden) return;
      if (Date.now() - lastChatActivityMs > 10 * 60 * 1000) return;
      try {
        const res = await fetch(`/api/chat/poll?sid=${encodeURIComponent(chatSessionId)}&after=${lastStaffMsgId}`);
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.ok) return;
        if (data.banned) {
          clearInterval(chatPollTimer);
          chatPollTimer = null;
          if (chatInput) chatInput.disabled = true;
          return;
        }
        setLiveSpecialistHeader(data.operator_name, data.mode === 'human');
        (data.messages || []).forEach((m) => {
          if (m.id > lastStaffMsgId) lastStaffMsgId = m.id;
          lastChatActivityMs = Date.now();
          const safeBody = String(m.body || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br/>');
          if (m.sender_type === 'system') {
            appendChatMsg('bot', `<em style="color:#00D4FF;">&#9889; ${safeBody}</em>`);
          } else {
            const safeName = String(m.sender_name || '3DT Tech').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
            appendChatMsg('bot', `<strong style="color:#34D399;">${safeName} (3DT Live):</strong><br/>${safeBody}`);
          }
        });
      } catch { /* ignore transient network miss */ }
    }, 4000);
  }

  async function handleUserQuestion(questionText) {
    const clean = questionText.trim();
    if (!clean) return;
    lastChatActivityMs = Date.now();
    const safeUser = clean.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    appendChatMsg('user', safeUser);
    chatHistory.push({ role: 'user', content: clean });
    startLiveChatPolling();

    if (window.location.protocol !== 'file:') {
      showTypingIndicator();
      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sessionId: chatSessionId,
            messages: chatHistory,
            alertState: chatAlertState,
            pageSource: 'Homepage Chat Widget (/)'
          })
        });
        const data = await res.json().catch(() => ({}));
        removeTypingIndicator();
        if (res.ok && data.ok) {
          if (data.banned && chatInput) chatInput.disabled = true;
          if (data.humanTakeover) {
            setLiveSpecialistHeader(data.operatorName, true);
            return;
          }
          if (data.reply) {
            if (data.alertState) chatAlertState = data.alertState;
            chatHistory.push({ role: 'assistant', content: data.reply });
            const safeReply = escHtml(data.reply).replace(/\n/g, '<br/>');
            appendChatMsg('bot', safeReply, data.banned ? null : { actionLabel: 'Start This Request →', div: data.suggestedDiv || 'div1' });
            return;
          }
        }
      } catch {
        removeTypingIndicator();
        /* fallback to local helper */
      }
    }

    const reply = answerAssistantQuestion(clean);
    setTimeout(() => {
      appendChatMsg('bot', reply.text, reply);
    }, 180);
  }

  if (chatLauncher) {
    chatLauncher.addEventListener('click', () => {
      if (chatDrawer && !chatDrawer.hasAttribute('hidden')) {
        chatDrawer.setAttribute('hidden', '');
      } else {
        openChat();
      }
    });
  }

  document.querySelectorAll('.open-chat-trigger').forEach((btn) => {
    btn.addEventListener('click', openChat);
  });

  if (chatClose && chatDrawer) {
    chatClose.addEventListener('click', () => chatDrawer.setAttribute('hidden', ''));
  }

  document.querySelectorAll('.chat-chip').forEach((chip) => {
    chip.addEventListener('click', () => handleUserQuestion(chip.dataset.q || chip.textContent));
  });

  if (chatForm && chatInput) {
    chatForm.addEventListener('submit', (e) => {
      e.preventDefault();
      handleUserQuestion(chatInput.value);
      chatInput.value = '';
    });
  }

  // ========================================================================
  // PREFERRED REPLY PILLS, PHOTO CHECK & LIVE FORM SUBMISSION
  // ========================================================================
  const replyPills = document.querySelectorAll('.reply-pill');
  const phoneInputEl = document.getElementById('phone');
  const phoneLabelEl = document.querySelector('label[for="phone"]');
  function syncPhoneRequirement() {
    const chosen = document.querySelector('input[name="reply_method"]:checked')?.value || 'Phone Call';
    const isEmail = chosen === 'Email';
    if (phoneInputEl) {
      phoneInputEl.required = !isEmail;
      phoneInputEl.placeholder = isEmail ? '(Optional when Email selected)' : '(519) 555-0199';
    }
    if (phoneLabelEl) {
      phoneLabelEl.textContent = isEmail ? 'Phone Number (Optional)' : 'Phone Number *';
    }
  }
  replyPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      replyPills.forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');
      pill.querySelector('input').checked = true;
      syncPhoneRequirement();
    });
  });
  syncPhoneRequirement();

  const photoInput = document.getElementById('pcbPhotos');
  const fileFeedback = document.getElementById('fileFeedback');
  if (photoInput && fileFeedback) {
    photoInput.addEventListener('change', () => {
      const files = Array.from(photoInput.files || []);
      if (files.length === 0) { fileFeedback.textContent = ''; return; }
      if (files.length > 4) { fileFeedback.textContent = 'Please attach up to 4 clear photos.'; photoInput.value = ''; return; }
      const oversized = files.find((f) => f.size > 5 * 1024 * 1024);
      if (oversized) { fileFeedback.textContent = `"${oversized.name}" exceeds the 5 MB limit.`; photoInput.value = ''; return; }
      fileFeedback.textContent = `${files.length} photo(s) ready: ${files.map((f) => f.name).join(', ')}`;
    });
  }

  const form = document.getElementById('intakeForm');
  const statusBox = document.getElementById('formStatus');
  const submitBtn = document.getElementById('submitBtn');
  const submitAndStudioBtn = document.getElementById('submitAndStudioBtn');
  let goToStudioAfterSubmit = false;

  if (submitAndStudioBtn && form) {
    submitBtn.addEventListener('click', () => {
      goToStudioAfterSubmit = false;
    });
    submitAndStudioBtn.addEventListener('click', () => {
      goToStudioAfterSubmit = true;
      if (typeof form.requestSubmit === 'function') {
        form.requestSubmit();
      } else {
        submitBtn.click();
      }
    });
  }

  function showStatus(type, htmlMessage) {
    statusBox.className = `form-status ${type}`;
    statusBox.innerHTML = htmlMessage;
    statusBox.removeAttribute('hidden');
  }

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      statusBox.setAttribute('hidden', '');

      const hp = form.querySelector('#companyWebsite');
      if (hp && hp.value.trim() !== '') {
        showStatus('success', 'Thank you — your request has been received.');
        form.reset();
        return;
      }

      const fullName = form.full_name.value.trim();
      const phone = form.phone.value.trim();
      const email = form.email.value.trim();
      const details = form.details.value.trim();
      const division = form.querySelector('input[name="division"]:checked')?.value || 'DIV.01 Field Systems';
      const replyMethod = form.querySelector('input[name="reply_method"]:checked')?.value || 'Phone Call';

      if (!fullName || !email || !details || (replyMethod !== 'Email' && !phone)) {
        showStatus(
          'error',
          replyMethod === 'Email'
            ? 'Please fill in your name, email address, and a quick note on what you need.'
            : 'Please fill in your name, phone number, email address, and a quick note on what you need.'
        );
        return;
      }

      const photoFiles = photoInput && photoInput.files ? Array.from(photoInput.files) : [];

      let customTopic = '';
      if (division.includes('DIV.01') && form.service_type?.value === 'Other') {
        customTopic = document.getElementById('customTopicDiv1')?.value.trim() || '';
      } else if (division.includes('DIV.02') && form.digital_package?.value === 'Other') {
        customTopic = document.getElementById('customTopicDiv2')?.value.trim() || '';
      } else if (division.includes('DIV.03') && form.lab_track?.value === 'Other') {
        customTopic = document.getElementById('customTopicDiv3')?.value.trim() || '';
      } else if (division.includes('General / Other')) {
        customTopic = document.getElementById('customTopicGeneral')?.value.trim() || '';
      }

      const formData = new FormData();
      formData.append('division', division);
      formData.append('full_name', fullName);
      formData.append('city_area', form.city_area.value.trim());
      formData.append('phone', phone);
      formData.append('email', email);
      formData.append('reply_method', replyMethod);
      formData.append('details', details);
      formData.append('custom_topic', customTopic);
      formData.append('client_type', form.client_type?.value || '');
      formData.append('service_type', form.service_type?.value || '');
      formData.append('digital_package', form.digital_package?.value || '');
      formData.append('existing_url', form.existing_url?.value.trim() || '');
      formData.append('lab_track', form.lab_track?.value || '');
      formData.append('board_model', form.board_model?.value.trim() || '');
      formData.append('newsletter_opt_in', form.newsletter_opt_in?.checked ? 'true' : 'false');
      formData.append('website_hp', hp ? hp.value.trim() : '');
      const tsToken = window.TDT_TURNSTILE ? window.TDT_TURNSTILE.getToken('homeTurnstile') : '';
      if (tsToken) formData.append('cf-turnstile-response', tsToken);
      photoFiles.forEach((f) => formData.append('photos', f, f.name));

      submitBtn.disabled = true;
      if (submitAndStudioBtn) submitAndStudioBtn.disabled = true;
      submitBtn.textContent = photoFiles.length ? 'Uploading & Sending...' : 'Sending Request...';

      if (window.location.protocol === 'file:') {
        setTimeout(() => {
          showStatus(
            'success',
            `<strong>Local Preview Mode:</strong> Validated request for <strong>${escHtml(fullName)}</strong> (Reply via: <strong>${escHtml(replyMethod)}</strong>). On your live Cloudflare Worker, this logs straight into Google Sheets &amp; Gmail.`
          );
          const shouldRedirect = goToStudioAfterSubmit;
          goToStudioAfterSubmit = false;
          submitBtn.disabled = false;
          if (submitAndStudioBtn) submitAndStudioBtn.disabled = false;
          submitBtn.textContent = 'Send My Request';
          if (shouldRedirect) {
            window.location.href = 'https://studio.thirddimensiontek.ca';
          }
        }, 300);
        return;
      }

      try {
        const res = await fetch(SITE_CONFIG.apiEndpoint, {
          method: 'POST',
          body: formData
        });
        const data = await res.json().catch(() => ({}));

        if (!res.ok || !data.ok) {
          throw new Error(data.error || 'Unable to submit right now.');
        }

        const shouldRedirect = goToStudioAfterSubmit;
        goToStudioAfterSubmit = false;
        const ticketNote = data.ticketId ? ` (Ticket <strong>${escHtml(data.ticketId)}</strong>)` : '';
        const photoNote = data.photosUploaded ? ` &middot; ${Number(data.photosUploaded)} photo(s) uploaded securely` : '';
        showStatus(
          'success',
          `<strong>Request Logged${ticketNote}${photoNote}!</strong> ${shouldRedirect ? 'Opening Website Studio Preview...' : `A Third Dimension Tek specialist will review your note and reach out via <strong>${escHtml(replyMethod)}</strong> as soon as they're available.`}`
        );
        form.reset();
        selectDivisionInForm('div1');
        syncPhoneRequirement();
        if (fileFeedback) fileFeedback.textContent = '';
        if (shouldRedirect) {
          setTimeout(() => {
            window.location.href = 'https://studio.thirddimensiontek.ca';
          }, 400);
        }
      } catch (err) {
        goToStudioAfterSubmit = false;
        showStatus(
          'error',
          `We couldn't reach the intake server automatically (${escHtml(err.message)}). Please email <a href="mailto:contact@thirddimensiontek.ca" style="color:#00D4FF;text-decoration:underline;">contact@thirddimensiontek.ca</a> directly.`
        );
      } finally {
        if (window.TDT_TURNSTILE) window.TDT_TURNSTILE.reset('homeTurnstile');
        submitBtn.disabled = false;
        if (submitAndStudioBtn) submitAndStudioBtn.disabled = false;
        submitBtn.textContent = 'Send My Request';
      }
    });
  }
});
