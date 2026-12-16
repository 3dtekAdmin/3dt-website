# Third Dimension Tek — Custom Website (`thirddimensiontek.ca`)

Hardened, zero-bloat custom website built with the locked **Precision Tech / Industrial Modern** design system (`#0D1117`, `#00D4FF`, `#6366F1`, `#F59E0B`, **Space Grotesk** + **Inter** + **JetBrains Mono**) and wired directly to your **3DT Google Sheets + Gmail Ticket System** via a server-side Cloudflare Pages Function.

## Local Preview (Right Now)
Double-click `index.html` in Windows File Explorer to preview immediately in your browser.
- Every section, the interactive **3-Axis Division Switcher**, and the **Dynamic Intake Form** work locally (submitting locally runs in safe Local Preview Mode so you can test validation and flows).

## Drop In Your Twilio `519` Number (Once Compliance Approves)
Open `app.js` and edit lines 8–10 inside `SITE_CONFIG`:
```js
const SITE_CONFIG = {
  phoneDisplay: '(519) XXX-XXXX',
  phoneHref: 'tel:+1519XXXXXXX',
  apiEndpoint: '/api/intake'
};
```

## 5-Minute Deploy to Cloudflare Pages (Free Tier + Security Headers)
1. Push this `website/` folder to a private GitHub repo (or upload directly in **Cloudflare Dashboard → Workers & Pages → Create → Pages**).
2. Under **Settings → Environment Variables (Production)**, add these 2 encrypted secrets:
   - `APPS_SCRIPT_URL`: `https://script.google.com/macros/s/AKfycby6rWrt-qm1g6ZzE_4BqhNjxdHhMvexvbVlvtd7LHna-wymf4auu1dJgQvjqF8f6hQ/exec`
   - `WEBHOOK_SECRET`: *(your exact `SHARED_SECRET` from `google_apps_script_logger.js`)*
3. Attach your custom domain **`thirddimensiontek.ca`** under **Custom domains** (Cloudflare automatically provisions SSL and applies the hardened security headers in `_headers`).
4. Submit a live test request on `thirddimensiontek.ca` → verify it logs in **`3DT Request Log`** Sheet and lands color-coded in Gmail (`field@`, `studio@`, or `lab@thirddimensiontek.ca`)!
