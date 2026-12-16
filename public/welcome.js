/**
 * Third Dimension Tek — TEK-BOT Interactive Experience (v2)
 * ---------------------------------------------------------
 * - Calls real multi-turn Cloudflare Workers AI (/api/chat) when deployed live
 * - Uses an upgraded multi-intent local brain when previewed offline via file://
 * - 5 animated expressions, clickable screen easter eggs, optional WebAudio retro SFX,
 *   16 categorized quick prompts, and 1-click inline ticket handoff to /api/intake!
 */

const BOOT_SEQUENCE = [
  { html: '<span class="dim-tag">[0.08s]</span> &gt; BOOTING <span class="ok-tag">THIRD_DIMENSION_TEK</span> CORE v2.0 ...', pct: 22, delay: 230 },
  { html: '<span class="dim-tag">[0.40s]</span> &gt; CONNECTING <span class="ok-tag">HOME_AND_OFFICE_TECH</span> (LONDON_ON) ... <span class="ok-tag">[OK]</span>', pct: 46, delay: 380 },
  { html: '<span class="dim-tag">[0.78s]</span> &gt; LOADING <span class="indigo-tag">DIGITAL_AND_SOCIAL_STUDIO</span> ... <span class="ok-tag">[OK]</span>', pct: 68, delay: 380 },
  { html: '<span class="dim-tag">[1.18s]</span> &gt; CALIBRATING <span class="amber-tag">APPLIANCE_AND_PCB_LAB</span> ... <span class="ok-tag">[OK]</span>', pct: 88, delay: 380 },
  { html: '<span class="dim-tag">[1.58s]</span> &gt; WAKING <span class="ok-tag">TEK-BOT.AI</span> ... <span class="ok-tag">SMILE READY!</span>', pct: 100, delay: 420 }
];

const OPTION_CATEGORIES = {
  home: [
    { dot: 'dot-cyan', label: 'Fix slow or dead Wi-Fi rooms', q: 'My home Wi-Fi is slow or keeps dropping in the basement and bedrooms.' },
    { dot: 'dot-cyan', label: 'Install security cameras / doorbell', q: 'Can you install security cameras or a video doorbell without monthly cloud fees?' },
    { dot: 'dot-cyan', label: 'Smart lights (12–24V) acting up', q: 'My low-voltage 12-24V smart lights are flickering or won\'t connect.' },
    { dot: 'dot-cyan', label: 'Add water leak detection sensors', q: 'I want smart water leak sensors under my sink or basement that alert my phone.' }
  ],
  business: [
    { dot: 'dot-indigo', label: 'Build a done-for-you website', q: 'I need a clean, done-for-you website for my business with email and Google setup.' },
    { dot: 'dot-indigo', label: 'Online store & bold Reels/socials', q: 'Can you build an online storefront and help my social media stand out with bold Reels?' },
    { dot: 'dot-cyan', label: 'Clean up messy office Wi-Fi & rack', q: 'Our small business Wi-Fi and network closet are a mess — do you fix that?' },
    { dot: 'dot-cyan', label: 'Ongoing business care plan', q: 'Do you offer monthly or quarterly tech maintenance plans with priority support?' }
  ],
  repair: [
    { dot: 'dot-amber', label: 'Broken washer, fridge, or dryer', q: 'My home appliance stopped working properly — do you repair appliances?' },
    { dot: 'dot-amber', label: 'Mail in an AC / HVAC control board', q: 'My AC control board has a blown capacitor/relay — how does mail-in repair work?' },
    { dot: 'dot-amber', label: 'Design & build a custom PCB', q: 'I have an idea for a custom circuit board (PCB) — can you design, build, and test it?' },
    { dot: 'dot-amber', label: 'Other specialized electronics', q: 'I have a weird specialized electronic device that broke — will you take a look?' }
  ],
  quick: [
    { dot: 'dot-muted', label: 'Do you do 120V outlets or plumbing?', q: 'Do you wire 120V electrical outlets or cut plumbing pipes?' },
    { dot: 'dot-muted', label: 'Where are you located / service area?', q: 'Where is Third Dimension Tek located and what areas do you cover?' },
    { dot: 'dot-muted', label: 'How does your pricing work?', q: 'How does pricing work for diagnostics, websites, and repairs?' },
    { dot: 'dot-muted', label: 'Do you repair mobile phones?', q: 'Do you do phone screen or battery replacements?' }
  ]
};

const PET_REACTIONS = [
  { mood: 'excited', label: 'HEHE, THAT TICKLES!', text: "Hehe, careful — don't smudge my screen! Now, what tech mystery are we solving today?" },
  { mood: 'wink', label: 'BEEP BOOP!', text: "Beep boop! Running a quick scan... yep, 100% chance we can make your tech life easier." },
  { mood: 'excited', label: 'SOLDER READY!', text: "Fun fact: I run on clean code, good Wi-Fi, and freshly replaced capacitors." },
  { mood: 'curious', label: 'HMM?', text: "Poking the computer usually means something at home is acting up — tell me what broke!" }
];

/* Subtle Optional Retro WebAudio Synth (Zero external files) */
let sfxEnabled = false;
let audioCtx = null;

function playTone(freq, duration = 0.08, type = 'sine', gainVal = 0.04) {
  if (!sfxEnabled) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(gainVal, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch { /* audio blocked */ }
}

function playHappyChime() {
  playTone(523.25, 0.08, 'triangle', 0.04);
  setTimeout(() => playTone(659.25, 0.08, 'triangle', 0.04), 70);
  setTimeout(() => playTone(783.99, 0.12, 'triangle', 0.04), 140);
}

/* Smarter Offline Local Fallback (used only when opened as file:// or if /api/chat is offline) */
function offlineSmartReply(rawText) {
  const q = rawText.toLowerCase();

  if (/(120v|240v|outlet|breaker|panel|electrician|plumber|cut pipe|plumbing pipe|wall switch)/.test(q)) {
    return {
      mood: 'curious',
      suggestedDiv: 'div1',
      reply: "Good catch asking! We're not licensed electricians or plumbers, so 120V/240V wall wiring and cutting pipes stay with licensed trades. We DO handle 12–24V low-voltage smart lighting, Wi-Fi, cameras, and non-invasive smart water leak sensors! Is your setup low-voltage or plug-in?"
    };
  }
  if (/(wifi|wi-fi|internet|slow|buffering|drops|router|modem|mesh|ethernet|dead zone|basement|signal|zoom|lag)/.test(q)) {
    return {
      mood: 'excited',
      suggestedDiv: 'div1',
      reply: "Oh, we fix bad Wi-Fi all the time! In London & surrounding areas, we do a flat-rate checkup to find why your signal drops, then install reliable, field-tested access points or routers so every room stays rock solid. Is this for your home or a business?"
    };
  }
  if (/(camera|doorbell|security|cctv|ring|reolink|lock|alarm|motion)/.test(q)) {
    return {
      mood: 'excited',
      suggestedDiv: 'div1',
      reply: "Yep — security cameras and smart doorbells are right in our wheelhouse! We can set up crisp wired or Wi-Fi cameras with local recording (no forced monthly cloud fees). Want to tell me roughly how many cameras or entryways you want covered?"
    };
  }
  if (/(water|leak|flood|sump|sink|moisture|shutoff)/.test(q)) {
    return {
      mood: 'excited',
      suggestedDiv: 'div1',
      reply: "Smart move! We install non-invasive water & leak detection sensors under sinks, in basements, and in business back rooms so your phone alerts you instantly before water causes damage. (No pipe-cutting needed!)"
    };
  }
  if (/(light|led|strip|flicker|dimmer|12v|24v|landscape|smart home|hub|thermostat)/.test(q)) {
    return {
      mood: 'wink',
      suggestedDiv: 'div1',
      reply: "We love fixing finicky smart tech! As long as it's 12–24V low-voltage or smart-connected lighting/hubs (not 120V high-voltage house wiring), we can troubleshoot why it's flickering or offline and get it running smoothly. What kind of lights are giving you trouble?"
    };
  }
  if (/(website|web site|store|shop|ecommerce|social|reel|tiktok|instagram|facebook|marketing|logo|brand|seo|google)/.test(q)) {
    return {
      mood: 'excited',
      suggestedDiv: 'div2',
      reply: "Our Digital Studio is built for exactly that! We do simple, done-for-you business websites and online stores (domain, business email, booking & Google all wired up), plus bold short-form Reels & social campaigns so your brand stands out. Are you launching fresh or upgrading an existing business?"
    };
  }
  if (/(pcb|circuit|schematic|custom board|prototype|design a board|microcontroller|arduino|esp32)/.test(q)) {
    return {
      mood: 'excited',
      suggestedDiv: 'div3',
      reply: "Now you're speaking my language! Our Hardware Lab designs, fabricates, hand-assembles, and bench-tests custom PCBs from plain-English idea to working board — priced cleanly by milestone. Tell me a sentence or two about what you want your board to do!"
    };
  }
  if (/(mail|ship|send in|rma|canada)/.test(q)) {
    return {
      mood: 'wink',
      suggestedDiv: 'div3',
      reply: "Mail-in repair across Canada is super easy: 1) Send top & bottom photos of your board first (free check before you ship!). 2) We send a ticket # and packing guide. 3) We replace the failed parts, bench-test it, and ship it back in an anti-static bag. What board are you looking to send in?"
    };
  }
  if (/(appliance|washer|dryer|fridge|refrigerator|freezer|dishwasher|oven|stove|microwave|ac |air conditioner|hvac|furnace|control board|capacitor|relay|solder|power supply|won't turn on|not spinning|clicking|burnt|dead|broken|fix|repair)/.test(q)) {
    return {
      mood: 'excited',
      suggestedDiv: 'div3',
      reply: "Yes — we repair appliances, HVAC/AC control boards, and specialized electronics! Tons of dead units just need a bad capacitor, relay, sensor, or board trace replaced instead of a $500–$1,000 replacement. What's the appliance or board doing (or not doing) right now?"
    };
  }
  if (/(phone|iphone|samsung|ipad|screen|battery)/.test(q)) {
    return {
      mood: 'curious',
      suggestedDiv: 'div3',
      reply: "Our main focus is appliances, control boards, specialized electronics, and custom PCBs — though we occasionally review other devices case-by-case after seeing photos. Send a quick note to our team and we'll give you a straight answer!"
    };
  }
  if (/(price|cost|how much|rate|quote|fee|plan|maintenance)/.test(q)) {
    return {
      mood: 'wink',
      suggestedDiv: 'div1',
      reply: "We keep pricing simple and upfront: Home & Office Tech uses a flat-rate checkup + hourly labor/tested gear (plus optional care plans); Websites use simple turnkey packages; Repairs start with a free photo pre-check before you commit to anything!"
    };
  }
  if (/(where|london|ontario|area|far|travel|hours|schedule|book)/.test(q)) {
    return {
      mood: 'excited',
      suggestedDiv: 'div1',
      reply: "We're based right in London, Ontario! We do on-site visits across London & surrounding areas (scheduled easily with clear arrival windows), and we serve all of Canada for websites, social media, mail-in control board repairs, and custom PCBs."
    };
  }
  if (/(hi|hello|hey|good|great|doing well|how are you|sup|yo)/.test(q)) {
    return {
      mood: 'excited',
      suggestedDiv: 'div1',
      reply: "Doing awesome over here — all circuits nominal! What's on your mind today: home/office Wi-Fi & cameras, a website or social campaign, a broken appliance/control board, or a custom PCB?"
    };
  }

  return {
    mood: 'curious',
    suggestedDiv: 'div1',
    reply: "Ooh, tell me a tiny bit more! Is this something at your home/office (like Wi-Fi, cameras, lights, or a broken appliance/board), or something online (like a website or social media)? Or hit 'Send Chat to a Real Tech' below and a human specialist will review it right away!"
  };
}

document.addEventListener('DOMContentLoaded', () => {
  const bootTerminal = document.getElementById('bootTerminal');
  const termLines = document.getElementById('termLines');
  const bootPercent = document.getElementById('bootPercent');
  const botExperience = document.getElementById('botExperience');
  const skipBootBtn = document.getElementById('skipBootBtn');
  const replayBootBtn = document.getElementById('replayBootBtn');
  const sfxToggleBtn = document.getElementById('sfxToggleBtn');
  const petBotBtn = document.getElementById('petBotBtn');
  const catTabs = document.querySelectorAll('#catTabs .cat-tab');
  const botOptionsGrid = document.getElementById('botOptionsGrid');
  const botThread = document.getElementById('botThread');
  const botInputForm = document.getElementById('botInputForm');
  const botTextInput = document.getElementById('botTextInput');
  const botAskBtn = document.getElementById('botAskBtn');
  const botMoodLabel = document.getElementById('botMoodLabel');
  const aiModeNote = document.getElementById('aiModeNote');
  const handoffDrawer = document.getElementById('handoffDrawer');
  const openHandoffBtn = document.getElementById('openHandoffBtn');
  const closeHandoffBtn = document.getElementById('closeHandoffBtn');
  const hoStatus = document.getElementById('hoStatus');
  const hoSubmitBtn = document.getElementById('hoSubmitBtn');

  const faces = {
    normal: document.getElementById('face-normal'),
    excited: document.getElementById('face-excited'),
    thinking: document.getElementById('face-thinking'),
    wink: document.getElementById('face-wink'),
    curious: document.getElementById('face-curious')
  };

  let timers = [];
  let moodTimer = null;
  let petIndex = 0;
  let lastSuggestedDiv = 'div1';
  let alertState = { generalAlertSent: false, contactAlertSent: false };
  const conversationHistory = [];

  if (aiModeNote && window.location.protocol === 'file:') {
    aiModeNote.textContent = 'Local Preview Mode (Smart Local Brain) · Full Cloudflare Workers AI activates automatically once pushed live!';
  }

  function setFace(faceName, statusText, resetMs = 0) {
    Object.entries(faces).forEach(([k, el]) => {
      if (el) el.style.display = k === faceName ? 'block' : 'none';
    });
    if (botMoodLabel && statusText) botMoodLabel.textContent = statusText;

    clearTimeout(moodTimer);
    if (resetMs > 0) {
      moodTimer = setTimeout(() => {
        setFace('normal', 'ONLINE · READY TO HELP', 0);
      }, resetMs);
    }
  }

  function clearTimers() {
    timers.forEach((t) => clearTimeout(t));
    timers = [];
  }

  function showBotImmediately() {
    clearTimers();
    playHappyChime();
    if (bootTerminal) {
      bootTerminal.classList.add('fade-out');
      setTimeout(() => {
        bootTerminal.setAttribute('hidden', '');
        bootTerminal.classList.remove('fade-out');
        if (botExperience) botExperience.removeAttribute('hidden');
        setFace('excited', 'OH, HI THERE!', 2000);
      }, 220);
    }
  }

  function runBootAnimation() {
    clearTimers();
    if (botExperience) botExperience.setAttribute('hidden', '');
    if (bootTerminal) {
      bootTerminal.removeAttribute('hidden');
      bootTerminal.classList.remove('fade-out');
    }
    if (termLines) {
      termLines.innerHTML = '<div class="boot-progress-wrap"><div class="boot-progress-bar" id="bootBar"></div></div>';
    }
    if (bootPercent) bootPercent.textContent = 'INITIALIZING... 0%';

    let elapsed = 100;
    BOOT_SEQUENCE.forEach((step, idx) => {
      const t = setTimeout(() => {
        if (!termLines) return;
        const barWrap = termLines.querySelector('.boot-progress-wrap');
        const line = document.createElement('div');
        line.className = 'term-line';
        line.innerHTML = step.html;
        termLines.insertBefore(line, barWrap);

        const bar = document.getElementById('bootBar');
        if (bar) bar.style.width = `${step.pct}%`;
        if (bootPercent) bootPercent.textContent = step.pct === 100 ? 'SYSTEM READY · 100%' : `INITIALIZING... ${step.pct}%`;
        playTone(320 + idx * 70, 0.05, 'square', 0.02);
      }, elapsed);
      timers.push(t);
      elapsed += step.delay;
    });

    timers.push(setTimeout(showBotImmediately, elapsed + 300));
  }

  function renderCategory(catKey) {
    const items = OPTION_CATEGORIES[catKey] || OPTION_CATEGORIES.home;
    catTabs.forEach((t) => t.classList.toggle('active', t.dataset.cat === catKey));
    if (!botOptionsGrid) return;

    botOptionsGrid.innerHTML = items.map((item, idx) => `
      <button type="button" class="bot-opt-btn" data-cat="${catKey}" data-idx="${idx}">
        <span class="dot ${item.dot}"></span>
        <span>${item.label}</span>
      </button>
    `).join('');

    botOptionsGrid.querySelectorAll('.bot-opt-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const chosen = items[Number(btn.dataset.idx)];
        if (chosen) askBot(chosen.q);
      });
    });
  }

  function appendMessage(role, text, showHandoffAction = false) {
    if (!botThread) return;
    botThread.removeAttribute('hidden');
    const div = document.createElement('div');
    div.className = `chat-msg ${role === 'user' ? 'chat-msg-user' : 'chat-msg-bot'}`;
    div.textContent = text;

    if (role === 'bot' && showHandoffAction) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chat-action-btn';
      btn.textContent = 'Send This to a Real 3DT Tech →';
      btn.addEventListener('click', () => {
        if (handoffDrawer) {
          handoffDrawer.removeAttribute('hidden');
          handoffDrawer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      });
      div.appendChild(document.createElement('br'));
      div.appendChild(btn);
    }

    botThread.appendChild(div);
    botThread.scrollTop = botThread.scrollHeight;
  }

  async function askBot(userText) {
    const clean = userText.trim();
    if (!clean) return;

    playTone(440, 0.05, 'sine', 0.03);
    appendMessage('user', clean);
    conversationHistory.push({ role: 'user', content: clean });

    setFace('thinking', 'THINKING...', 0);
    if (botAskBtn) { botAskBtn.disabled = true; botAskBtn.textContent = '...'; }

    let result = null;

    // Live Cloudflare Workers AI when served over HTTP(S)
    if (window.location.protocol !== 'file:') {
      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: conversationHistory,
            alertState,
            pageSource: 'TEK-BOT Welcome (/welcome)'
          })
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok && data.ok && data.reply) {
          if (data.alertState) alertState = data.alertState;
          result = {
            reply: data.reply,
            mood: data.mood || 'excited',
            suggestedDiv: data.suggestedDiv || 'div1',
            contactCaptured: Boolean(data.teamNotified && data.hasContact)
          };
        }
      } catch {
        /* falls back cleanly to local brain */
      }
    }

    if (!result) {
      await new Promise((r) => setTimeout(r, 320));
      result = offlineSmartReply(clean);
    }

    lastSuggestedDiv = result.suggestedDiv || 'div1';
    conversationHistory.push({ role: 'assistant', content: result.reply });

    const moodLabels = {
      excited: 'HAPPY TO HELP!',
      wink: 'GOTCHA COVERED!',
      curious: 'TELL ME MORE!'
    };
    const finalStatus = result.contactCaptured
      ? 'SENT STRAIGHT TO OUR TEAM!'
      : (moodLabels[result.mood] || 'ONLINE · READY');
    setFace(result.mood || 'excited', finalStatus, 3800);
    playHappyChime();
    appendMessage('bot', result.reply, !result.contactCaptured);

    if (botAskBtn) { botAskBtn.disabled = false; botAskBtn.textContent = 'Ask'; }
  }

  // Clickable Smiley Computer Easter Eggs
  if (petBotBtn) {
    petBotBtn.addEventListener('click', () => {
      const react = PET_REACTIONS[petIndex % PET_REACTIONS.length];
      petIndex += 1;
      playHappyChime();
      setFace(react.mood, react.label, 2800);
      appendMessage('bot', react.text, false);
    });
  }

  // SFX Toggle
  if (sfxToggleBtn) {
    sfxToggleBtn.addEventListener('click', () => {
      sfxEnabled = !sfxEnabled;
      sfxToggleBtn.textContent = sfxEnabled ? 'SFX: ON' : 'SFX: OFF';
      sfxToggleBtn.classList.toggle('active-toggle', sfxEnabled);
      if (sfxEnabled) playHappyChime();
    });
  }

  if (skipBootBtn) skipBootBtn.addEventListener('click', showBotImmediately);
  if (replayBootBtn) replayBootBtn.addEventListener('click', runBootAnimation);

  catTabs.forEach((tab) => {
    tab.addEventListener('click', () => renderCategory(tab.dataset.cat));
  });

  if (botInputForm && botTextInput) {
    botInputForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = botTextInput.value;
      botTextInput.value = '';
      askBot(val);
    });
  }

  // Inline Handoff to Real /api/intake Ticket
  if (openHandoffBtn && handoffDrawer) {
    openHandoffBtn.addEventListener('click', () => {
      handoffDrawer.removeAttribute('hidden');
      handoffDrawer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  }
  if (closeHandoffBtn && handoffDrawer) {
    closeHandoffBtn.addEventListener('click', () => handoffDrawer.setAttribute('hidden', ''));
  }

  if (handoffDrawer) {
    handoffDrawer.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (hoStatus) hoStatus.setAttribute('hidden', '');

      const full_name = document.getElementById('hoName').value.trim();
      const phone = document.getElementById('hoPhone').value.trim();
      const email = document.getElementById('hoEmail').value.trim();
      const reply_method = document.getElementById('hoReply').value;

      if (!full_name || !phone || !email) {
        hoStatus.className = 'form-status error';
        hoStatus.textContent = 'Please enter your name, phone number, and email.';
        hoStatus.removeAttribute('hidden');
        return;
      }

      const divMap = {
        div1: 'DIV.01 Field Systems',
        div2: 'DIV.02 Digital Studio',
        div3: 'DIV.03 Hardware & PCB Lab'
      };
      const transcript = conversationHistory.length
        ? conversationHistory.map((m) => `${m.role === 'user' ? 'Customer' : 'TEK-BOT'}: ${m.content}`).join('\n')
        : 'Customer opened quick handoff from TEK-BOT welcome page.';

      hoSubmitBtn.disabled = true;
      hoSubmitBtn.textContent = 'Sending...';

      if (window.location.protocol === 'file:') {
        setTimeout(() => {
          setFace('excited', 'TICKET PREVIEWED!', 3000);
          hoStatus.className = 'form-status success';
          hoStatus.innerHTML = `<strong>Local Preview:</strong> Ready to send <strong>${divMap[lastSuggestedDiv]}</strong> chat transcript for <strong>${full_name}</strong> (Reply via ${reply_method}) once pushed live to Cloudflare!`;
          hoStatus.removeAttribute('hidden');
          hoSubmitBtn.disabled = false;
          hoSubmitBtn.textContent = 'Send Chat to Specialist →';
        }, 300);
        return;
      }

      try {
        const res = await fetch('/api/intake', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            source: 'TEK-BOT Welcome',
            division: divMap[lastSuggestedDiv] || 'DIV.01 Field Systems',
            full_name,
            phone,
            email,
            reply_method,
            details: transcript
          })
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.ok) throw new Error(data.error || 'Could not submit right now.');

        setFace('excited', 'SENT TO OUR TEAM!', 4000);
        playHappyChime();
        hoStatus.className = 'form-status success';
        hoStatus.innerHTML = `<strong>Ticket Logged${data.ticketId ? ' (' + data.ticketId + ')' : ''}!</strong> A real Third Dimension Tek specialist now has our chat summary and will follow up via <strong>${reply_method}</strong>.`;
        hoStatus.removeAttribute('hidden');
        handoffDrawer.reset();
      } catch (err) {
        hoStatus.className = 'form-status error';
        hoStatus.textContent = `Could not submit automatically (${err.message}). Please email contact@thirddimensiontek.ca.`;
        hoStatus.removeAttribute('hidden');
      } finally {
        hoSubmitBtn.disabled = false;
        hoSubmitBtn.textContent = 'Send Chat to Specialist →';
      }
    });
  }

  renderCategory('home');
  runBootAnimation();
});
