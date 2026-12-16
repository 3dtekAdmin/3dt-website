# Third Dimension Tek — Custom Website (`thirddimensiontek.ca`)

Modern **Cloudflare Worker with Static Assets** (`wrangler.jsonc` + `src/worker.js` + `public/`) built in your locked Precision Tech / Industrial Modern palette and wired directly to your **3DT Google Sheets + Gmail Ticket System**.

## Project Layout
```text
website/
├── wrangler.jsonc          # Cloudflare Workers + Static Assets config
├── src/
│   └── worker.js           # Handles POST /api/intake securely server-side
└── public/
    ├── _headers            # Hardened CSP, HSTS & anti-clickjacking headers
    ├── index.html
    ├── styles.css
    ├── app.js              # Edit SITE_CONFIG at top once Twilio 519 is approved
    └── assets/             # Custom hero banner & 3 division graphics
```

## Local Preview
Double-click `public\index.html` in Windows File Explorer to preview locally anytime.

## Deploy via Cloudflare Workers (Git Connected)
1. Push/upload `wrangler.jsonc`, `src/`, and `public/` to the root of your private GitHub repo (`3dt-website`).
2. Make sure `"name"` in `wrangler.jsonc` matches your Worker's name in Cloudflare (default: `thirddimensiontek`).
3. Under your Worker's **Settings → Variables and Secrets**, confirm these 2 encrypted **Secrets** are set:
   - `APPS_SCRIPT_URL`: `https://script.google.com/macros/s/AKfycby6rWrt-qm1g6ZzE_4BqhNjxdHhMvexvbVlvtd7LHna-wymf4auu1dJgQvjqF8f6hQ/exec`
   - `WEBHOOK_SECRET`: *(your exact `SHARED_SECRET` from `google_apps_script_logger.js`)*
4. Cloudflare runs `npx wrangler deploy` automatically on every push to `main`!
5. Attach `thirddimensiontek.ca` under **Settings → Domains & Routes → Add Custom Domain**.
