<!-- capricorn:top (written by capricorn-lab/scripts/sync-docs.mjs) -->
# VaultCap

**Everything you own, locked in your phone.** Everything you own, encrypted on your device.

![A steel and brass safe dial](assets/pitch/object.webp)

**Version:** 5.5.3 · [Open VaultCap](https://shamikhahmed.github.io/VaultCap/) · [Presentation](https://shamikhahmed.github.io/VaultCap/pitch.html) · [Example days](https://shamikhahmed.github.io/apps/vaultcap/)

<p><img src="assets/pitch/1.webp" alt="One honest total." width="200"> <img src="assets/pitch/2.webp" alt="One honest total." width="200"> <img src="assets/pitch/3.webp" alt="Papers that warn you first." width="200"> <img src="assets/pitch/4.webp" alt="Papers that warn you first." width="200"></p>

Pictures show made-up sample data.

Your vault is encrypted on this device with your PIN. If you forget it, your data can't be recovered — keep an export somewhere safe.

<!-- /capricorn:top -->

## Example stories

Illustrative day-in-the-life stories (fictional personas) with screenshots and captions:

- **Ayesha** — family documents, banks, zakat, reminders
- **Omar** — multi-country money + identity
- **Margaret** — documents, large-type settings, reminders

Hub: https://shamikhahmed.github.io/apps/vaultcap/ · All Cap stories: https://shamikhahmed.github.io/stories/  
Source assets: Capricorn Lab `content/stories/vaultcap/` (recapture via `capricorn-tooling/scripts/capture-story.mjs`, not `npm run gallery`). Screen gallery last real regen: **2026-11-26 00:56 PKT** (89 screens).


## What It Does

VaultCap replaces a dozen fragmented apps with one encrypted vault — managing banks, cards, investments, loans, documents, family, identity, and more. Offline **world catalogs** cover 205 countries (banks, SIMs, brokers, card issuers, subscriptions, email providers, cities); day-to-day UX still shines for Pakistan, the UK, and the UAE.

### Finance
- Banks & accounts across PK/UK/UAE with IBAN tracking
- Cards with expiry alerts and camera OCR scan
- Investments with P&L tracking (stocks, crypto, mutual funds, sukuk)
- Loans with partial payment tracking and overdue alerts
- Cash in multiple currencies
- Expenses & subscriptions
- BC/Committee (rotating savings) with turn tracking
- Prize bonds & savings certificates
- Credit score tracking (Experian, Equifax, TransUnion, ECIB)
- Zakat calculator with live nisab and hawl tracking
- Income tax calculator (UK, Pakistan, UAE)
- Live FX rates and precious metals prices

### Identity & Documents
- Passport, NIC, driving licence, visa — 12 document types with expiry alerts
- SIM cards, email accounts, digital logins, gadgets with warranty tracking

### Family Vault
- Family profiles with linked documents, banks, and cards
- BC committee organiser with member tracking

### Assets
- Property, vehicles with MOT/road tax/insurance expiry alerts
- Gadgets and personal assets with P&L

---

## Security

- **AES-256-GCM** encryption via Web Crypto API
- **PBKDF2** key derivation (600,000 iterations, SHA-256)
- **IndexedDB** encrypted storage — vault ciphertext stays on device (optional FX/metal rates + logo proxy are opt-in network)
- PIN brute-force lockout (30s → 5 min → vault wipe)
- **Decoy PIN** — shows empty vault to protect under duress
- Offline-first — core vault works with no internet; rates/logos use cache + privacy proxy when online
- **CSP** — `script-src 'self'` (no `'unsafe-inline'` / `'unsafe-eval'`); UI actions via `data-act` + `Act` delegate

---

## Features

- **Smart Add** — describe what to add; on-device Smart Parser pre-fills the form
- **Smart Import** — paste text or files; rules-based Smart Parser extracts structured data
- **Smart Help** — in-app assistant answers PIN, backup, banks, and more (no cloud AI required)
- **Live rates** — real-time FX (PKR/GBP/AED/USD) and gold/silver prices
- **PDF export** — full financial summary as print-ready PDF
- **Reminders** — unified timeline for document expiry, MOT, BC turns, loan due dates
- **Multi-country** — filter by Pakistan, UK, UAE
- **Dark & light modes** — plus system appearance on supported devices
- **World catalogs** — 2,300+ banks, 1,600+ card issuers, subscriptions, emails, cities, SIMs (offline JSON; logos via build-time pipeline)
- **Bundled logos** — same-origin marks; no Google favicon at runtime
- **QR sync** — transfer vault between devices via QR code

---

## Architecture

```
VaultCap/
├── index.html              # App shell + CSP; loads boot scripts + dist bundle
├── dist/                   # Generated bundle — run npm run build:js
├── js/
│   ├── boot-*.js           # Cache-bust, VER, SW register (external for CSP)
│   ├── bundle-order.json   # Module load order for bundler
│   ├── core/               # Crypto, PIN, Act/ActHelpers, store, router
│   └── modules/            # Banks, cards, family, etc.
├── scripts/build-bundle.mjs
├── css/                    # base, layout, components, themes
├── landing.html            # Marketing landing page
├── docs/
├── assets/banks/           # Bundled bank logos (privacy: no Google at runtime)
├── assets/data/            # World catalog JSON (banks, cards, …) precached by SW
└── sw-v51.js               # Service worker (offline PWA · vaultcap-v113)
```

**Stack:** Vanilla JS · Web Crypto API · IndexedDB · Tesseract.js · **100% free · v5.5.3** · no account

**Motion:** Cap kit `--cap-dur-*` / `--cap-ease*` (splash, Halo, page entrances). Respects `prefers-reduced-motion`. No pin-scrub in the product UI.

---

## Getting Started

**Live:** https://shamikhahmed.github.io/VaultCap  
**Install (all devices):** https://shamikhahmed.github.io/VaultCap/install.html  
**Launch plan:** [LAUNCH.md](./LAUNCH.md)

**No account.** PIN unlocks this device. Recovery key + backup key protect restore. Data encrypted on-device (AES-256-GCM).

| Device | Install |
|--------|---------|
| iPhone / iPad | Safari → Share → Add to Home Screen |
| Android | Chrome → Install app / Add to Home screen |
| Windows | Edge/Chrome → Install VaultCap |
| Mac | Safari Add to Dock / Chrome Install |

App Store / Play / Microsoft Store need developer accounts + review — website PWA ships first.

## iPhone test checklist

- [ ] PIN setup and unlock flow works
- [ ] Banks, cards, and documents add/edit correctly
- [ ] Expiry reminders appear on dashboard timeline
- [ ] Export `.vos` backup downloads successfully
- [ ] Decoy PIN shows empty vault
- [ ] App works offline after first load (rates use cache)
- [ ] Safe area: FAB and nav clear notch / home indicator

## Documentation

| Resource | Path |
|----------|------|
| User guide | [docs/GUIDE.md](docs/GUIDE.md) |
| Presentation | [docs/PRESENTATION.md](docs/PRESENTATION.md) |
| Landing page | [landing.html](landing.html) |

**Demo PIN:** `123456` — load demo data from Settings → Load Demo

**Local dev:**
```bash
git clone https://github.com/shamikhahmed/VaultCap.git
cd VaultCap
npm ci
npm run build:js    # required — dist/ is not committed
npm run serve       # http://127.0.0.1:8765
```

**Tests:** `npm run test:e2e` (builds bundle first). **XSS audit:** `npm run audit:xss`.

**GitHub Pages / deploy:** push to `main` runs `.github/workflows/pages.yml` (`npm run build:js` then publish). Local: always `npm run build:js` before serve — `index.html` loads `dist/vaultcap.boot.js` (app chunk lazy).

**Screenshots:** `npm run gallery` (~10 min; see [docs/screenshots/README.md](docs/screenshots/README.md)) then commit `assets/screenshots/` + `screen-gallery.html` embed. Viewer: [screen-gallery.html](screen-gallery.html) or `npm run gallery:view`.

---

## Roadmap

- [x] Expenses — category charts *(v5.0.0: bar chart + donut + monthly overview)*
- [x] Assets — purchase vs current value P&L *(v5.0.0: row badges + portfolio summary)*
- [x] Cash — multi-currency totals *(v5.0.0: dashboard breakdown + module summary)*
- [x] SIMs — contract expiry reminders *(v5.0.0: contract end + recharge alerts/timeline)*

---

## About

**Shamikh Ahmed**
Founder, Capricorn Systems
MSc Logistics & Operations Management, Cardiff University
MSc Accounting & Finance, BPP University London
Karachi, Pakistan

VaultCap was built to solve a personal problem: managing finances across three countries with no single app that understood BC committees, prize bonds, Pakistani banks, UK accounts, zakat, and expat financial complexity.

---

## License

Source-available. See [LICENSE](./LICENSE).

---

*VaultCap © 2026 Shamikh Ahmed*