/**
 * Third Dimension Tek — Quick How-To's, What NOT To Do & Public Q&A (/guides)
 * ---------------------------------------------------------------------------
 * To publish a newly answered community question:
 *   Add a new object to the top of COMMUNITY_QA below and push to GitHub!
 */

const HOWTO_ITEMS = [
  {
    id: 'wifi-extenders',
    type: 'dont',
    cat: 'wifi',
    catLabel: 'Wi-Fi & Cameras',
    title: 'Stop Buying $30 Plug-In Wall Wi-Fi Extenders',
    summary: 'Cheap plug-in repeaters grab an already-weak signal and cut your speed in half — making basement Zoom calls and streaming worse.',
    steps: [
      'Why it backfires: Repeaters use the same radio to receive and re-broadcast, instantly slicing bandwidth by ~50% while adding lag.',
      'What to do instead: Place a properly tuned mesh node (ideally with an Ethernet backhaul) or a single clean wired access point.',
      'Quick 60-second check: Run a speed test right next to your modem, then in your problem room — if speed only tanks far away, your home Wi-Fi layout is the culprit (not Bell or Rogers).'
    ]
  },
  {
    id: 'hdmi-no-force',
    type: 'dont',
    cat: 'console',
    catLabel: 'Consoles & Ports',
    title: 'Never Wiggle Hard or Poke a Bent PS4 / PS5 HDMI Port',
    summary: 'Forcing a loose cord or using tweezers/paperclips inside an HDMI port can rip copper traces off the board and double repair time.',
    steps: [
      'Safe check #1: Try a different known-good HDMI cable and a second HDMI input on your TV first.',
      'Safe check #2: Shine your phone flashlight into the console port — look for pushed-in metal tabs or bent gold pins without touching them.',
      'When to bring it in: If the console stays on with a solid light but shows "No Signal", a clean port replacement at our London bench typically runs $95–$199 CAD.'
    ]
  },
  {
    id: 'board-precheck',
    type: 'howto',
    cat: 'boards',
    catLabel: 'Appliances & Boards',
    title: '3 Safe Checks Before Pulling a "Dead" Appliance or Furnace Board',
    summary: 'Before assuming a $500 control board is fried, verify these three safe basics first (never probe live 120V/240V panels!).',
    steps: [
      'Check power at the wall: Test the outlet with a lamp, inspect your breaker panel, and press any GFCI reset button nearby.',
      'Check simple mechanical switches: A $15 stuck washer lid switch or dishwasher door latch often makes a completely healthy board act dead.',
      'Record error codes first: Snap a quick photo of any flashing code or blinking LED count before resetting power — it tells our bench exactly where to look.'
    ]
  },
  {
    id: 'static-peanuts',
    type: 'dont',
    cat: 'boards',
    catLabel: 'Appliances & Boards',
    title: 'Never Ship a Circuit Board in Loose Styrofoam Peanuts',
    summary: 'Loose foam peanuts and plastic grocery bags generate thousands of volts of static electricity that can quietly fry chips in transit.',
    steps: [
      'Wrap the board in a pink/silver ESD anti-static bag — or plain unbleached brown paper if you don\'t have one.',
      'Wrap bubble wrap OUTSIDE the paper/ESD bag so the plastic doesn\'t rub directly against soldered chips.',
      'Pack snugly inside a rigid cardboard box with your name, phone number, and 3DT ticket # tucked inside.'
    ]
  },
  {
    id: 'ditch-camera-fees',
    type: 'howto',
    cat: 'wifi',
    catLabel: 'Wi-Fi & Cameras',
    title: 'How to Ditch Monthly Cloud Fees on Home & Shop Security Cameras',
    summary: 'You don\'t have to pay $15–$30/month forever just to watch recordings from your own driveway or storefront.',
    steps: [
      'Hardwired PoE (Power over Ethernet) cameras carry both power and crisp 4K video over one clean cable — zero dead batteries and zero Wi-Fi dropouts.',
      'A local NVR recorder stores weeks of 24/7 footage privately at your home or business with $0/month cloud subscription fees.',
      'You still get instant motion alerts and live mobile app playback from anywhere — you simply own the hardware outright.'
    ]
  },
  {
    id: 'domain-hostage',
    type: 'dont',
    cat: 'web',
    catLabel: 'Websites & Socials',
    title: 'Never Let a Web Agency Register Your Domain Under Their Account',
    summary: 'Every month we hear from small businesses locked out of their own .ca domain or email when they try to leave a pricey monthly contract.',
    steps: [
      'Always keep your domain registrar (Cloudflare, IONOS, etc.), Google Business Profile, and website code in YOUR name from Day 1.',
      'Ask whether your site relies on 25+ heavy WordPress plugins that break or get hacked unless you pay a monthly maintenance fee.',
      'At Third Dimension Tek, every business website is built fast on Cloudflare Edge — 100% client ownership from Day 1, zero 12-month lock-in.'
    ]
  }
];

const COMMUNITY_QA = [
  {
    id: 'qa-ps4-hdmi',
    cat: 'console',
    catLabel: 'Consoles & Ports',
    accent: 'amber',
    asker: 'Chris M. · East London',
    date: 'Featured Q&A',
    question: 'My PS4 Slim powers on with a solid white light, but the TV says No Signal. Is it always the HDMI port or could it be a chip?',
    answer: 'Great question! A solid white light with "No Signal" is almost always one of two things: bent/broken pins inside the HDMI port itself, or the small HDMI retimer chip (MN864729) right behind it if the port shorted out. First try a different known-good HDMI cable and another TV input. If it still shows No Signal (or the port feels wiggly), bring it to our London bench or snap a close-up photo with your phone flash for a free pre-check — typical console port repairs run $95–$199 CAD.'
  },
  {
    id: 'qa-basement-wifi',
    cat: 'wifi',
    catLabel: 'Wi-Fi & Cameras',
    accent: 'cyan',
    asker: 'Sarah K. · Byron, London',
    date: 'Featured Q&A',
    question: 'Bell gave us a Giga Hub in the basement, and our upstairs bedrooms barely get 1 bar. Do we need a faster internet plan?',
    answer: 'Almost never! Paying for a faster Bell/Rogers speed plan won\'t push Wi-Fi through concrete basement walls and floor joists. What actually fixes it is running a clean wired line up to a main/upper-floor access point (or properly placing a quality mesh node where signal is still strong). That\'s one of our most common London visits — checkups start at $89–$119 CAD and get credited toward approved installs!'
  },
  {
    id: 'qa-spa-board',
    cat: 'boards',
    catLabel: 'Appliances & Boards',
    accent: 'amber',
    asker: 'Dave R. · St. Thomas, ON',
    date: 'Featured Q&A',
    question: 'My hot tub pumps run fine, but the water stays cold and a tech quoted $750 for a whole new Balboa spa pack. Can you fix the board?',
    answer: 'In tons of cases, YES! Balboa and Gecko spa packs very commonly burn a single $10–$20 heater relay or scorch a heavy copper trace underneath the board while the rest of the pack is completely healthy. Once the breaker is OFF and the board is safely pulled, snap sharp front & back photos and send them through our free photo pre-check at thirddimensiontek.ca/wizard — standard board repairs typically run $95–$199 CAD instead of $750!'
  },
  {
    id: 'qa-leak-sensors',
    cat: 'wifi',
    catLabel: 'Wi-Fi & Cameras',
    accent: 'cyan',
    asker: 'Jenna T. · Oakridge, London',
    date: 'Featured Q&A',
    question: 'Do smart water leak sensors require cutting into our plumbing pipes?',
    answer: 'Not at all! Non-invasive smart leak sensors sit flat right on the floor beside your sump pump, water heater, washing machine, or under your kitchen sink — zero pipe cutting or plumbing work needed. The second water touches the metal contacts, they sound a local chirp and ping your phone immediately. (Note: we handle non-invasive sensors & 12–24V low-voltage tech only; actual pipe cutting or inline valve plumbing stays with licensed plumbers.)'
  },
  {
    id: 'qa-web-ownership',
    cat: 'web',
    catLabel: 'Websites & Socials',
    accent: 'indigo',
    asker: 'Mark L. · Downtown London',
    date: 'Featured Q&A',
    question: 'If you build my small business website, do I have to pay a monthly fee forever to keep it online?',
    answer: 'Nope! We build clean, fast websites on Cloudflare Edge (no bloated WordPress plugin updates) and put your domain and code in YOUR ownership from Day 1. You only ever pay a monthly fee if you *choose* optional month-to-month Reels, social media, or ongoing content updates — zero 12-month lock-in contracts.'
  },
  {
    id: 'qa-120v-scope',
    cat: 'pricing',
    catLabel: 'Pricing & Safety',
    accent: 'cyan',
    asker: 'Paul G. · Masonville, London',
    date: 'Featured Q&A',
    question: 'Can you add a new 120V wall outlet behind my TV when you set up my home office and Wi-Fi?',
    answer: 'We stay strictly within Ontario safety & trade rules — we are not licensed electricians or plumbers, so adding 120V/240V wall outlets or breaker-panel wiring has to be done by a licensed ESA electrician. We DO handle everything low-voltage (12–24V max): hidden Cat6 Ethernet runs, PoE cameras, Wi-Fi access points, 12–24V smart lights, smart leak sensors, and clean desk/TV tech setups!'
  }
];

const FAQ_ITEMS = [
  {
    cat: 'pricing',
    q: 'Are you actually local in London, ON — or a national call center?',
    a: 'We are an independent, small local team right here in London, Ontario. When you call (226) 884-8673 or submit a form, a real local specialist reviews your request — never an outsourced call center or surprise dispatch markup.'
  },
  {
    cat: 'pricing',
    q: 'How fast do you call or message back?',
    a: 'Because our techs are often on ladders, at the soldering bench, or in client meetings, we use a calm callback-first workflow. We review every ticket and follow up via your preferred method (Phone, Text, or Email) as soon as a specialist is available — usually within 1 business day.'
  },
  {
    cat: 'boards',
    q: 'How does the Free Photo Pre-Check work before I drop off or mail in a board?',
    a: 'Snap clear, well-lit front & back photos of your circuit board (or a close-up of a broken HDMI/USB-C port) plus the model sticker, and send them via our Request Form or Device Wizard. We check visual feasibility for $0 so you never waste money shipping a non-repairable board.'
  },
  {
    cat: 'console',
    q: 'What if my device or problem isn\'t listed on your website?',
    a: 'Ask anyway! We handle way more everyday tech and bench electronics than we can fit on one page — pick "Not Sure / Other" in our form, type anything into our Device Wizard (/wizard), or submit a question right below.'
  },
  {
    cat: 'wifi',
    q: 'How does the 2027 Diagnostic Credit Special work for Home & Office Tech?',
    a: 'When you book a flat-rate Home or Office Wi-Fi / tech checkup (typically $89–$119 CAD), we diagnose the exact root cause and give you a plain-English upfront quote. If you approve an install or upgrade, we credit your diagnostic fee toward the job!'
  },
  {
    cat: 'boards',
    q: 'Who removes and reinstalls HVAC, furnace, or built-in appliance control boards?',
    a: 'For safety and Ontario trade boundaries, you or your licensed HVAC/appliance technician handle disconnecting power and removing/reinstalling the board itself — our London Repair Lab focuses on component-level diagnostics, soldering, bench testing, and ESD-safe return.'
  },
  {
    cat: 'web',
    q: 'Can you help businesses outside London, Ontario?',
    a: 'Yes! Our Digital Studio (websites, online stores, custom apps, Reels & social media) and our Canada-Wide Mail-In Repair Lab serve clients across Ontario and all of Canada.'
  }
];

function esc(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

document.addEventListener('DOMContentLoaded', () => {
  const yearEl = document.getElementById('guidesYear');
  if (yearEl) yearEl.textContent = Math.max(2027, new Date().getFullYear());

  // Mobile nav toggle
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

  const searchInput = document.getElementById('hubSearchInput');
  const filterPills = document.querySelectorAll('#hubFilterPills .filter-pill');
  const resultCountEl = document.getElementById('hubResultCount');
  const howtoGrid = document.getElementById('howtoGrid');
  const qaList = document.getElementById('qaList');
  const faqList = document.getElementById('faqList');

  let activeCat = 'all';
  let searchQuery = '';

  function matchesFilter(cat, searchableText) {
    const catOk = activeCat === 'all' || cat === activeCat;
    const qOk = !searchQuery || searchableText.toLowerCase().includes(searchQuery);
    return catOk && qOk;
  }

  function renderAll() {
    const filteredHowtos = HOWTO_ITEMS.filter((item) =>
      matchesFilter(item.cat, `${item.title} ${item.summary} ${item.steps.join(' ')} ${item.catLabel}`)
    );
    const filteredQa = COMMUNITY_QA.filter((item) =>
      matchesFilter(item.cat, `${item.question} ${item.answer} ${item.asker} ${item.catLabel}`)
    );
    const filteredFaq = FAQ_ITEMS.filter((item) =>
      matchesFilter(item.cat, `${item.q} ${item.a}`)
    );

    const total = filteredHowtos.length + filteredQa.length + filteredFaq.length;
    if (resultCountEl) {
      resultCountEl.textContent = searchQuery || activeCat !== 'all'
        ? `Showing ${total} matching guide(s) & answer(s)`
        : `Showing ${HOWTO_ITEMS.length} guides · ${COMMUNITY_QA.length} public Q&As · ${FAQ_ITEMS.length} FAQs`;
    }

    // 1. Render Quick How-To's & What NOT To Do
    if (filteredHowtos.length) {
      howtoGrid.innerHTML = filteredHowtos.map((item) => {
        const isDont = item.type === 'dont';
        const shareUrl = `https://thirddimensiontek.ca/guides#${item.id}`;
        const fbHref = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
        return `
          <article class="howto-card ${isDont ? 'type-dont' : 'type-howto'}" id="${esc(item.id)}">
            <div class="howto-meta">
              <span class="${isDont ? 'tag-dont' : 'tag-howto'}">${isDont ? 'WHAT NOT TO DO' : 'QUICK HOW-TO'}</span>
              <span class="cat-chip">${esc(item.catLabel)}</span>
            </div>
            <h3>${esc(item.title)}</h3>
            <p class="howto-summary">${esc(item.summary)}</p>
            <details class="howto-details">
              <summary>Read Full Plain-English Tip</summary>
              <ul>
                ${item.steps.map((s) => `<li>${esc(s)}</li>`).join('')}
              </ul>
            </details>
            <div class="howto-card-foot">
              <a href="${fbHref}" target="_blank" rel="noopener noreferrer" class="mini-action-btn">Share on Facebook</a>
              <button type="button" class="mini-action-btn copy-tip-btn" data-url="${esc(shareUrl)}">Copy Link</button>
            </div>
          </article>
        `;
      }).join('');
    } else {
      howtoGrid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">No matching How-To guides yet — ask us your question in the Public Q&amp;A box below!</div>`;
    }

    // 2. Render Community Public Q&A
    if (filteredQa.length) {
      qaList.innerHTML = filteredQa.map((item) => `
        <article class="qa-card" id="${esc(item.id)}">
          <div class="qa-question-row">
            <div>
              <span class="qa-asker">${esc(item.asker)} · ${esc(item.catLabel)}</span>
              <h3 class="qa-q-title">"${esc(item.question)}"</h3>
            </div>
            <span class="pill">${esc(item.date)}</span>
          </div>
          <div class="qa-answer-box accent-${esc(item.accent)}">
            <div class="qa-answer-badge">
              <span class="dot dot-${esc(item.accent)}"></span>
              <span>ANSWERED BY THIRD DIMENSION TEK</span>
            </div>
            <p>${esc(item.answer)}</p>
          </div>
        </article>
      `).join('');
    } else {
      qaList.innerHTML = `<div class="empty-state">No public Q&amp;As match that search yet — submit your question below and we'll answer it publicly!</div>`;
    }

    // 3. Render FAQ Accordion
    if (filteredFaq.length) {
      faqList.innerHTML = filteredFaq.map((item, idx) => `
        <details class="faq-item" ${idx === 0 && !searchQuery ? 'open' : ''}>
          <summary>${esc(item.q)}</summary>
          <p>${esc(item.a)}</p>
        </details>
      `).join('');
    } else {
      faqList.innerHTML = `<div class="empty-state">No FAQs match that filter — ask us directly below or try our Device Wizard!</div>`;
    }

    // Bind Copy Link buttons
    document.querySelectorAll('.copy-tip-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(btn.dataset.url || window.location.href);
          btn.textContent = 'Link Copied!';
          setTimeout(() => { btn.textContent = 'Copy Link'; }, 1600);
        } catch {
          btn.textContent = 'Copied';
        }
      });
    });
  }

  filterPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      filterPills.forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');
      activeCat = pill.dataset.cat || 'all';
      renderAll();
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', () => {
      searchQuery = searchInput.value.trim().toLowerCase();
      renderAll();
    });
  }

  renderAll();

  // Pull live approved Public Q&As published from 3DT Ops Suite
  if (window.location.protocol !== 'file:') {
    fetch('/api/public-qa')
      .then((r) => r.json())
      .then((data) => {
        if (!data || !Array.isArray(data.items) || !data.items.length) return;
        const mapped = data.items.map((row) => {
          const catRaw = String(row.category || '');
          let cat = 'wifi';
          let accent = 'cyan';
          if (/console|hdmi|usb-c/i.test(catRaw)) { cat = 'console'; accent = 'amber'; }
          else if (/appliance|board|hvac|spa/i.test(catRaw)) { cat = 'boards'; accent = 'amber'; }
          else if (/website|store|social/i.test(catRaw)) { cat = 'web'; accent = 'indigo'; }
          return {
            id: `qa-live-${row.id}`,
            cat,
            catLabel: catRaw || 'Community Q&A',
            accent,
            asker: `${row.asker_name || 'Local Neighbour'}${row.city ? ` · ${row.city}` : ''}`,
            date: 'Answered Live',
            question: row.question || '',
            answer: row.answer || ''
          };
        });
        COMMUNITY_QA.unshift(...mapped);
        renderAll();
      })
      .catch(() => { /* fallback to featured Q&As */ });
  }

  // ========================================================================
  // PUBLIC Q&A MODERATED SUBMISSION -> /api/intake (3DT Request Log + Gmail)
  // ========================================================================
  const qaForm = document.getElementById('publicQaForm');
  const qaStatus = document.getElementById('qaFormStatus');
  const qaSubmitBtn = document.getElementById('qaSubmitBtn');

  function showQaStatus(type, html) {
    qaStatus.className = `form-status ${type}`;
    qaStatus.innerHTML = html;
    qaStatus.removeAttribute('hidden');
  }

  if (qaForm) {
    qaForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      qaStatus.setAttribute('hidden', '');

      const hp = document.getElementById('qaHp');
      if (hp && hp.value.trim() !== '') {
        showQaStatus('success', 'Thanks! Your question has been submitted for review.');
        qaForm.reset();
        return;
      }

      const askerName = document.getElementById('qaName').value.trim();
      const city = document.getElementById('qaCity').value.trim();
      const category = document.getElementById('qaCategory').value;
      const email = document.getElementById('qaEmail').value.trim();
      const question = document.getElementById('qaQuestion').value.trim();

      if (!askerName || !question) {
        showQaStatus('error', 'Please enter your first name (or initials) and your question.');
        return;
      }

      let targetDiv = 'General / Other Inquiry';
      if (category.includes('Wi-Fi')) targetDiv = 'DIV.01 Field Systems';
      else if (category.includes('Websites')) targetDiv = 'DIV.02 Digital Studio';
      else if (category.includes('Console') || category.includes('Appliance')) targetDiv = 'DIV.03 Hardware & PCB Lab';

      const payload = {
        source: 'Public Q&A Hub',
        division: targetDiv,
        full_name: askerName,
        city_area: city || 'London, ON area',
        phone: 'Public Q&A Submission',
        email: email || 'No email (Public Q&A only)',
        reply_method: email ? 'Public Post + Private Email Ping' : 'Public Q&A Post',
        custom_topic: `PUBLIC Q&A [${category}]`,
        website_hp: hp ? hp.value.trim() : '',
        'cf-turnstile-response': window.TDT_TURNSTILE ? window.TDT_TURNSTILE.getToken('qaTurnstile') : '',
        details: `PUBLIC QUESTION SUBMITTED BY ${askerName} (${city || 'Local Visitor'}):\n\n"${question}"\n\n(Approved answers may be posted on thirddimensiontek.ca/guides & Facebook — private email is never published.)`
      };

      qaSubmitBtn.disabled = true;
      qaSubmitBtn.textContent = 'Submitting Question...';

      if (window.location.protocol === 'file:') {
        setTimeout(() => {
          showQaStatus('success', `<strong>Local Preview Mode:</strong> Public question from <strong>${esc(askerName)}</strong> validated! On thirddimensiontek.ca this goes straight into your moderated 3DT Request Log.`);
          qaForm.reset();
          qaSubmitBtn.disabled = false;
          qaSubmitBtn.textContent = 'Submit Public Question';
        }, 300);
        return;
      }

      try {
        const res = await fetch('/api/intake', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.ok) throw new Error(data.error || 'Unable to submit right now.');

        const ticketNote = data.ticketId ? ` (Ref <strong>${esc(data.ticketId)}</strong>)` : '';
        showQaStatus(
          'success',
          `<strong>Question Received${ticketNote}!</strong> Thanks, ${esc(askerName)} — a Third Dimension Tek specialist will review it and post a plain-English answer publicly as soon as we're able${email ? ' (and ping your email privately when it\'s up!)' : '.'}`
        );
        qaForm.reset();
      } catch (err) {
        showQaStatus(
          'error',
          `Couldn't submit automatically (${esc(err.message)}). Feel free to email your question to <a href="mailto:contact@thirddimensiontek.ca" style="color:#00D4FF;text-decoration:underline;">contact@thirddimensiontek.ca</a>!`
        );
      } finally {
        if (window.TDT_TURNSTILE) window.TDT_TURNSTILE.reset('qaTurnstile');
        qaSubmitBtn.disabled = false;
        qaSubmitBtn.textContent = 'Submit Public Question';
      }
    });
  }
});
