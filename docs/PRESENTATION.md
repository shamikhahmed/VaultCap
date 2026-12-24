# VaultCap presentation

**Everything you own, locked in your phone.** Everything you own, encrypted on your device.

The slides are in [pitch.html](../pitch.html). They are made by `capricorn-lab/scripts/build-decks.mjs`. Change the words there, not here.

## Why

Your bank is in one app, your passport in a drawer, and your family has no idea where anything is.

## What it does

**One honest total.** Banks, cash, gold, property, loans and committees add up to a single net worth, in the currency you think in.

**Papers that warn you first.** Passports, IDs, licences and warranties sit behind your PIN, with reminders before they run out.

**Zakat, worked out.** It reads what you already saved, applies the silver or gold threshold you choose, and shows how it got there.

## What happens to your data

Stays on your device: Accounts, cards, documents, family profiles and backups — encrypted with AES-256-GCM before they are saved.

May leave it:

- Public exchange and metal rates. A request for today’s rates from open.er-api.com, goldprice.org and metals.live. No vault data is sent.
- Smart Import (optional). Smart Import parsing goes to a Capricorn Cloudflare Worker only if you turn it on in Settings → Import.

Your vault is encrypted on this device with your PIN. If you forget it, your data can't be recovered — keep an export somewhere safe.
