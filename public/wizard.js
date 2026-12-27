/**
 * Third Dimension Tek — Smart Device, Model & Issue Wizard (/wizard)
 * ------------------------------------------------------------------
 * - Dynamic 5-step flow: Device -> Brand -> Exact Model Finder -> Symptoms -> Fix Plan
 * - Combines an instant real-world Canadian device/model catalog with live
 *   Cloudflare Workers AI (/api/wizard) search for arbitrary brands, partial
 *   model numbers, visual descriptions, and plain-English diagnostics.
 * - Submits full diagnostic summary directly to /api/intake (Sheets + Gmail).
 */

const DEVICE_CATALOG = [
  {
    id: 'console',
    icon: '🎮',
    label: 'Game Console',
    sub: 'PS4, PS5, Xbox, Nintendo Switch, Steam Deck',
    defaultDiv: 'div3',
    stickerTip: 'Look on the back or bottom near the power cord or barcode for a code like CUH-2215A, CFI-1215A, Model 1882, or HAC-001.',
    brands: ['Sony PlayStation', 'Microsoft Xbox', 'Nintendo', 'Valve (Steam Deck)', 'ASUS / Lenovo Handheld', 'Retro (Sega / Atari / N64)'],
    symptoms: [
      'No picture / TV says No Signal',
      'HDMI port looks bent, pushed in, or loose',
      'USB-C / charging port won\'t charge or is loose',
      'Turns on (blue/white light) then shuts off',
      'Completely dead / no power at all',
      'Loud jet-engine fan / overheating warning',
      'Disc drive won\'t take or read discs',
      'Controller drift or broken port'
    ]
  },
  {
    id: 'appliance',
    icon: '🧺',
    label: 'Home Appliance',
    sub: 'Washer, Dryer, Fridge, Dishwasher, Oven / Stove',
    defaultDiv: 'div3',
    stickerTip: 'Check inside the door frame/rim (washers, dryers, dishwashers, ovens) or inside the upper-right fridge wall for the white/silver Model # tag.',
    brands: ['Samsung', 'LG', 'Whirlpool', 'Maytag', 'GE', 'Bosch', 'Frigidaire', 'KitchenAid', 'Kenmore', 'Electrolux', 'Miele'],
    symptoms: [
      'Completely dead / control panel won\'t light up',
      'Showing an error code or flashing lights',
      'Clicking noise / won\'t start cycle',
      'Not heating (oven/dryer) or not cooling (fridge)',
      'Not draining or spinning properly',
      'Burnt smell or visible dark spot on control board',
      'Buttons / touch panel unresponsive',
      'Trips breaker or randomly shuts off'
    ]
  },
  {
    id: 'hvac',
    icon: '❄️',
    label: 'HVAC / Furnace / AC',
    sub: 'Furnace, Central AC, Heat Pump, Control Board',
    defaultDiv: 'div3',
    stickerTip: 'Look on the metal rating plate inside the furnace blower panel or on the outdoor AC unit cabinet — or directly on the circuit board silkscreen (e.g., HK42FZ..., 50A55-...).',
    brands: ['Carrier', 'Lennox', 'Trane', 'Goodman', 'York', 'Bryant', 'Rheem / Ruud', 'KeepRite / ICP', 'Napoleon', 'Ecobee / Nest Thermostat'],
    symptoms: [
      'Control board has no LED / completely dead',
      'Blinking fault code LED on furnace board',
      'Relay clicking / blower or fan won\'t kick on',
      'Burnt spot or bulging capacitor on board',
      'AC outdoor unit won\'t start or hums',
      'Thermostat blank / losing 24V power',
      'Intermittent heat or cooling dropouts'
    ]
  },
  {
    id: 'spa',
    icon: '♨️',
    label: 'Pool or Hot Tub / Spa',
    sub: 'Spa Pack Control Board, Pool Heater, Salt System',
    defaultDiv: 'div3',
    stickerTip: 'Open the spa equipment panel (with breaker OFF) and check the label on the control pack box (e.g., Balboa VS501Z, BP7, Gecko in.ye-5, Hayward).',
    brands: ['Balboa Water Group', 'Gecko Alliance', 'Hayward', 'Pentair', 'Jacuzzi', 'Sundance Spas', 'Hot Spring / Watkins', 'Arctic Spas'],
    symptoms: [
      'Heater won\'t heat water (burnt heater relay)',
      'Topside keypad dead or garbled display',
      'Pump or jets stuck on / won\'t turn on',
      'Error code (OH, DRY, FLO, SN, HL, etc.)',
      'Visible scorch mark or burnt trace on spa board',
      'GFCI tripping (board/relay suspected)',
      'Salt chlorinator cell/board no power'
    ]
  },
  {
    id: 'network',
    icon: '📡',
    label: 'Wi-Fi, Network & Cameras',
    sub: 'Slow Wi-Fi, Routers, Security Cameras, Doorbells',
    defaultDiv: 'div1',
    stickerTip: 'Check the sticker on the underside or back of your router, modem, NVR box, or camera base (e.g., U6-Pro, Deco XE75, RLC-810A).',
    brands: ['Bell / Rogers / Cogeco Modem', 'Ubiquiti UniFi', 'TP-Link / Deco', 'Asus', 'Netgear / Orbi', 'Amazon Eero', 'Reolink', 'Ring', 'Google Nest', 'Eufy', 'Hikvision / Lorex'],
    symptoms: [
      'Dead Wi-Fi zones (basement, upstairs, garage)',
      'Internet randomly drops or buffers on calls',
      'Security camera offline or won\'t connect',
      'Want local $0/mo camera setup (ditch cloud fees)',
      'Video doorbell won\'t ring or stay online',
      'Messy network closet / need clean Cat6 drops',
      'Need separate office staff & guest Wi-Fi',
      'New Home / Move-In full tech setup'
    ]
  },
  {
    id: 'av',
    icon: '📺',
    label: 'TV, Audio & Electronics',
    sub: 'Smart TV, AV Receiver, Guitar Amp, Power Supply',
    defaultDiv: 'div3',
    stickerTip: 'Check the rear sticker near the HDMI/power inputs for the exact Model Code (e.g., UN65TU7000, AVR-X1700H, Mustang GTX).',
    brands: ['Samsung', 'LG', 'Sony', 'TCL / Hisense', 'Denon / Marantz', 'Yamaha', 'Onkyo', 'Fender / Marshall', 'Bose / Sonos'],
    symptoms: [
      'Broken or loose HDMI / audio / power jack',
      'No power / red standby light blinking',
      'Sound works but screen is black / dim',
      'Receiver shuts off into Protect mode',
      'No audio output / crackling channel',
      'Smart TV / streaming setup or mounting help'
    ]
  },
  {
    id: 'computer',
    icon: '💻',
    label: 'Computer, Laptop & Office',
    sub: 'Laptop Port, Desktop PC, Monitor, Printer, Office Tech',
    defaultDiv: 'div1',
    stickerTip: 'Check the bottom casing of a laptop (or Apple Menu → About This Mac / Windows "System Information") for the model number (e.g., A2337, XPS 9520, ThinkPad T14).',
    brands: ['Apple Mac / MacBook', 'Dell', 'HP', 'Lenovo', 'Asus', 'Acer', 'MSI', 'Microsoft Surface', 'Brother / Canon / Epson Printer'],
    symptoms: [
      'Broken USB-C / charging port or loose DC jack',
      'Broken HDMI or display port on laptop/PC',
      'Printer won\'t connect over Wi-Fi / keeps going offline',
      'Home office / multi-monitor / dock setup help',
      'Won\'t turn on / no charging light',
      'Slow Wi-Fi on office workstations'
    ]
  },
  {
    id: 'smarthome',
    icon: '💡',
    label: 'Smart Home & 12–24V Tech',
    sub: '12–24V Smart Lights, Water Leak Sensors, Smart Hubs',
    defaultDiv: 'div1',
    stickerTip: 'Check the back of the hub, LED controller brick, or sensor battery door for the brand and model code.',
    brands: ['Philips Hue', 'Govee', 'YoLink', 'Aqara', 'Flo / Moen Smart Water', 'Lutron', 'Google Home / Apple Home', 'Home Assistant'],
    symptoms: [
      'Want water leak sensors under sinks / basement',
      '12–24V LED lights flickering or offline',
      'Smart hub / app won\'t pair devices',
      'Smart lock or garage opener setup',
      'Need clean low-voltage wire tidy-up'
    ]
  },
  {
    id: 'other',
    icon: '✨',
    label: 'Something Else / Custom',
    sub: 'Treadmill, espresso machine, commercial gear, website...',
    isOther: true,
    defaultDiv: 'div3',
    stickerTip: 'Check the back, underside, or inside access panel for a rating sticker with "Model" or "Part #".',
    brands: [],
    symptoms: [
      'Completely dead / no power',
      'Broken port, connector, or jack',
      'Burnt component or smell on circuit board',
      'Error code or won\'t finish cycle',
      'Connectivity / Wi-Fi / setup issue',
      'Need a website, online store, or social media help'
    ]
  }
];

/* Curated Real Canadian Hardware Models (Instant suggestions before/alongside AI Search) */
const CURATED_MODELS = {
  'console::Sony PlayStation': [
    { name: 'PlayStation 5 Standard / Digital (Original)', code: 'CFI-10xx / 11xx / 12xx', clue: 'Large curved white panels with 1 solid plate per side; model # printed on bottom edge.', commonIssues: ['Broken HDMI port', 'No video / retimer IC', 'Overheating / liquid metal'] },
    { name: 'PlayStation 5 Slim (Disc or Digital)', code: 'CFI-20xx', clue: 'Smaller chassis with 4 split side panels (black horizontal slit across each side).', commonIssues: ['Broken HDMI port', 'USB-C front port', 'No power'] },
    { name: 'PlayStation 5 Pro', code: 'CFI-70xx', clue: 'Three black fin stripes across the middle of the side plates.', commonIssues: ['HDMI port damage', 'No signal'] },
    { name: 'PlayStation 4 Slim', code: 'CUH-20xx / 21xx / 22xx', clue: 'Matte black, rounded corners, physical press buttons (not touch), compact thin body.', commonIssues: ['Broken HDMI port', 'MN864729 HDMI IC', 'Power supply / BLOD'] },
    { name: 'PlayStation 4 Pro', code: 'CUH-70xx / 71xx / 72xx', clue: 'Three-tier "sandwich" stacked shape, larger square footprint.', commonIssues: ['HDMI port pins bent', 'Loud fan / thermal paste', 'Power supply'] },
    { name: 'PlayStation 4 Original (Fat)', code: 'CUH-10xx / 11xx / 12xx', clue: 'Sharp angled edges; half glossy / half matte top (or matte on 12xx).', commonIssues: ['HDMI port', 'Blue Light of Death', 'Disc drive rollers'] }
  ],
  'console::Microsoft Xbox': [
    { name: 'Xbox Series X', code: 'Model 1882', clue: 'Tall matte-black vertical tower with green-tinted top vent.', commonIssues: ['Broken HDMI 2.1 port', 'No signal / ESD chip', 'Power supply'] },
    { name: 'Xbox Series S', code: 'Model 1883 / 1881', clue: 'Compact white (or 1TB carbon black) box with big circular black fan grille.', commonIssues: ['Broken HDMI port', 'No display', 'Power button board'] },
    { name: 'Xbox One X', code: 'Model 1787', clue: 'Dense flat matte-black console, compact heavy body, no external power brick.', commonIssues: ['TDP158 HDMI retimer IC', 'HDMI port', 'Hard drive / E105 error'] },
    { name: 'Xbox One S', code: 'Model 1681', clue: 'White console with dotted air vents on top half, internal power supply.', commonIssues: ['HDMI port / retimer', 'No power', 'Sync button'] }
  ],
  'console::Nintendo': [
    { name: 'Nintendo Switch (V1 / V2)', code: 'HAC-001 / HAC-001(-01)', clue: '6.2" screen, wide black bezel, narrow kickstand on back.', commonIssues: ['Broken USB-C charging port', 'M92T36 charging IC', 'No TV dock output'] },
    { name: 'Nintendo Switch OLED', code: 'HEG-001', clue: '7" thin-bezel OLED screen with full-width wide adjustable back stand.', commonIssues: ['USB-C port pins', 'No dock video (P13USB)', 'Charging IC'] },
    { name: 'Nintendo Switch Lite', code: 'HDH-001', clue: 'Smaller one-piece handheld — Joy-Cons do not detach.', commonIssues: ['USB-C charging port', 'No charge / M92T36', 'Thumbstick drift'] }
  ],
  'console::Valve (Steam Deck)': [
    { name: 'Steam Deck LCD', code: 'Model 1010', clue: 'Black thumbsticks, black power button, 7" LCD display.', commonIssues: ['USB-C charging port', 'No power / charging IC', 'Bumper button'] },
    { name: 'Steam Deck OLED', code: 'Model 1030', clue: 'Orange power button, all-black sticks, 7.4" OLED screen.', commonIssues: ['USB-C port', 'No charge', 'Button micro-switch'] }
  ],
  'spa::Balboa Water Group': [
    { name: 'Balboa VS Series Spa Pack (VS501Z / VS510SZ)', code: 'VS501Z / 54357 / 54218', clue: 'Metal control box with M7 sensors on heater tube; green/blue main board inside.', commonIssues: ['Burnt heater relay', 'Blown trace / scorch mark', 'Transformer / fuse'] },
    { name: 'Balboa BP Series (BP7 / BP501 / BP2000)', code: 'BP7 / BP501G1 / BP2000', clue: 'Modern black plastic enclosure with Wi-Fi module port & multi-color topside.', commonIssues: ['Heater relay failure', 'Pump relay stuck', 'No power on board'] },
    { name: 'Balboa GS Series (GS501Z / GS510DZ)', code: 'GS501Z / 54513', clue: 'Older metal box with bottom-entry heater tube.', commonIssues: ['Burnt heater relay', 'Bad capacitors', 'Dry/OH false fault'] }
  ],
  'spa::Gecko Alliance': [
    { name: 'Gecko in.ye-5 / in.ye-3 Spa Pack', code: 'in.ye-5 / 0610-2210xx', clue: 'Sleek dark-grey molded pack with colour-coded AMP plugs along the bottom.', commonIssues: ['Heater relay burnt', 'Blown fuse / power rail', 'Pump stuck on'] },
    { name: 'Gecko in.xe / S-Class Pack', code: 'in.xe / SSPA / MSPA', clue: 'Classic boxy spa pack with red/black heater studs or external heater tube.', commonIssues: ['Heater relay', 'Burnt connector', 'No topside power'] }
  ],
  'appliance::Samsung': [
    { name: 'Samsung Front-Load Washer', code: 'WF45 / WF50 / WF53 Series', clue: 'Model tag inside the circular front door rim.', commonIssues: ['Dead main inverter/control board', 'Drain pump / 5C error', 'Door lock switch'] },
    { name: 'Samsung French Door Refrigerator', code: 'RF28 / RF26 / RF23 Series', clue: 'Tag inside upper left/right fresh-food compartment wall.', commonIssues: ['Main PCB / inverter board', 'Ice maker / defrost sensor', 'No cooling'] },
    { name: 'Samsung Electric / Induction Range', code: 'NE59 / NE63 / NX58 Series', clue: 'Tag inside bottom warming drawer frame or oven door rim.', commonIssues: ['Burnt bake/broil relay on control board', 'Display dim/dead', 'SE error'] }
  ],
  'appliance::LG': [
    { name: 'LG Front-Load Washer', code: 'WM3400 / WM3600 / WM4000', clue: 'Tag inside the front door opening.', commonIssues: ['Main control board / EBRxxxx', 'IE / OE / LE errors', 'No power'] },
    { name: 'LG Refrigerator (Linear / Smart Inverter)', code: 'LFXS / LRMVS / LFC Series', clue: 'Tag inside upper right fridge wall.', commonIssues: ['Main PCB / EBRxxxx', 'Fan / defrost board fault', 'Not cooling'] },
    { name: 'LG Dryer (Electric / Gas)', code: 'DLE / DLG / DLEX Series', clue: 'Tag inside dryer door opening.', commonIssues: ['Heater relay on main board', 'Thermal fuse / no heat', 'Dead display'] }
  ],
  'appliance::Whirlpool': [
    { name: 'Whirlpool / Maytag Washer', code: 'WFW / WTW / MVW Series', clue: 'Tag under top lid rim or inside front door frame.', commonIssues: ['Main control board (W10/W11xxxx)', 'F5 / F7 error codes', 'Stuck drain pump'] },
    { name: 'Whirlpool Dishwasher', code: 'WDT750 / WDF520 / WDTA50', clue: 'Tag along inner left or right edge of dishwasher tub.', commonIssues: ['Dead control board', 'Heater relay', 'Keypad unresponsive'] },
    { name: 'Whirlpool Oven / Range', code: 'WFE / WFG / WEE Series', clue: 'Tag inside bottom storage drawer frame.', commonIssues: ['Bake relay burnt on ERC clock board', 'F1E0 / F2E1 error', 'No heat'] }
  ],
  'network::Ubiquiti UniFi': [
    { name: 'UniFi Dream Machine / Cloud Gateway', code: 'UDM-Pro / UDM-SE / UCG-Ultra', clue: 'Silver rackmount or compact white desktop UniFi gateway.', commonIssues: ['VLAN / guest Wi-Fi setup', 'Dropouts / poor tuning', 'Protect NVR camera setup'] },
    { name: 'UniFi Access Points (Wi-Fi 6 / 7)', code: 'U6-Pro / U6-Lite / U7-Pro', clue: 'White ceiling saucer with glowing blue ring.', commonIssues: ['Dead zones / ceiling Cat6 drop', 'PoE switch setup', 'Mesh tuning'] },
    { name: 'UniFi Protect PoE Cameras', code: 'G5 Turret / G5 Bullet / G4 Doorbell', clue: 'Hardwired Ethernet cameras recording locally with $0/mo cloud fees.', commonIssues: ['Clean exterior install', 'NVR setup', 'Offline camera'] }
  ],
  'network::Reolink': [
    { name: 'Reolink PoE Camera + Local NVR Kit', code: 'RLC-810A / RLC-820A / RLN8-410', clue: 'White/black PoE bullet or turret cameras plugged into local NVR box.', commonIssues: ['Clean hidden Cat6 runs', 'App remote viewing setup', '$0/mo recording setup'] },
    { name: 'Reolink Video Doorbell (PoE or Wi-Fi)', code: 'Reolink Doorbell PoE / Wi-Fi', clue: 'Slim black doorbell with microSD slot & local chime.', commonIssues: ['Low-voltage chime wiring', 'Wi-Fi signal drop', 'Mount & setup'] }
  ]
};

const state = {
  step: 1,
  maxReachedStep: 1,
  deviceObj: null,
  deviceName: '',
  brand: '',
  modelName: '',
  modelCode: '',
  symptoms: [],
  errorCode: '',
  whenStarted: '',
  notes: '',
  followups: [],
  diagnosis: null
};

function escHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

document.addEventListener('DOMContentLoaded', () => {
  const yearEl = document.getElementById('wizYear');
  if (yearEl) yearEl.textContent = Math.max(2027, new Date().getFullYear());

  const stepperBtns = document.querySelectorAll('#wizStepper .wiz-step-pill');
  const contextBar = document.getElementById('wizContextBar');
  const crumbsEl = document.getElementById('wizCrumbs');
  const resetBtn = document.getElementById('wizResetBtn');

  const deviceGrid = document.getElementById('deviceGrid');
  const customDeviceBox = document.getElementById('customDeviceBox');
  const customDeviceInput = document.getElementById('customDeviceInput');
  const customDeviceNextBtn = document.getElementById('customDeviceNextBtn');

  const brandStepTitle = document.getElementById('brandStepTitle');
  const brandFilterInput = document.getElementById('brandFilterInput');
  const useTypedBrandBtn = document.getElementById('useTypedBrandBtn');
  const brandAiStatus = document.getElementById('brandAiStatus');
  const brandGrid = document.getElementById('brandGrid');
  const customBrandBox = document.getElementById('customBrandBox');
  const customBrandInput = document.getElementById('customBrandInput');
  const customBrandNextBtn = document.getElementById('customBrandNextBtn');
  const skipBrandBtn = document.getElementById('skipBrandBtn');

  const modelStepTitle = document.getElementById('modelStepTitle');
  const modelSearchInput = document.getElementById('modelSearchInput');
  const modelSearchBtn = document.getElementById('modelSearchBtn');
  const modelAiStatus = document.getElementById('modelAiStatus');
  const stickerTipText = document.getElementById('stickerTipText');
  const modelCardsEl = document.getElementById('modelCards');
  const useExactTypedModelBtn = document.getElementById('useExactTypedModelBtn');
  const skipModelBtn = document.getElementById('skipModelBtn');

  const symptomStepTitle = document.getElementById('symptomStepTitle');
  const symptomChipsEl = document.getElementById('symptomChips');
  const errorCodeInput = document.getElementById('errorCodeInput');
  const whenStartedInput = document.getElementById('whenStartedInput');
  const symptomNotesInput = document.getElementById('symptomNotesInput');
  const runDiagnosisBtn = document.getElementById('runDiagnosisBtn');

  const triageLoading = document.getElementById('triageLoading');
  const triageResults = document.getElementById('triageResults');
  const triageBanner = document.getElementById('triageBanner');
  const triageDivBadge = document.getElementById('triageDivBadge');
  const triagePriceTag = document.getElementById('triagePriceTag');
  const triageHeadline = document.getElementById('triageHeadline');
  const triageSummary = document.getElementById('triageSummary');
  const causeListEl = document.getElementById('causeList');
  const safeChecksListEl = document.getElementById('safeChecksList');
  const followupBox = document.getElementById('followupBox');
  const followupList = document.getElementById('followupList');
  const refineDiagnosisBtn = document.getElementById('refineDiagnosisBtn');
  const photoTipText = document.getElementById('photoTipText');

  const copySummaryBtn = document.getElementById('copySummaryBtn');
  const wizardIntakeForm = document.getElementById('wizardIntakeForm');
  const wizPhotos = document.getElementById('wizPhotos');
  const wizFileFeedback = document.getElementById('wizFileFeedback');
  const wizSubmitBtn = document.getElementById('wizSubmitBtn');
  const wizFormStatus = document.getElementById('wizFormStatus');
  const startAnotherBtn = document.getElementById('startAnotherBtn');

  let currentBrandList = [];
  let currentModels = [];

  // =========================================================================
  // STEP NAVIGATION & BREADCRUMBS
  // =========================================================================
  function updateBreadcrumbs() {
    const items = [];
    if (state.deviceName) items.push(`<span class="wiz-crumb wiz-crumb-cyan">${escHtml(state.deviceName)}</span>`);
    if (state.brand) items.push(`<span class="wiz-crumb">${escHtml(state.brand)}</span>`);
    if (state.modelName) {
      const mText = state.modelCode ? `${state.modelName} (${state.modelCode})` : state.modelName;
      items.push(`<span class="wiz-crumb wiz-crumb-amber">${escHtml(mText)}</span>`);
    }
    if (items.length) {
      crumbsEl.innerHTML = items.join(' <span style="color:var(--text-muted)">›</span> ');
      contextBar.removeAttribute('hidden');
    } else {
      contextBar.setAttribute('hidden', '');
    }
  }

  function goToStep(stepNum) {
    state.step = stepNum;
    if (stepNum > state.maxReachedStep) state.maxReachedStep = stepNum;

    for (let i = 1; i <= 5; i++) {
      const pane = document.getElementById(`step-${i}`);
      if (pane) pane.toggleAttribute('hidden', i !== stepNum);
    }

    stepperBtns.forEach((btn) => {
      const s = Number(btn.dataset.step);
      btn.classList.toggle('active', s === stepNum);
      btn.classList.toggle('done', s < stepNum);
      btn.disabled = s > state.maxReachedStep;
    });

    updateBreadcrumbs();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  stepperBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = Number(btn.dataset.step);
      if (target <= state.maxReachedStep) goToStep(target);
    });
  });

  document.querySelectorAll('[data-goto]').forEach((btn) => {
    btn.addEventListener('click', () => goToStep(Number(btn.dataset.goto)));
  });

  function resetWizard() {
    state.step = 1;
    state.maxReachedStep = 1;
    state.deviceObj = null;
    state.deviceName = '';
    state.brand = '';
    state.modelName = '';
    state.modelCode = '';
    state.symptoms = [];
    state.errorCode = '';
    state.whenStarted = '';
    state.notes = '';
    state.followups = [];
    state.diagnosis = null;

    if (customDeviceInput) customDeviceInput.value = '';
    if (customDeviceBox) customDeviceBox.setAttribute('hidden', '');
    if (brandFilterInput) brandFilterInput.value = '';
    if (modelSearchInput) modelSearchInput.value = '';
    if (errorCodeInput) errorCodeInput.value = '';
    if (whenStartedInput) whenStartedInput.value = '';
    if (symptomNotesInput) symptomNotesInput.value = '';
    if (wizFormStatus) wizFormStatus.setAttribute('hidden', '');
    renderDevices();
    goToStep(1);
  }

  if (resetBtn) resetBtn.addEventListener('click', resetWizard);
  if (startAnotherBtn) startAnotherBtn.addEventListener('click', resetWizard);

  // =========================================================================
  // STEP 1: DEVICE PICKER
  // =========================================================================
  function renderDevices() {
    deviceGrid.innerHTML = DEVICE_CATALOG.map((dev) => `
      <button type="button" class="device-tile ${dev.isOther ? 'device-tile-other' : ''} ${state.deviceObj?.id === dev.id ? 'active' : ''}" data-dev-id="${dev.id}">
        <span class="device-emoji" aria-hidden="true">${dev.icon}</span>
        <strong>${escHtml(dev.label)}</strong>
        <span>${escHtml(dev.sub)}</span>
      </button>
    `).join('');

    deviceGrid.querySelectorAll('.device-tile').forEach((tile) => {
      tile.addEventListener('click', () => {
        const dev = DEVICE_CATALOG.find((d) => d.id === tile.dataset.devId);
        if (!dev) return;
        state.deviceObj = dev;
        deviceGrid.querySelectorAll('.device-tile').forEach((t) => t.classList.remove('active'));
        tile.classList.add('active');

        if (dev.isOther) {
          customDeviceBox.removeAttribute('hidden');
          customDeviceInput.focus();
          return;
        }
        customDeviceBox.setAttribute('hidden', '');
        state.deviceName = dev.label;
        state.brand = '';
        state.modelName = '';
        state.modelCode = '';
        loadStep2Brands(dev, false);
        goToStep(2);
      });
    });
  }

  customDeviceNextBtn.addEventListener('click', () => {
    const typed = customDeviceInput.value.trim();
    if (!typed) {
      customDeviceInput.focus();
      return;
    }
    state.deviceObj = DEVICE_CATALOG.find((d) => d.id === 'other');
    state.deviceName = typed;
    state.brand = '';
    state.modelName = '';
    state.modelCode = '';
    loadStep2Brands(state.deviceObj, true);
    goToStep(2);
  });

  customDeviceInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      customDeviceNextBtn.click();
    }
  });

  // =========================================================================
  // STEP 2: DYNAMIC BRAND PICKER (+ LIVE AI BRAND LOOKUP FOR CUSTOM DEVICES)
  // =========================================================================
  function renderBrandButtons(filterText = '') {
    const q = filterText.trim().toLowerCase();
    const filtered = q
      ? currentBrandList.filter((b) => b.toLowerCase().includes(q))
      : currentBrandList;

    useTypedBrandBtn.toggleAttribute('hidden', !q);
    if (q) useTypedBrandBtn.textContent = `Use "${filterText.trim()}" →`;

    brandGrid.innerHTML = filtered.map((b) => `
      <button type="button" class="brand-btn ${state.brand === b ? 'active' : ''}" data-brand="${escHtml(b)}">
        ${escHtml(b)}
      </button>
    `).join('') + `
      <button type="button" class="brand-btn brand-btn-other" data-brand="__OTHER__">
        + Other Brand
      </button>
    `;

    brandGrid.querySelectorAll('.brand-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.dataset.brand;
        if (val === '__OTHER__') {
          customBrandBox.removeAttribute('hidden');
          customBrandInput.focus();
          return;
        }
        customBrandBox.setAttribute('hidden', '');
        chooseBrand(val);
      });
    });
  }

  async function loadStep2Brands(dev, isCustomDevice) {
    brandStepTitle.textContent = `Which brand made your ${state.deviceName}?`;
    brandFilterInput.value = '';
    customBrandBox.setAttribute('hidden', '');
    currentBrandList = [...(dev.brands || [])];
    renderBrandButtons('');

    // If user typed a custom device (e.g. "Treadmill", "Espresso Machine"), fetch real brands via Workers AI!
    if (isCustomDevice && window.location.protocol !== 'file:') {
      brandAiStatus.removeAttribute('hidden');
      try {
        const res = await fetch('/api/wizard', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'lookup_brands', device: state.deviceName })
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok && data.ok && Array.isArray(data.brands) && data.brands.length) {
          currentBrandList = data.brands;
          if (data.stickerTip && state.deviceObj) {
            state.deviceObj = { ...state.deviceObj, stickerTip: data.stickerTip };
          }
          renderBrandButtons(brandFilterInput.value);
        } else {
          brandFilterInput.placeholder = `Type your ${state.deviceName} brand above (or click Not Sure below)...`;
        }
      } catch {
        brandFilterInput.placeholder = `Type your ${state.deviceName} brand above (or click Not Sure below)...`;
      } finally {
        brandAiStatus.setAttribute('hidden', '');
      }
    }
  }

  brandFilterInput.addEventListener('input', () => renderBrandButtons(brandFilterInput.value));

  useTypedBrandBtn.addEventListener('click', () => {
    const typed = brandFilterInput.value.trim();
    if (typed) chooseBrand(typed);
  });

  customBrandNextBtn.addEventListener('click', () => {
    const typed = customBrandInput.value.trim() || 'Unknown / Generic';
    chooseBrand(typed);
  });

  customBrandInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      customBrandNextBtn.click();
    }
  });

  skipBrandBtn.addEventListener('click', () => chooseBrand('Not sure of brand'));

  function chooseBrand(brandName) {
    state.brand = brandName;
    state.modelName = '';
    state.modelCode = '';
    loadStep3Models();
    goToStep(3);
  }

  // =========================================================================
  // STEP 3: EXACT MODEL FINDER (CURATED + LIVE AI MODEL SEARCH)
  // =========================================================================
  function renderModelCards(models, clarifyTip = '') {
    currentModels = models || [];
    if (!currentModels.length) {
      modelCardsEl.innerHTML = `
        <div class="model-card" style="grid-column: 1 / -1; cursor: default;">
          <strong>Type a partial model # or quick description above and click "Search Models"</strong>
          <p class="model-clue">Example: type what the sticker starts with (like <code>CUH-22</code> or <code>RF28</code>) or how it looks (like <em>"silver front load"</em>) and we'll look up matching models.</p>
        </div>
      `;
      return;
    }

    const tipBanner = clarifyTip
      ? `<div class="small-muted" style="grid-column: 1 / -1; margin-bottom: 0.25rem;">💡 ${escHtml(clarifyTip)}</div>`
      : '';

    modelCardsEl.innerHTML = tipBanner + currentModels.map((m, idx) => `
      <button type="button" class="model-card ${state.modelName === m.name ? 'active' : ''}" data-midx="${idx}">
        <div class="model-card-top">
          <strong>${escHtml(m.name)}</strong>
          ${m.code ? `<span class="model-code-pill">${escHtml(m.code)}</span>` : ''}
        </div>
        ${m.clue ? `<p class="model-clue">${escHtml(m.clue)}</p>` : ''}
        ${Array.isArray(m.commonIssues) && m.commonIssues.length ? `
          <div class="model-issues">
            ${m.commonIssues.slice(0, 3).map((iss) => `<span class="model-issue-tag">${escHtml(iss)}</span>`).join('')}
          </div>
        ` : ''}
      </button>
    `).join('');

    modelCardsEl.querySelectorAll('.model-card[data-midx]').forEach((card) => {
      card.addEventListener('click', () => {
        const picked = currentModels[Number(card.dataset.midx)];
        if (!picked) return;
        state.modelName = picked.name;
        state.modelCode = picked.code || '';
        loadStep4Symptoms(picked.commonIssues || []);
        goToStep(4);
      });
    });
  }

  async function searchModelsLive(queryText = '') {
    if (window.location.protocol === 'file:') {
      // Offline preview filter against curated catalog
      const key = `${state.deviceObj?.id}::${state.brand}`;
      const base = CURATED_MODELS[key] || [];
      const q = queryText.trim().toLowerCase();
      const hits = q
        ? base.filter((m) => (`${m.name} ${m.code} ${m.clue}`).toLowerCase().includes(q))
        : base;
      renderModelCards(hits.length ? hits : base, q ? 'Offline preview mode — on thirddimensiontek.ca this searches live across all real models!' : '');
      return;
    }

    modelAiStatus.removeAttribute('hidden');
    modelSearchBtn.disabled = true;
    try {
      const res = await fetch('/api/wizard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'lookup_models',
          device: state.deviceName,
          brand: state.brand,
          query: queryText.trim()
        })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok && Array.isArray(data.models) && data.models.length) {
        if (data.stickerTip) stickerTipText.textContent = data.stickerTip;
        renderModelCards(data.models, data.clarifyTip || '');
      } else if (data.error) {
        renderModelCards(currentModels, data.error);
      }
    } catch {
      renderModelCards(currentModels, 'Could not reach live model search — you can still type your model # directly below!');
    } finally {
      modelAiStatus.setAttribute('hidden', '');
      modelSearchBtn.disabled = false;
    }
  }

  function loadStep3Models() {
    modelStepTitle.textContent = `Let's find your exact ${state.brand === 'Not sure of brand' ? state.deviceName : `${state.brand} ${state.deviceName}`} model`;
    modelSearchInput.value = '';
    stickerTipText.textContent = state.deviceObj?.stickerTip || 'Check the back or bottom rating sticker for a Model # or Part #.';

    const curatedKey = `${state.deviceObj?.id}::${state.brand}`;
    const curated = CURATED_MODELS[curatedKey] || [];
    if (curated.length) {
      renderModelCards(curated);
    } else {
      renderModelCards([]);
      // Automatically run live AI model lookup so user gets real suggestions immediately!
      if (state.brand !== 'Not sure of brand') {
        searchModelsLive('');
      }
    }
  }

  modelSearchBtn.addEventListener('click', () => {
    searchModelsLive(modelSearchInput.value);
  });

  modelSearchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      searchModelsLive(modelSearchInput.value);
    }
  });

  useExactTypedModelBtn.addEventListener('click', () => {
    const typed = modelSearchInput.value.trim();
    if (!typed) {
      modelSearchInput.focus();
      return;
    }
    state.modelName = typed;
    state.modelCode = '';
    loadStep4Symptoms([]);
    goToStep(4);
  });

  skipModelBtn.addEventListener('click', () => {
    state.modelName = 'Model # not confirmed yet';
    state.modelCode = '';
    loadStep4Symptoms([]);
    goToStep(4);
  });

  // =========================================================================
  // STEP 4: SYMPTOMS & DETAILS
  // =========================================================================
  function loadStep4Symptoms(extraModelIssues = []) {
    const targetName = state.modelName && state.modelName !== 'Model # not confirmed yet'
      ? state.modelName
      : `${state.brand} ${state.deviceName}`;
    symptomStepTitle.textContent = `What's happening with your ${targetName}?`;
    state.symptoms = [];

    const combined = [...new Set([...(extraModelIssues || []), ...(state.deviceObj?.symptoms || [])])];

    symptomChipsEl.innerHTML = combined.map((sym) => `
      <button type="button" class="symptom-chip" data-sym="${escHtml(sym)}">${escHtml(sym)}</button>
    `).join('');

    symptomChipsEl.querySelectorAll('.symptom-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        const val = chip.dataset.sym;
        chip.classList.toggle('active');
        if (chip.classList.contains('active')) {
          if (!state.symptoms.includes(val)) state.symptoms.push(val);
        } else {
          state.symptoms = state.symptoms.filter((s) => s !== val);
        }
      });
    });
  }

  runDiagnosisBtn.addEventListener('click', () => {
    state.errorCode = errorCodeInput.value.trim();
    state.whenStarted = whenStartedInput.value.trim();
    state.notes = symptomNotesInput.value.trim();
    state.followups = [];
    goToStep(5);
    runLiveDiagnosis();
  });

  // =========================================================================
  // STEP 5: LIVE AI DIAGNOSTIC REPORT + FOLLOW-UPS + 1-CLICK INTAKE HANDOFF
  // =========================================================================
  function buildOfflineDiagnosis() {
    const text = `${state.deviceName} ${state.brand} ${state.modelName} ${state.symptoms.join(' ')} ${state.notes}`.toLowerCase();
    const isNetwork = state.deviceObj?.id === 'network' || state.deviceObj?.id === 'smarthome' || /(wifi|wi-fi|camera|doorbell|leak sensor|mesh|router)/.test(text);
    const isDigital = /(website|store|social|reel|google profile)/.test(text);
    const isConsole = state.deviceObj?.id === 'console' || /(ps4|ps5|xbox|switch|hdmi|usb-c)/.test(text);

    if (isDigital) {
      return {
        headline: 'Our Digital Studio Can Build or Fix This!',
        summary: 'We build fast Cloudflare Edge websites (100% client ownership Day 1, zero WordPress bloat) and month-to-month Reels & local growth packages.',
        canWeHelp: 'YES_DIGITAL',
        division: 'div2',
        divisionLabel: 'Websites & Social Media (DIV.02)',
        serviceTag: 'Turnkey Digital / Web Project',
        estimatedRange: 'Websites from $950 · Reels from $399/mo CAD',
        likelyCauses: [
          { part: 'Site Setup / Performance Upgrade', likelihood: 'High', note: 'Slow templates or disconnected forms/Google listings are quick wins to clean up.' }
        ],
        safeChecks: [
          'Jot down your domain registrar (e.g., GoDaddy, IONOS, Cloudflare) so setup stays smooth.',
          'Note 2–3 goals you want visitors to do (call, fill out a form, or buy online).'
        ],
        followUpQuestions: [
          { question: 'Do you already own a domain name or existing site?', choices: ['Yes, already have one', 'Starting brand new', 'Not sure'] }
        ],
        photoTip: 'Share a link to your current website or social handle if you have one!'
      };
    }

    if (isNetwork) {
      return {
        headline: 'Yes — Our London Field Tech Team Handles This!',
        summary: `We troubleshoot and set up ${state.brand !== 'Not sure of brand' ? state.brand + ' ' : ''}${state.deviceName} systems cleanly across London, ON & surrounding areas — with labeled cabling and $0/mo local storage options.`,
        canWeHelp: 'YES_FIELD',
        division: 'div1',
        divisionLabel: 'Home & Office Tech (DIV.01)',
        serviceTag: 'Wi-Fi / Camera / Smart Tech Visit',
        estimatedRange: 'Checkup $89–$119 (Credited) · Setups $129–$399 CAD',
        likelyCauses: [
          { part: 'Signal Interference / Weak Placement', likelihood: 'High', note: 'Routers tucked in basements or behind thick walls often drop speed across floors.' },
          { part: 'Cabling, PoE Power, or Config Issue', likelihood: 'Medium', note: 'Loose patch cords, aging splitters, or mismatched Wi-Fi bands commonly cause dropouts.' }
        ],
        safeChecks: [
          'Unplug your modem & router for 30 seconds, then plug the modem back in first.',
          'Check if the issue happens right next to the router or only in distant rooms.'
        ],
        followUpQuestions: [
          { question: 'Is this for a home or a business?', choices: ['Home / Residential', 'Small Business / Office', 'New Move-In Setup'] }
        ],
        photoTip: 'Snap a quick photo of where your modem/router sits right now — it helps us plan cleanly!'
      };
    }

    if (isConsole) {
      return {
        headline: 'Very Fixable — Classic Console Port / Board Repair!',
        summary: `On ${state.modelName || state.deviceName}, no-signal or charging faults usually trace to bent HDMI/USB-C pins or the nearby video/charging IC. Our bench replaces ports cleanly under magnification via London drop-off or Canada mail-in.`,
        canWeHelp: 'YES_REPAIR',
        division: 'div3',
        divisionLabel: 'Console, Appliance & Board Repair Lab (DIV.03)',
        serviceTag: 'Game Console / HDMI / USB-C Port Repair',
        estimatedRange: 'Free Photo Pre-Check · Typical Repair: $95 – $199 CAD',
        likelyCauses: [
          { part: 'Damaged HDMI or USB-C Port Pins', likelihood: 'High', note: 'Even one bent pin or cracked solder pad on the port causes complete no-signal or no-charge.' },
          { part: 'HDMI Retimer / Charging Controller IC', likelihood: 'Medium', note: 'If the port shorted internally, the small helper chip behind the port may also need replacing.' }
        ],
        safeChecks: [
          'Try a different known-good HDMI/USB-C cable and a second input port on your TV.',
          'Shine a phone flashlight into the port — look for bent metal pins or pushed-in plastic (do not poke inside with metal!).'
        ],
        followUpQuestions: [
          { question: 'Does the console stay on with a solid white/green light, or shut off right away?', choices: ['Stays on solid light (just no picture)', 'Blinks / shuts off after a few seconds', 'Completely dead / no lights', 'Not sure'] },
          { question: 'How would you prefer to get it to us?', choices: ['Local London Drop-Off', 'Canada-Wide Mail-In', 'Not sure yet'] }
        ],
        photoTip: 'Snap a sharp close-up of the HDMI or USB-C port with your phone flash on so we can inspect the pins!'
      };
    }

    return {
      headline: 'Good Candidate for Component-Level Bench Repair!',
      summary: `Many ${state.brand !== 'Not sure of brand' ? state.brand + ' ' : ''}${state.deviceName} failures come down to a single burnt relay, swollen capacitor, sensor, or cracked solder joint — saving you hundreds vs. replacing the whole unit.`,
      canWeHelp: 'YES_REPAIR',
      division: 'div3',
      divisionLabel: 'Console, Appliance & Board Repair Lab (DIV.03)',
      serviceTag: 'Appliance / Control Board Repair',
      estimatedRange: 'Free Photo Pre-Check · Typical Repair: $95 – $199 CAD',
      likelyCauses: [
        { part: 'Failed Relay, Capacitor, or Power Rail Component', likelihood: 'High', note: 'High-heat relays and power-supply capacitors are the #1 failure point on modern control boards.' },
        { part: 'Cracked Solder Joint or Burnt Board Trace', likelihood: 'Medium', note: 'Heat cycling over years can crack heavy solder pins on heater or motor connectors.' }
      ],
      safeChecks: [
        'Double-check the wall outlet, breaker panel, or GFCI reset first (never open live 120V/240V panels).',
        'Note any blinking LED count or error code displayed on the front panel.',
        'For built-in HVAC or appliances, have a licensed tech or safe disconnect handle board removal.'
      ],
      followUpQuestions: [
        { question: 'Have you already removed the control board, or is it still installed?', choices: ['Board is already removed', 'Still installed in the unit', 'Not sure where the board is'] },
        { question: 'Do you see any visible dark scorch marks or bulging capacitors?', choices: ['Yes, visible burn/damage', 'Looks clean visually', 'Haven\'t looked inside yet'] }
      ],
      photoTip: 'Snap clear front & back photos of the circuit board plus the unit\'s model sticker for your Free Photo Pre-Check!'
    };
  }

  function renderDiagnosis(diag) {
    state.diagnosis = diag;
    triageLoading.setAttribute('hidden', '');
    triageResults.removeAttribute('hidden');

    const div = diag.division || state.deviceObj?.defaultDiv || 'div3';
    const bannerAccent = diag.canWeHelp === 'SAFETY_BOUNDARY'
      ? 'accent-warn'
      : div === 'div2' ? 'accent-indigo' : div === 'div3' ? 'accent-amber' : '';

    triageBanner.className = `triage-banner ${bannerAccent}`;
    triageDivBadge.textContent = (diag.divisionLabel || '3DT ASSESSMENT').toUpperCase();
    triageDivBadge.className = `mono-label ${div === 'div2' ? 'accent-indigo' : div === 'div3' ? 'accent-amber' : 'accent-cyan'}`;
    triagePriceTag.textContent = diag.estimatedRange || 'Upfront Quote Before Work Begins';
    triagePriceTag.className = `price-tag ${div === 'div2' ? 'price-indigo' : div === 'div3' ? 'price-amber' : 'price-cyan'}`;
    triageHeadline.textContent = diag.headline || 'Here is what looks most likely';
    triageSummary.textContent = diag.summary || '';

    const causes = Array.isArray(diag.likelyCauses) ? diag.likelyCauses : [];
    causeListEl.innerHTML = causes.map((c) => `
      <div class="cause-item">
        <div class="cause-top">
          <strong>${escHtml(c.part)}</strong>
          ${c.likelihood ? `<span class="likelihood-badge">${escHtml(c.likelihood)}</span>` : ''}
        </div>
        <p>${escHtml(c.note)}</p>
      </div>
    `).join('');

    const checks = Array.isArray(diag.safeChecks) ? diag.safeChecks : [];
    safeChecksListEl.innerHTML = checks.map((ck) => `<li>${escHtml(ck)}</li>`).join('');

    if (diag.photoTip) photoTipText.textContent = diag.photoTip;

    // Interactive follow-up clarifying questions
    const fq = Array.isArray(diag.followUpQuestions) ? diag.followUpQuestions : [];
    if (fq.length) {
      followupBox.removeAttribute('hidden');
      refineDiagnosisBtn.setAttribute('hidden', '');
      followupList.innerHTML = fq.map((item, qIdx) => `
        <div class="followup-item" data-qidx="${qIdx}">
          <div class="followup-q">${escHtml(item.question)}</div>
          <div class="followup-choices">
            ${(item.choices || []).map((ch) => {
              const existing = state.followups.find((f) => f.q === item.question && f.a === ch);
              return `<button type="button" class="fu-btn ${existing ? 'active' : ''}" data-q="${escHtml(item.question)}" data-a="${escHtml(ch)}">${escHtml(ch)}</button>`;
            }).join('')}
          </div>
        </div>
      `).join('');

      followupList.querySelectorAll('.fu-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const parent = btn.closest('.followup-item');
          parent.querySelectorAll('.fu-btn').forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          const q = btn.dataset.q;
          const a = btn.dataset.a;
          state.followups = state.followups.filter((f) => f.q !== q);
          state.followups.push({ q, a });
          if (window.location.protocol !== 'file:') {
            refineDiagnosisBtn.removeAttribute('hidden');
          }
        });
      });
    } else {
      followupBox.setAttribute('hidden', '');
    }
  }

  async function runLiveDiagnosis() {
    triageLoading.removeAttribute('hidden');
    triageResults.setAttribute('hidden', '');

    const combinedDetails = [
      state.errorCode ? `Error code / LEDs: ${state.errorCode}` : '',
      state.whenStarted ? `What happened before: ${state.whenStarted}` : '',
      state.notes ? `Notes: ${state.notes}` : ''
    ].filter(Boolean).join(' | ');

    if (window.location.protocol === 'file:') {
      setTimeout(() => renderDiagnosis(buildOfflineDiagnosis()), 350);
      return;
    }

    try {
      const res = await fetch('/api/wizard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'diagnose',
          device: state.deviceName,
          brand: state.brand,
          model: state.modelCode ? `${state.modelName} (${state.modelCode})` : state.modelName,
          symptoms: state.symptoms,
          details: combinedDetails,
          followups: state.followups
        })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok && data.headline) {
        renderDiagnosis(data);
        return;
      }
    } catch {
      /* fallback below */
    }
    renderDiagnosis(buildOfflineDiagnosis());
  }

  refineDiagnosisBtn.addEventListener('click', () => {
    runLiveDiagnosis();
  });

  // =========================================================================
  // BUILD PLAIN-ENGLISH SUMMARY & 1-CLICK SUBMIT TO /api/intake
  // =========================================================================
  function buildFullReportText() {
    const d = state.diagnosis || {};
    const lines = [
      '=== 3DT SMART ISSUE WIZARD SUMMARY ===',
      `Device: ${state.deviceName}`,
      `Brand: ${state.brand || 'Not sure'}`,
      `Model: ${state.modelCode ? `${state.modelName} (${state.modelCode})` : (state.modelName || 'Not confirmed')}`,
      `Symptoms: ${state.symptoms.length ? state.symptoms.join(', ') : 'See notes'}`,
      state.errorCode ? `Error Code / Lights: ${state.errorCode}` : '',
      state.whenStarted ? `What Happened Before: ${state.whenStarted}` : '',
      state.notes ? `Customer Notes: ${state.notes}` : '',
      state.followups.length ? `Clarifying Answers: ${state.followups.map((f) => `${f.q} -> ${f.a}`).join(' ; ')}` : '',
      d.headline ? `Wizard Preliminary Triage: ${d.headline} (${d.estimatedRange || ''})` : ''
    ].filter(Boolean);
    return lines.join('\n');
  }

  copySummaryBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(buildFullReportText());
      copySummaryBtn.textContent = 'Copied!';
      setTimeout(() => { copySummaryBtn.textContent = 'Copy Summary'; }, 1800);
    } catch {
      copySummaryBtn.textContent = 'Ready Below';
    }
  });

  // Reply pills toggle + optional phone when Email is chosen
  const replyPills = document.querySelectorAll('#wizReplyPills .reply-pill');
  const wizPhoneInput = document.getElementById('wizPhone');
  function syncWizPhoneReq() {
    const chosen = wizardIntakeForm.querySelector('input[name="wiz_reply"]:checked')?.value || 'Phone Call';
    if (wizPhoneInput) {
      wizPhoneInput.required = chosen !== 'Email';
      wizPhoneInput.placeholder = chosen === 'Email' ? '(Optional when Email selected)' : '(519) 555-0199';
    }
  }
  replyPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      replyPills.forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');
      pill.querySelector('input').checked = true;
      syncWizPhoneReq();
    });
  });
  syncWizPhoneReq();

  // Photo picker feedback (validate size & count)
  if (wizPhotos && wizFileFeedback) {
    wizPhotos.addEventListener('change', () => {
      const files = Array.from(wizPhotos.files || []);
      if (!files.length) { wizFileFeedback.textContent = ''; return; }
      if (files.length > 4) { wizFileFeedback.textContent = 'Please select up to 4 photos.'; wizPhotos.value = ''; return; }
      const oversized = files.find((f) => f.size > 5 * 1024 * 1024);
      if (oversized) { wizFileFeedback.textContent = `"${oversized.name}" exceeds the 5 MB limit.`; wizPhotos.value = ''; return; }
      wizFileFeedback.textContent = `${files.length} photo(s) ready to upload: ${files.map((f) => f.name).join(', ')}`;
    });
  }

  function showWizStatus(type, html) {
    wizFormStatus.className = `form-status ${type}`;
    wizFormStatus.innerHTML = html;
    wizFormStatus.removeAttribute('hidden');
  }

  wizardIntakeForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    wizFormStatus.setAttribute('hidden', '');

    const hpVal = document.getElementById('wizHp')?.value.trim() || '';
    if (hpVal !== '') {
      showWizStatus('success', 'Thank you — your request has been received.');
      wizardIntakeForm.reset();
      return;
    }

    const fullName = document.getElementById('wizName').value.trim();
    const city = document.getElementById('wizCity').value.trim();
    const phone = document.getElementById('wizPhone').value.trim();
    const email = document.getElementById('wizEmail').value.trim();
    const replyMethod = wizardIntakeForm.querySelector('input[name="wiz_reply"]:checked')?.value || 'Phone Call';
    const newsletterOptIn = Boolean(document.getElementById('wizNewsletterOptIn')?.checked);
    const photoFiles = wizPhotos && wizPhotos.files ? Array.from(wizPhotos.files) : [];

    if (!fullName || !email || (replyMethod !== 'Email' && !phone)) {
      showWizStatus(
        'error',
        replyMethod === 'Email'
          ? 'Please fill in your name and email address so a specialist can reply.'
          : 'Please fill in your name, phone number, and email address so a specialist can reply.'
      );
      return;
    }

    const divKey = state.diagnosis?.division || state.deviceObj?.defaultDiv || 'div3';
    const divisionMap = {
      div1: 'DIV.01 Field Systems',
      div2: 'DIV.02 Digital Studio',
      div3: 'DIV.03 Hardware & PCB Lab'
    };

    const formData = new FormData();
    formData.append('source', 'Smart Issue Wizard');
    formData.append('division', divisionMap[divKey] || 'DIV.03 Hardware & PCB Lab');
    formData.append('full_name', fullName);
    formData.append('city_area', city);
    formData.append('phone', phone);
    formData.append('email', email);
    formData.append('reply_method', replyMethod);
    formData.append('custom_topic', `${state.brand} ${state.deviceName} — ${state.modelCode ? `${state.modelName} (${state.modelCode})` : state.modelName}`);
    formData.append('service_type', state.diagnosis?.serviceTag || state.deviceName);
    formData.append('digital_package', state.diagnosis?.serviceTag || '');
    formData.append('lab_track', state.diagnosis?.serviceTag || state.deviceName);
    formData.append('board_model', state.modelCode ? `${state.modelName} (${state.modelCode})` : state.modelName);
    formData.append('newsletter_opt_in', newsletterOptIn ? 'true' : 'false');
    formData.append('website_hp', hpVal);
    const tsToken = window.TDT_TURNSTILE ? window.TDT_TURNSTILE.getToken('wizTurnstile') : '';
    if (tsToken) formData.append('cf-turnstile-response', tsToken);
    formData.append('details', buildFullReportText());
    photoFiles.forEach((f) => formData.append('photos', f, f.name));

    wizSubmitBtn.disabled = true;
    wizSubmitBtn.textContent = photoFiles.length ? 'Uploading Photos & Sending...' : 'Sending Full Report...';

    if (window.location.protocol === 'file:') {
      setTimeout(() => {
        showWizStatus('success', `<strong>Local Preview Mode:</strong> Diagnostic report for <strong>${escHtml(fullName)}</strong> validated! On thirddimensiontek.ca this logs directly into Google Sheets &amp; Gmail.`);
        wizSubmitBtn.disabled = false;
        wizSubmitBtn.textContent = 'Send My Full Report to 3DT';
      }, 300);
      return;
    }

    try {
      const res = await fetch('/api/intake', {
        method: 'POST',
        body: formData
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || 'Could not send right now.');

      const ticketNote = data.ticketId ? ` (Ticket <strong>${escHtml(data.ticketId)}</strong>)` : '';
      const photoNote = data.photosUploaded ? ` &middot; ${Number(data.photosUploaded)} photo(s) uploaded` : '';
      showWizStatus(
        'success',
        `<strong>Diagnostic Report Sent${ticketNote}${photoNote}!</strong> A Third Dimension Tek specialist will review your exact model &amp; symptoms and reply via <strong>${escHtml(replyMethod)}</strong> as soon as they're available.`
      );
      wizardIntakeForm.reset();
      syncWizPhoneReq();
      if (wizFileFeedback) wizFileFeedback.textContent = '';
    } catch (err) {
      showWizStatus(
        'error',
        `We couldn't reach the intake server automatically (${escHtml(err.message)}). Click <strong>Copy Summary</strong> above and email <a href="mailto:contact@thirddimensiontek.ca" style="color:#00D4FF;text-decoration:underline;">contact@thirddimensiontek.ca</a> directly.`
      );
    } finally {
      if (window.TDT_TURNSTILE) window.TDT_TURNSTILE.reset('wizTurnstile');
      wizSubmitBtn.disabled = false;
      wizSubmitBtn.textContent = 'Send My Full Report to 3DT';
    }
  });

  // Boot Step 1
  renderDevices();
});
