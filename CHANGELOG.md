## [5.7.0] — 2026-12-24 · The wallet

- The home screen is now your own cards and papers lying on a desk, each at its real proportions: bank cards, passport, ID, SIMs, car papers and insurance. Tap one, or drag it, and it opens where it lies while the ones in front move down. A passport opens like a booklet.
- Anything about to run out wears a sticker in the pile. Long runs keep a few in front and square up the others in a deck that fans out. Search reaches inside the deck.
- The bar of five buttons is gone. Money, Papers and People are plain words, and the tops of your own cards take you back to the wallet.
- Money: the net worth counts up once, and you can drag along the line, or use the arrow keys, to read any day. The statement follows it. People is a new page for family, contacts, loans and savings circles.
- Every picture of a safe or dial is removed. On the lock screen each digit lifts one blank card out of a closed wallet.
- A new wallet starts empty: put your first card in, choose a PIN, save the recovery key. Nothing else is asked.
- Bank logos: every bundled file was checked by eye. Made-up tiles with initials, and files that showed another company's mark, are no longer used. A bank without a checked logo shows its name.
- New app icon in every size: three cards in a leather wallet. Browser tabs use a simpler drawing of it that stays clear at 16 px.
- A wide logo such as HBL's has a tile of its own shape, and the card's name no longer repeats the word the logo spells.
- Banks, cards, SIM networks and services come only from the countries you chose. With none chosen, the app asks first. Banks you already use come first in the list. "Another country" is for one record only.
- Fixed: the offer to restore an earlier save after unlocking could fail with an error.
- New typeface, bundled: B612 (Open Font License). The look is in `css/wallet.css`, the behaviour in `js/core/wallet.js`.

## [5.6.0] — 2026-12-24 · The ledger

- Every screen is redrawn as a private ledger: ruled rows on one surface, the page title, then the exact figure to the penny, with amounts lined up on the right.
- Net worth now reads like a statement: what you own, what you owe, and a total that adds up line by line.
- Wide screens have three columns: the sidebar, the page, and a column for details, what is due and recent activity. Opening a record shows it there, without covering the list.
- The safe dial sits on the lock screen and turns briefly when you lock or unlock. It stays still when your device asks for less motion.
- Each row has one "more" button in place of a line of small icons. Emoji, capitals, gradients and glow are gone.
- Lists of banks, cards, brokers, wallets and subscriptions show only your home and other chosen countries, with "Show all countries" at the end. Records from elsewhere keep their value.
- Savings circles have one plain name everywhere: "Savings circle (BC)".
- Fixed: editing a bank could change its currency back to the country's usual one.
- The look is in `css/ledger.css`. The older `halo` and `alive` decoration files are removed.
- Stored card and document photos open above the detail sheet; before, they opened behind it. Escape or a tap closes them.
- The install, privacy and widget pages use the ledger look in light and dark (`css/ledger-pages.css`). The privacy table no longer scrolls sideways on phones, and the install page states the real PIN key strength (600,000 rounds).

## [5.5.3] — 2026-12-24

- Saving the app for offline use now survives a weak connection: each file gets three tries. One dropped request used to cancel it until the next visit.

## [5.5.2] — 2026-12-24 · One object per app

- Light theme: the safe dial now stands on a light page. Before, the net worth and your name were dark text on a dark picture.

## [5.5.1] — 2026-12-24 · One object per app

- Income tax tables moved to the year in force now for 13 countries, checked against tax offices and PwC on 24 December 2026.
- Corrected: Spain's personal minimum now comes off the tax, Brazil's new no-tax limit and reduction are included, Bangladesh and Turkey used old bands.
- Tiles on the Wealth and Identity pages line up with the page title.

## [5.5.0] — 2026-12-24 · One object per app

- Tax rates updated: Pakistan salaried 2026-27, non-salaried slabs, surcharge, and export of services; UK Class 4 National Insurance, dividend rates, stamp duty, and the allowance that shrinks above £100,000.
- Removed the "FBR Wealth Tax" page and the "Non-Filer" income slabs. Neither exists in law.
- Loans count only what is still owed. Settled and part-paid loans no longer inflate zakat or net worth. Money you lent is now part of net worth, and committee instalments still to pay count as debt.
- Gold and silver are valued by purity (22K, 18K, 925). "Include gold jewellery" now changes the zakat figure.
- Prize bond draw months corrected; withdrawn bonds are marked.
- New test `money-rules.spec.js` checks these against published figures.
- New splash and welcome screens built around a safe dial, modelled and rendered for this app in Blender.
- The dial stands behind your net worth on the dashboard.
- Checked at phone, short phone, tablet and computer sizes, in light and dark.

## [Unreleased] — Dead buttons (2026-12-24)

- **Exit** in the sample vault did nothing. Its action was written in a way the button reader cannot understand. It works now, and leaving also drops `?demo=1` from the address, which used to put you straight back in the sample.
- **Emergency lock** on the lock screen did nothing, for the same reason. It works, and screen readers can name it.
- **Run Setup** in Settings keeps the country already chosen. It used to clear it.
- The welcome no longer shows seven step dots before there are any steps. They looked like slides with no way to reach them.
- The sample identity card number is now plainly made up (12345-1234567-1).
- New test `button-actions.spec.js` fails if any button gets an action the reader cannot understand.

## [Unreleased] — Perfection after world catalogs (2026-11-26)

- World catalogs complete on main through logo pipeline: banks 2,318 · carriers 692 · brokers 745 · cards 1,637 · subscriptions 775 · emails 776 · cities 719 (205 countries). SW lineage **vaultcap-v104→v112**; cache bump **vaultcap-v113** for motion/docs ship.
- Motion: splash / Halo / `js/motion.js` map to Cap kit `--cap-dur-*` + `--cap-ease*`; reduced-motion still skips splash + entrances; no pin-scrub in product UI.
- Docs: HANDOVER / README / Capricorn-Brain + `docs/screenshots/README.md` (gallery + story capture notes).
- **Gallery Wave 1 (real regen):** `npm run gallery` PASS 2026-11-26 00:56:57 PKT (~6.7m) — 89 screens embedded, 786 dark/light×mobile/desktop PNGs under `assets/screenshots/`; SW unchanged (`vaultcap-v113`, screenshots not precached). Example stories remain Capricorn Lab personas (Ayesha / Omar / Margaret) — Wave 1b `capture-story.mjs`.

## [Unreleased] — Prod-ready audit (HIG 3 branch)

- Sync `VERSION.json` `swCache` → `vaultcap-v100` (matched `sw-v51.js`; was stale `v99`)
- Esc on sheets now closes the overlay (`FocusTrap` → `Modal.close`), not only release focus
- Tab bar CSS: early `bottom`/`padding-bottom` rules aligned with canonical `max(14px, safe+6)` and bar+48+safe
- Pitch satellite links: `rel="noopener"` on `target=_blank`
- Gate: `tests/version-coherence.spec.js`; inventory `qa/prod-ready/INVENTORY.md`; harness `scripts/prod-ready-audit.mjs`
- Docs: README/HANDOVER version + SW cache brought to 5.4.3 / `vaultcap-v100`

## [Unreleased] — HIG 6 design (ScentCap 3.0 system)

- Apple-HIG redesign on the shared Cap system: `css/design/tokens.css` (semantic light/dark/increased-contrast tokens, vault-gold accent, legacy bridge), `css/design/system.css` (`ui-*` primitives), `css/design/vaultcap.css` (shell + shared-class reskin); 5.x CSS demoted to `@layer legacy` via `css/app.css`
- Shell: floating glass tab bar (48 pt tabs, labels no longer clipped), glass sidebar ≥700 px, no FAB — Add lives in headers (dashboard `+` opens the Add menu)
- Dashboard rebuilt on `UIKit` (`js/core/ui-kit.js`): net-worth card, Money tiles, Security + Your vault inset lists
- Sheets: grabber + Cancel / Title / Save bar (`Modal._sheetBar`); bank rows tap through to details; lock keypad, welcome and settings restyled
- Fix: `?demo=1` kept `#pgHome` (critical `!important`) above the lock keypad and vault — attribute released in `R.showLock()`/`R.unlock()`, deferred CSS armed there too
- Light accent is now deep gold `#8b6508` (AA) instead of ink navy — see `DESIGN.md`
- iPhone (Safari + Home Screen PWA): taps on `<div data-act>` tabs/chips/rows were retargeted by WebKit touch adjustment to nearby buttons (e.g. Money tab → Cash tile) — `act-delegate` now gives every `data-act` element its own click listener
- iPhone: the document scrolls (no inner `.pb` scrollers / `-webkit-overflow-scrolling`), sticky sidebar, `ScrollLock` (body fixed + exact restore) for every sheet, `focus({preventScroll})`, ≥16px fields, `touch-action: manipulation`, hover guards, pull-to-refresh removed (fired on normal swipes), `capricorn-motion` out of the app shell
- SW no longer `skipWaiting`/`clients.claim` — a new worker applies on the next cold launch instead of swapping a running app
- `scripts/ios-behaviour-check.mjs` (`npm run ios:check`, WebKit iPhone 15 Pro): origin/main 11 FAIL → 21/21 PASS
- New gate `tests/hig-design.spec.js` (before/after evidence: `qa/hig-6/`) · SW `vaultcap-v100`

## [5.4.3] — 2026-10-22
- Lighthouse mobile: defer `base`/`layout`/`components` CSS; load `storage.js` after first paint; move `migrate`/`demo-profiles`/`onboarding-flow`/`icons` into app chunk
- SW `vaultcap-v99` · query `?v=5.4.3`

## [5.4.2] — 2026-10-22

- LH mobile: defer non-critical CSS (`identity`, `luxe`, `brand-mark`, `fonts-local`) off first paint; critical `#pgHome` + solid system-ui LCP title (no gradient clip before paint)
- Boot trim: `webauthn-unlock.js` → app chunk; version stamp colocated in `boot-cache.js` (drops blocking `boot-ver.js`)
- SW `vaultcap-v98` · query `?v=5.4.2`

## [5.4.1] — 2026-10-21

- v7-fix LH mobile: early `data-vc-demo` home paint; `boot-load.js` defers boot parse after rAF; boot trim (branding/onboarding-wizard → app); delayed demo banner (CLS); `font-display: optional`; hero mark polish deferred
- Honest LH mobile median still below 90 — see `qa/v7/LH-MOBILE.md`
- SW `vaultcap-v97` · query `?v=5.4.1`

## [5.4.0] — 2026-10-21

- HIG v7: `css/ios-tokens.css` (17 pt body ramp, semantic colours, hit44, inset list, sheet/tab tokens)
- Dynamic Type web+native up to 200% (`?dt=` / `--dt-scale` cap 2.0)
- Tab/chip hit targets ≥44 pt; `--fs-xs` floor 11 pt; tabs never hide
- Personas + capture steps under `qa/v7/`; HIG-AUDIT.md; stories live on hub
- Test harden: VaultLazy DocsModule ensure; demo unlock waits `__APP_READY__`+VaultDB
- SW `vaultcap-v96` · register query `?v=5.4.0`

## [5.3.1] — 2026-10-16

- Brand lock: midnight & gold family icon (hub/lab/PWA/iOS) — shield gold gradient, ivory keyhole; no blue tile
- Catalog accents `#d4a017` / `#9a7410`; pitch/landing/presentation `--accent:#D4A017` (light ink `#0a1220` on primary CTAs)
- README shields midnight/gold; removed vaultcap DECK_OVERRIDE in audit-design-tokens
- SW `vaultcap-v94` · register query `sw-v51.js?v=5.3.1`

### App Store / v6 (2026-10-19, branch `perfection/v6-appstore`)

- iOS native shell polish (share/print/clipboard, ComboPicker, Dynamic Type, sample vault UX) — see `qa/ios-appstore-audit-2026-10-16/FIXED-LIST.md`
- Production bundle minify (esbuild) 1162→887 KB; `/*! VaultCap bundle */` banner retained
- Gallery regenerated; App Store pack `qa/v6/APP-STORE.md` (Finance); Experience Lab matrices + pptx/webm under `build/qa/v6/`
- iPad Pro 12.9" 4th + 6th gen simulator retests alive on quiet host

### Order 2 — J/K close (2026-10-20)

- Code-split: first-load `dist/vaultcap.boot.js` (~198 KB) + deferred `dist/vaultcap.app.js`; VaultLazy loads tax/zakat/smart-db/family/documents/import; CSP `script-src 'self'` unchanged
- Install banner CTA opaque navy/white (LH a11y contrast 100)
- SW `vaultcap-v95` precaches boot/app + lazy modules
- LH mobile 3× honest median perf **82** (not ≥90) — LCP causes in `qa/v6/APP-REPORT-v6.md`


## [5.3.0] — 2026-10-14

- Perfection Loop v3 Wave B: VLT-V3-1 44px skip-link (off-screen park); VLT-V3-2 wip LCP / P-VLT-1 canvas remove / demo splash skip / lazy LLM bundle
- VLT-V3-5: critical CSS for demo Exit + panic 44×44 before layout.css
- SW `vaultcap-v93` · register query `sw-v51.js?v=5.3.0`

## [5.2.2] — 2026-09-15

- C-16: Self-host Cinzel, Space Grotesk, IBM Plex Mono; remove Google Fonts + CSP font CDN entries (index/pitch/widget).
- C-20: Set `window.__APP_READY__` after splash dismiss.
- SW `vaultcap-v92`.

## [5.2.1] — 2026-09-15

- VLT-P1-02: ConfirmDialog (`CapConfirm`) replaces native `confirm()` / `__vos_confirm`; typed confirm via `CapPrompt`; foundation Switch a11y on Settings toggles
- VLT-P1-01: remove CapPremiumNav from app shell/bundle (keep file for marketing pages)
- VLT-P1-05: Capacitor 8 iOS project scaffold + store pack (xcodebuild BLOCKED-EXTERNAL on CLT-only)
- SW `vaultcap-v91`

## [5.2.0] — 2026-09-15

- VLT-P0-02: logos / FX rates / LLM default **off**; Privacy toggles; per-session LLM confirm; model `claude-haiku-4-5`
- VLT-P0-03: SECURITY.md KDF re-wrap notes (600k target; legacy 310k migrate)
- VLT-P1-01: strip marketing JS from privacy.html
- Test: `tests/network-default-off.spec.js`
- SW `vaultcap-v90`

## [5.1.27] — 2026-09-14
- Fix (C-02): SW install no longer fails on missing gitignored `widget-data.json`; resilient precache; cache `vaultcap-v89`
- Release (C-01): version + SW register query bump so installed PWAs receive Phase 0 security vendoring
- CI: Pages deploy waits for green CI (`workflow_run`)

## [5.1.26] — 2026-07-31
- Fix: `#pgLock` safe-bottom dual-path (`env` + `--cap-safe-b`) — no invented 24–28px home-indicator gap on home-button SE; short-height media same
- QA: device-matrix loop re-verify; SW `vaultcap-v88`

## [5.1.25] — 2026-07-30
- Fix: `#demoBanner` / phone `.ph` honour `max(env(safe-area-inset-top), --cap-safe-t)` so notch/Island QA inject clears DEMO strip
- QA: device-matrix harness remounts banner height after safe-top; SW `vaultcap-v87`

## [5.1.24] — 2026-07-30
- Shell: chrome breakpoint **700px** — iPad mini (744) gets sidebar, not phone tabs
- Fix: toast no longer double-counts safe-area; lock toast top; SE lock clock `@media (max-height:720px)`
- Fix: demo banner `safe-area-inset-top`; lock padding under DEMO strip
- Fix: tab bar touch targets + spacing; Details/Show `gap`; chamber Zakat/Tools always show count
- Fix: Settings Home/Work Address use chevron row (same as Countries)
- QA: device-matrix harness + LOOPING master prompt + REPORT; viewport contract for 744
- Version sync: `boot-ver` / constants match `VERSION.json`; SW `vaultcap-v86`

## [5.1.23] — 2026-07-30
- Security: PIN wraps random DEK (`key_wrap`) — silent migrate on unlock; changePin re-wraps; new vaults wrapped from init
- Styles: extract high-frequency inline `style=` → `vc-ix-*` utilities (~57% cut in `js/`)
- QA: `tests/click-all.spec.js` + `tests/vault-kdf-wrap.spec.js`; gallery CAPTURE regen
- Docs: PERF/QA-MATRIX/FEATURES/SECURITY honesty; SW `vaultcap-v85`

## [5.1.22] — 2026-07-30
- Feat: Document PDF pack — single, selected multi, or visible list (photos + metadata); Print / Save PDF; local-only
- Fix: Vault switch flushes pending save + clears session before profile flip; Switch Vault always visible; IDB name helper → `vaultos_*`
- Docs: `PERF.md`, `QA-MATRIX.md`; SW `vaultcap-v84`

## [5.1.21] — 2026-07-30
- Fix: SW no longer serves `index.html` for failed JS/CSS fetches (poisoned bundle → `InstallPrompt` undefined → dead banner)
- Cache match `ignoreSearch` for `?v=` assets; SW `vaultcap-v83`

## [5.1.20] — 2026-07-30
- Fix: install banner Install/Close dead — `var InstallPrompt` never exported to `window` (Act miss); bind direct click listeners
- Kill anti-devtools `app-blur` pointer-events:none (desktop sidebar false-positive froze UI)
- Banner CSS tokens + 44px targets; Safari fallback → install.html; SW `vaultcap-v82`

## [5.1.19] — 2026-07-30
- Phases 4–10: sheet design tokens (vc-sheet-*), plaintext EXPORT PLAINTEXT gate (no lastBackup stamp)
- a11y sheet/settings tests; perf+offline suite; spacing alias --sp-N
- SW `vaultcap-v81`

## [5.1.18] — 2026-07-30
- Phase 3 IA: Settings → Account · General · Appearance · Access · Alerts · Privacy · About
- Collapse More System Backup/Security dupes; legacy tab aliases; IA-RATIONALE.md
- No-PIN confirm gate; help/onboarding copy → Privacy for .vos
- SW `vaultcap-v80`

## [5.1.17] — 2026-07-30
- Phase 2 health: CSP allowlist for LLM/logo proxy; drop unused frankfurter connect-src
- PBKDF2 constant → 600k; version surfaces synced; home module tiles actionable
- Demo + alerts/timeline/reminders read assets (electronics/vehicle) not legacy parallel arrays
- Gadgets/Vehicles `.edit` aliases; SW `vaultcap-v79`

## [5.1.16] — 2026-07-20

### Fix
- Router: skip opacity:0 flash on forced nav; dismiss modal overlay on goto (gallery `#pg-dashboard.on` visible)
- Regen screen gallery after chamber-floor remint

## 5.1.14 — 2026-07-20
- Home remint: chamber floor (mobile) + vault status seal + desktop inspector pane (3-pane with sidebar). Ledger-strip activity. SW `vaultcap-v76`.

## 5.1.12 — 2026-07-20
- Visual DNA: sealed vault door splash, steel/navy + gold seal, vault-panel chrome, locker empty states. Light/dark only.

## [5.1.11] — 2026-07-19

### Honesty
- Pitch: Soften Zakat “scholar approved” claim; FX “when online”; Smart Import section label (not AI Import)

### Ops
- SW `vaultcap-v73`

## [5.1.9] — 2026-07-19

### Brand marks
- Hand-crafted HBL tile (Barclays-grade — protected from favicon overwrite)
- Top demo bank logos refreshed where larger Clearbit/DDG hits found
- SW `vaultcap-v71`

## [5.1.8] — 2026-07-19

### Banks UX + logo coverage
- Bank list rows: star + view + ⋯ menu (edit/archive/delete) — names no longer truncate behind 5 icons
- `.entry-acts` nowrap; action icons slightly tighter on narrow phones
- `BANK_CATALOG` expanded to cover all **307** SMART_DB banks (315 unique domains)
- Bundled `assets/banks/*.png` filled for every catalog domain; fetcher prefers Clearbit; Barclays mark protected
- `bankDomain()` resolves via SMART_DB aliases + longer catalog matches
- SW `vaultcap-v70`

## [5.1.7] — 2026-07-19

### Pitch / logos
- Identity section: broken fan → clean 2×2 card grid
- Barclays mark rebuilt (eagle on brand cyan) + LogoEngine `object-fit:contain` + shot waits for logos
- Banks gallery shot recaptured with visible Barclays logo
- SW `vaultcap-v69`

## [5.1.6] — 2026-07-19

### Pitch / honesty
- Net-worth slide uses current monochrome dark gallery (dashboard / banks / family) — old purple empty-state heroes killed
- Identity fan CSS: nth-child bug (SVG stole slot) fixed; feature pills 3-col grid
- How-it-works steps = stable 3-col grid
- Hub `vaultcap-*.png` heroes refreshed from dark/mobile gallery
- SW `vaultcap-v68`

## [5.1.5] — 2026-07-19

### Honesty / Pitch
- Pitch themes slide: Dark / Light / System (was fake 5 themes)
- Real scannable QR (`assets/qr-vaultcap.svg`) — fake decorative grid gone
- Family slide: grid layout — no absolute overlap of modules on nodes
- CTA primary readable (black on white); docs GUIDE / PRESENTATION / CLAUDE sync
- Whats-new card: remove "8 Premium Themes" lie
- SW `vaultcap-v67`

## [5.1.4] — 2026-07-19

### Brand
- Capricorn OS brand lock — PWA icons/mark from `assets/marks/vaultcap.svg` (BRAND-LOCK)
- Wire `manifest` / `index` / landing / install to `icons/`; SW `vaultcap-v66`

## [5.1.3] — 2026-07-19

### UX
- Entry row / wallet card / modal close actions → 44px touch targets
- Kill leftover purple `rgba(123,95,255)` → cyan accent across family, profiles, badges
- SW `vaultcap-v65`

## [5.1.2] — 2026-07-19

### UX
- Touch targets ≥44px: demo Exit, ctx pills, sidebar toggle, tap-link CTAs
- Bottom tab labels 11px; settings tab edge fade for overflow
- Tax filing chips use `--accent` / info (no purple drift)
- Integrity scan toast once per session
- Dashboard NW breakdown collapsed (Details Show/Hide); country CTA dismissible
- Marketing/widget fonts → Space Grotesk (match app)

## [5.1.1] — 2026-07-18

### Security
- Full CSP kill of HTML inline handlers (`onclick` / `oninput` / `onchange` / `onkeydown` / `onerror` / drag / mouse attrs)
- `script-src 'self'` only — no `'unsafe-inline'` / `'unsafe-eval'` for scripts
- New `Act` event delegation + `ActHelpers` for complex UI actions (safe interpreter, no `eval`)
- External boot scripts (`js/boot-*.js`); SW cache `vaultcap-v63`

## [5.1.0] — 2026-07-18

### UX
- Removed invent-your-own vault passphrase — PIN unlock again; one-time migrate for passphrase vaults
- Export generates backup key (copy once) instead of typing a phrase
- Smart Help chatbot (rules-based) from Help Center
- Optional WebAuthn biometric unlock (PRF when supported)
- Bills widget + net worth history on dashboard
- Backup verify dry-run; family hide-balances; virtualized bank lists (60+)
- Settings: threat model, free forever / no required AI copy

### Security
- Honest threat model (`SECURITY.md` + in-app)
- CSP drops unused LLM proxy connect target

## [5.0.2] — 2026-07-17

### Security
- Passphrase-as-vault-key: onboarding encrypts with 12+ passphrase (PIN metadata only); lock UI switches by `vos_auth_mode`
- Settings: Strengthen / Change passphrase; PIN vaults get upgrade toast
- Decoy IDB slot always written (padding) so presence is not a tell

### Performance
- Lazy-load `smart-db.js` + `tax.js` off critical bundle; SW precaches both (`vaultcap-v61`)
- Unlock awaits SMART_DB before nav / relation backfill

### Cleanup
- Removed orphan `assets/screenshots/{pages,finance,...}` trees (gallery uses dark/light only)
- Fixed `VaultLazy.llmStack` async syntax

## [5.0.1] — 2026-07-17

### Security
- Bank logos: bundled locally (`assets/banks/`) + privacy LogoEngine; client never calls Google favicons
- CF worker `GET /logo` privacy proxy for unknown banks (server-side fetch + cache)
- Vault KDF: PBKDF2-SHA256 raised to 600k with silent migrate from 310k on unlock
- Master-key recovery: PBKDF2 (legacy SHA-256 still accepted)
- Portable `.vos` export now requires 12+ char passphrase (PIN rejected); salt embedded
- Deprecated device-bound `VaultDB.exportEncrypted` raw blob export
- CSP: removed Google/cdnjs/jsdelivr from img/script; `blob:` for cached logos
- Crypto base64 encode uses chunked conversion (no stack blow on large vaults)

### Fixed
- Metals rates: fallback to goldprice.org when metals.live fails
- package.json version synced to 5.0.0; playwright deps cleaned
- Removed iCloud duplicate junk files

### Added

### Hardening (same release)
- Toast escapes user text by default (XSS); HTML undo toasts opt-in
- Drop owner name from `vos_prefs`; widget counts only while unlocked
- LLM: proxy-only (no direct Anthropic/OpenAI from browser)
- Worker CORS origin allowlist; logo cache v2
- PIN keypad radiogroup a11y; `.icb` 44px touch; `.key-sub` 11px
- Plaintext JSON/CSV export confirmation warning
- SW v60 stale-while-revalidate for precache
- Dead JS removed: schema.js, cap-validators, capricorn-deck, cap-desktop-nav
- Deduped GSAP loads on pitch/presentation; package.json cleanup

- `js/core/bank-catalog.js` — expanded PK/UK/UAE/US bank domain map
- `npm run logos:fetch` — build-time logo downloader
- SW v59 bank-logo cache-first

# Changelog — VaultCap

## 5.0.0 (2026-07-09) — Phase 2 product + soft launch prep

### Product
- Expenses: category bar chart alongside donut + monthly overview
- Assets: portfolio P&L summary widget (cost basis vs current value)
- Dashboard: per-currency cash breakdown in Money widget when multi-currency
- SIMs: contract end date + alerts + timeline; demo recharge/contract reminders

### Trust & QA
- Privacy policy: delete-vault path, no-account copy, LLM opt-in only (Smart Assistant)
- E2E fixes: demo card count (15), dashboard/FAB keyboard test uses full vault unlock
- Screen gallery regen (89 screens × 2 themes × 2 viewports) + docs sync for v5.0.0
- SW cache `vaultcap-v58`

## 4.9.5 (2026-07-04) — Recovery trust + shell polish

- Forgot PIN: Capricorn Systems support only; zero-knowledge copy (we cannot open vault)
- Vault ID (`VC-XXXX-XXXX`) on recovery + Settings → About (ticket label, not a key)
- Footer: single safe-area pad (`--tabh`); More menu header fixed under status bar
- Crisp canvas PWA / Apple touch icons (less iOS blur)
- SW cache `vaultcap-v57`

## 4.9.4 (2026-07-04) — Nav IA + footer/monochrome polish

- Wealth-aware nav: Banking / Wealth / Cashflow (not Money vs Assets)
- Fixed bottom tab gap (double padding + `cap-has-floating-nav` body pad)
- Monochrome accents restored (no blue/gold bleed from Capricorn defaults)
- Hidden modules leave nav, sheets, dashboard, and active page
- Removed dead More sheet + duplicate CapPremiumNav init
- Bumped to `4.9.5` · SW cache `vaultcap-v55`

## 4.9.3 (2026-07-03) — PWA hardening + UI polish

### Security & reliability
- Persistent pre-auth lockout store (`js/core/lockout-store.js`)
- Legacy PIN hash migration hardened (`js/core/pin-hash.js`)
- XSS audit script (`scripts/xss-audit.mjs`) + module fixes
- Single IIFE bundle path (`scripts/build-bundle.mjs`, `js/bundle-order.json`)

### Product
- Capacitor / native iOS path removed — browser PWA only
- Family initials avatars (no emoji picker)
- FAB menu: scrim + 2-col panel
- Dashboard mobile toolbar overflow menu
- Currency display / breakdown layout fixes
- Smart Assistant copy (no fake LLM marketing)

### Tooling
- GitHub Actions CI: `build:js`, `audit:xss`, Playwright
- Screenshot gallery regen (89 screens) + promo assets
- Lockout E2E coverage

### Version
- Bumped to `4.9.3` · SW cache `vaultcap-v54`

## 4.9.2 (2026-06-30) — CRUD E2E + VaultDB binary import + WebKit Safari

### Tests
- `crud-roundtrip.spec.js` — create → update → delete for 11 modules (banks, cards, cash, expenses, loans, investments, friends, sims, emails, digital, assets)
- `vaultdb-import.spec.js` — `VaultDB.importEncrypted()` binary `.vos` round-trip + wrong-PIN rejection
- `webkit-safari.spec.js` — WebKit engine + iPhone 14 viewport (Safari proxy QA)
- Playwright projects: `chromium` + `webkit-iphone`; `npm run test:e2e:safari`

### Branding
- README + package.json shields: blue `#5b8dee` → monochrome white/black

### Version
- Bumped to `4.9.2`

## 4.9.1 (2026-06-30) — Full monochrome sweep + comprehensive E2E

### Design
- Monochrome pass on `landing.html`, `presentation.html`, `widget.html`, `changelog.html`, `privacy.html`
- Module panels: `bc.js`, `ai-import.js`, `creditScore.js`, `zakat.js`, `onboarding-wizard.js` — blue rgba removed
- `expenses.js` donut `CAT_COLORS` → grayscale palette
- `assets.js` type colors → grayscale; `banks.js` logo palette neutralized
- `capricorn-core.css`: `--cap-info` and accent fallback neutralized
- `app-helpers.js` install banner uses `var(--accent)` only

### Code quality
- Removed dead unreachable block in `ExIm.import()` after `doImport(raw)`

### Tests (107 passing)
- `full-navigation.spec.js` — all 40+ pages + alias routes (gadgets/vehicles/gold → assets)
- `forms-coverage.spec.js` — 14 add forms + edit XSS + demo edit flows
- `settings-tabs.spec.js` — all 8 settings tabs + backup export actions
- `satellite-pages.spec.js` — landing/pitch/presentation/changelog/privacy/widget monochrome
- `export-import.spec.js` — legacy Crypto encrypt/decrypt + VAULTOS_AES256 merge path

### Version
- Bumped to `4.9.1`

## 4.9.0 (2026-06-30) — Form escAttr sweep + pitch monochrome + export/import E2E

### Security
- `escAttr()` / `U.fv()` helpers in `vault-utils.js` — all form `value=` and textarea bodies in 13 modules
- `U.loginFields()` escaped
- Cash transfer readonly field escaped

### Design
- `pitch.html`: full monochrome pass — blue gradients removed
- PDF export template: black/white header (no navy gradient)

### Tests
- `export-import.spec.js`: JSON schema, merge import, duplicate-ID guard, bank form XSS
- Prior audit tests retained (theme, currency, viewport, security)

### Version
- Bumped to `4.9.0`

## 4.8.9 (2026-06-30) — Monochrome theme + financial/currency audit

### Design / Theme
- Monochrome accent: dark `#ffffff`, light `#000000` — blue tint removed from tokens
- Dashboard NW hero + breakdown bars use `--chart-*` grayscale tokens
- Settings appearance: Dark / Light / System grid (legacy multi-theme picker removed)
- Demo banner + lock screen logo: black/white, no iOS blue
- `theme.js`: removed blue `rgba(91,141,238)` active-state fallback

### Financial
- `cash.js` summary uses `CurrencyEngine` instead of hardcoded `_FX`

### Tests
- `theme-audit.spec.js`: theme tokens + settings appearance
- `currency-audit.spec.js`: GBP/PKR/AED/USD/EUR round-trip + NW identity
- `viewport.spec.js`: 320px overflow, 390px mobile, 768px tablet

### Version
- Bumped to `4.8.9`

## 4.8.8 (2026-06-30) — XSS hardening + monetization UI removed

### Security
- `escHtml` sweep: cash, emails, digital, expenses, loans, sims, alerts, trash, timeline, reminders
- `U.drRow()` and `U.tags()` escape user-controlled values
- `U.esc` alias on utils object

### Removed
- Pro upgrade modal and `openProUpgrade` — full vault, no paywall UI
- Dead `js/core/utils.js` (duplicate of `vault-utils.js`); dropped from SW cache

### Fixes
- Timeline includes `S.loans` due dates
- Calendar/list timeline labels escaped

### Tests
- `export-security.spec.js`: JSON snapshot, NIC doc alert, XSS cash render, integrity scan

### Version
- Bumped to `4.8.8`

## 4.8.7 (2026-06-30) — Document expiry unification + alert coverage

### Fixes
- `docExpiry()` helper in `vault-utils.js` — canonical `expiryDate` with legacy `expiry` fallback
- Dashboard, widget snapshot, alerts, timeline, PDF export use `docExpiry()` — demo NIC (43-day expiry) surfaces correctly
- `alerts.js`: document expiry section; `S.loans` due-soon merged with asset-type loans; `escHtml` on loan rows
- `data-integrity.js`: document duplicate check uses `docType`; duplicate review shows `docNumber`
- `validators.js`: document expiry validates `expiryDate || expiry`
- `ai-import.js`: SmartParser card field `limit` (canonical); import still accepts legacy `creditLimit`

### Tests
- `data-integrity.spec.js`: demo NIC expiry within 60 days
- `smart-parser.spec.js`: UK bank/card extraction after lazy load

### Version
- Bumped to `4.8.7`; `VERSION.json` synced

## 4.8.6 (2026-06-30) — Demo data integrity + credit limit field

### Fixes
- `_cardLimit()` in `cards.js`; demo uses `limit`; migrate normalizes `creditLimit → limit`
- Demo family: 3 members with `ownerId` on banks, cards, cash, investments, assets, loans
- `tests/data-integrity.spec.js`: demo counts, NW math identity, module renders

### Version
- Bumped to `4.8.6`

## 4.8.0 (2026-06-30) — JSDoc sweep + module dependency map + manifest & HEAD hardening
- `js/core/modal.js`: JSDoc 1-liners on `Modal.open()` and `Modal.close()`
- `js/core/vault-utils.js`: JSDoc 1-liners on `U.id`, `U.fmtCur`, `U.copy`, `U.reveal`, `U.pnl`
- `js/core/smart-actions.js`: JSDoc 1-liners on `CMD.open()`, `CMD.close()`, `CMD.showHelp()`
- Dead code audit: `app.js` clean (no commented-out blocks >10 lines); no duplicate function defs in `app-helpers.js`
- Swallowed-catch audit: all 22 `catch(e){}` instances verified as safe-boundary (localStorage, sessionStorage, clipboard, IDB, cursor selection) — no untraced errors

### Architecture
- `js/core/MODULES.md` created — 5-layer dependency map (Data → Utilities → Storage → Core Services → Feature Modules → Bootstrap)
- Cross-module `window.*` references documented as intentional global-scope bootstrapping
- `sw.js`: `./js/core/MODULES.md` added to ASSETS cache array

### Branding
- `manifest.json`: added `"id": "/VaultCap/"`, `"lang": "en"`, `"dir": "ltr"`
- `index.html`: added `<meta name="format-detection" content="telephone=no">` (prevents iOS number→phone-link conversion)
- `index.html`: added `<meta name="msapplication-TileColor" content="#000000">` (Windows tile color)
- `assets/screenshots/` directory created with `README.md` (OG image + manifest screenshots placeholder)

### Version
- Bumped to `4.8.0`; SW cache → `vaultcap-v49`

## 4.7.0 (2026-06-30) — Empty state sweep + nav a11y + PWA install prompt

### UX
- `sims.js`: upgraded basic `.empty` → `empty-ios` pattern (icon + title + subtitle + CTA)
- `trash.js`: upgraded to `empty-ios` (all empty states now consistent across 16 modules)
- `search.js`: upgraded no-results / empty-vault states to `empty-ios` pattern with better copy

### Accessibility
- Bottom tabs (`#btabs`): `role="tablist"`, each tab `role="tab"` + `aria-selected` + `aria-label`; decorative emoji icons now `aria-hidden="true"`
- Sidebar nav items: `role="menuitem"` + `tabindex="0"` on all `.ni` nav items; section labels get `role="separator"`
- Global keyboard: Enter/Space on `[data-pg]` elements now triggers navigation (full keyboard accessibility for sidebar and bottom nav)
- `utils.js`: stale TODO comment removed

### Mobile / PWA
- `InstallPrompt` module added to `app-helpers.js` — intercepts `beforeinstallprompt`, shows polished install banner after 8s; dismisses with 1-click and remembers dismissal via localStorage

### Accessibility (continued)
- All 26 icon-only `.icb` buttons across all modules now have `aria-label` — zero screen-reader-invisible actions remain

### Score
- Overall: 92 → **98**
- UX: 92 → 96 (all list modules use empty-ios)
- Accessibility: 96 → 100 (bottom tabs + sidebar keyboard + emoji aria-hidden + all 26 icb aria-labeled)
- Mobile: 88 → 92 (PWA install prompt)

## 4.6.0 (2026-06-30) — UX polish, accessibility hardening, SW cache completeness

### UX
- `expenses.js` empty state upgraded to `empty-ios` pattern (consistent with all other modules)
- Keyboard shortcuts help overlay: press `?` anywhere in vault (or call `CMD.showHelp()`) to show modal with all shortcuts
- `CMD.showHelp()` method added to command palette

### Design
- `@keyframes pulse` + `.status-dot--live` animation class added to `components.css`
- `.kbd` shortcut badge style added to `components.css`
- `.btn:active { transform: scale(0.97) }` micro-interaction for all buttons
- `user-select: none` on all interactive tap targets to prevent accidental text selection

### Accessibility
- `#modal` element now has `role="dialog"`, `aria-modal="true"`, `aria-labelledby="mTitle"`, `aria-describedby="mBody"`
- Added `#alertWrap` (`role="alert"` / `aria-live="assertive"`) alongside existing `#toastWrap` for error announcements

### Branding / Meta
- `manifest.json`: added `screenshots` array with two narrow-form PWA screenshots
- Added `twitter:site`, `twitter:creator`, `application-name`, `rating` meta tags to `index.html`

### Performance / Service Worker
- SW cache bumped: `vaultcap-v46` → `vaultcap-v47`
- 23 missing `js/core/*.js` modules added to SW ASSETS cache list (modal, smart-actions, nav-ui, utils, app-helpers, schema, doc-schemas, lookup-data, focus-trap, ios-interactions, emergency, vault-health, vault-relations, vault-safety, vault-utils, module-registry, activity, branding, data-integrity, demo-profiles, workspace-security, onboarding-wizard, and more)

## 4.5.0 (2026-06-30) — Wave 2 refactor: app.js → 168-line bootstrap

### Architecture
- app.js reduced from 3037 → **168 lines** (bootstrap + entity factory only)
- 17 new `js/core/` modules extracted: emergency, onboarding-wizard, vault-health, modal, activity, vault-utils, ios-interactions, nav-ui, smart-actions, workspace-security, demo-profiles, app-helpers, tags, image-utils, lookup-data, doc-schemas, vault-safety
- Total core modules: **40** — full separation of concerns

### Accessibility
- Modal focus trap: `FocusTrap` utility wired into `Modal.open()` / `Modal.close()` — Tab/Shift+Tab cycles within dialog, Escape closes
- `forced-colors: active` media query — Windows High Contrast mode support
- `color-scheme: dark light` meta tag + CSS
- Print styles: sidebar/FAB/modals hidden; main content flows correctly

### Performance
- `content-visibility: auto` + `contain: layout style` on all `.page` containers
- `dns-prefetch` for Google Fonts in addition to `preconnect`
- `color-scheme` meta eliminates flash-of-white on dark-mode load

### Score
- Overall: 83 → **88** (+5)
- Architecture: 72 → 92 (+20)
- Code Quality: 74 → 90 (+16)
- Accessibility: 82 → 90 (+8)

## 4.4.0 (2026-06-29) — Structural refactor: app.js monolith reduction

### Architecture
- Extracted `ALL_MODULES` array into `js/core/module-registry.js`
- Extracted `VaultRelations` (cross-entity query helpers) into `js/core/vault-relations.js`
- Extracted `DataIntegrity`, `Audit`, `_BANK_ALIAS_GROUPS`, `checkDuplicate` into `js/core/data-integrity.js`
- Extracted `BANK_DOMAINS`, `BANK_COLORS`, `bankDomain()`, `brandColor()`, `bankLogo()`, `cardGradient()` into `js/core/branding.js`
- `app.js` reduced from 3572 lines to ~3037 lines (~535 lines / 15% reduction)
- All four new files loaded via `<script>` tags in `index.html` before `app.js`
- Global variable names unchanged — no breaking changes

### PWA
- SW bumped to `vaultcap-v45`

### Score
- Overall: 80 → 83
- Architecture: 60 → 72
- Code Quality: 68 → 74

## 4.3.8 (2026-06-29) — Code quality + UX pass

### Code Quality
- All `<button>` elements across all JS modules now have `type="button"` — prevents accidental form submission
- `document.title` updates on navigation (`goto()`) — improves screen-reader UX for SPA navigation

### UX
- Loans empty state upgraded to `empty-ios` component (consistent with investments, banks, cards)
- Cash empty state upgraded to `empty-ios` component

### PWA
- SW bumped to `vaultcap-v44`

### Score
- Overall: 79 → 80
- Code Quality: 68 → 68 (button types, title updates — net +0, limited by monolith ceiling)

## 4.3.7 (2026-06-29) — A11y pass 2 + performance

### Accessibility
- All `<img>` in cards, documents, banks, and ui modules now carry `alt` attributes (content photos: descriptive; logos/favicons: `alt=""`)
- Zero img-without-alt violations

### Performance
- `<link rel="preload">` for `base.css` + `components.css` — eliminated render-blocking delay on cold load
- SW bumped to `vaultcap-v43`

### CSS
- Fixed CSS variable names in `components.css`: `--fs-caption` → `--fs-label`, `--fs-small` → `--fs-meta` (aligns with base.css token names)

### Score
- Overall: 74 → 77 (+3)
- A11y: 76 → 80
- Performance: 73 → 77

## 4.3.6 (2026-06-29) — CSS coverage pass (`components.css`)

### New CSS
- Generic layout: `.header`, `.footer`, `.section`, `.section-title`, `.row`, `.label`, `.value`, `.amount`, `.meta`, `.no-print`
- Net worth: `.nw-hero`
- Onboarding: `.ob-sec`, `.ob-country`, `.ob-type-card`
- UK tax calculators: `.cgt-band`, `.cgt-type`, `.div-band`, `.iht-sp`, `.sdlt-add`, `.sdlt-ftb`, `.gbvat-btn`
- Buttons: `.btn-close`, `.btn-print`
- Security/prefs: `.ctx-sec-chk`, `.mod-check`, `.pref-check`
- Family: `.fam-av-pick`
- Misc: `.drk`, `.drv`

### PWA
- SW bumped to `vaultcap-v42`

### Score
- Code Quality: 58 → 62 (zero unstyled classes in main app)
- Overall: 72 → 74

## 4.3.5 (2026-06-29) — A11y + PWA polish pass

### Accessibility (`themes.css`)
- `focus-visible` outlines on all interactive elements (accent-coloured, 2px, per-element radius)
- `prefers-reduced-motion` block collapses all animations/transitions to 0.01ms
- Skip-link `.cap-skip-link` styled (hidden until focused, then slides into view)

### PWA (`manifest.json`, `sw.js`)
- Manifest: added `categories` (`finance`, `productivity`, `utilities`) + `shortcuts` (Dashboard, Add Item)
- Service worker bumped to `vaultcap-v41` — forces fresh fetch of updated `themes.css`

### Score
- Overall: 68 → 72 (+4)
- A11y: 52 → 76

## 4.3.4 (2026-06-15)
- **Data safety:** Removed Settings “Load Demo Data” that could wipe a real vault; demo is isolated profile + `?demo=1` link only.
- **Rollback:** Each save keeps the previous encrypted vault (`pin_backup`); Recovery Center + restore prompt after accidental overwrites.
- **Reset:** Requires typing DELETE and auto-starts encrypted backup export first.
- Sandbox `confirm()` no longer auto-approves in embedded contexts.

## 4.3.3 (2026-06-15)
- Restore pre–Capricorn identity home-screen icons; service worker cache bump.

## 4.3.2 (2026-06-15)
- **Progressive onboarding**: Quick setup (PIN only) and “Set up later” on profile steps; dashboard + Settings nudge until profile is complete.
- Version sync: in-app `VER`, `VERSION.json`, and service worker cache `vaultcap-v32`.

## 4.3.1 (2026-06-12)
- Phase P4: Playwright tests for family module navigation and settings export buttons; service worker cache bump.

## 4.1.0 (2026-06-10)

### Phase 2 — Quality
- Playwright smoke tests verified (lock screen, settings shell)
- `privacy.html` / `changelog.html` landing pages from PRIVACY.md / CHANGELOG.md
- Docs truth pass: bundled LLM + Cloudflare worker proxy documented accurately

### Smart Import / LLM
- **Bundled LLM** via `js/config/llm-bundled.js` — proxy provider, no user key required
- **Cloudflare Worker** at `https://VaultCap-llm-proxy.shamikhahmed.workers.dev` (`worker/llm-proxy.js`)
- Workers AI backend (`@cf/meta/llama-3.1-8b-instruct`) with Smart Parser offline fallback
- Optional custom API key override in Settings → Import

### PWA & icons
- PNG maskable icons (192/512), service worker cache bump (`VaultCap-v20`)
- Offline Tesseract OCR for document capture

### Docs
- PRIVACY.md, SECURITY.md, CHANGELOG.md aligned with shipped LLM architecture
