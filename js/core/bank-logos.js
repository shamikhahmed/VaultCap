'use strict';
/* BankLogos: which bundled files in assets/banks really are the bank's logo, checked by eye one at a time.
 * Left out: made-up tiles with initials, and files that show another company's mark or a drawing of our own.
 * A wide logo is cut to its own symbol where it has one, so it reads in a small tile. Nothing is redrawn.
 * A bank that is not here is shown by name. LogoEngine asks this file first, so nothing else decides. */
const BankLogos = (() => {
  // file name : the logo's own main colour, darkened where needed so white type on it reads
  const REAL = new Map(('ybonline-co-uk:017493 baj-com-sa:080808 cbonline-co-uk:da2507 westbrom-co-uk:480878 yesbank-in:da1643 thenottingham-com:007a49 summitbank-com-pk:797057 smebank-org:b44a1b sbi-co-in:017493 samba-com-pk:386898 sabb-com:da1625 riyadbank-com:03796d nbbonline-com:c80818 idbp-com-pk:0808f8 cdb-com-cn:d82828 bankmuscat-com:cc303e bankboubyan-com:d82838 bankalbilad-com:c80828 bajk-com-pk:086838 arabbank-ae:0271a9 alahli-com:084838 ajmanbank-ae:826845 zempler-com:457082 wio-io:5808f8 uob-com-sg:db0606 ulsterbank-co-uk:381858 teachersbs-co-uk:b34f4f societegenerale-com:db0606 paklibya-com-pk:2868b8 maybank2u-com-my:826800 kroo-com:382848 kfh-com:1d8104 payfast-pk:080888 danskebank-co-uk:082848 cimb-com:780828 sadapay-com:a95b45 silkbank-com-pk:880848 finca-pk:a81838 bankalfalah-com:da2525 hbl-com:077f70 abl-com:bc4420 adcb-com:d80404 adib-ae:0471a7 advanspakistan-com:007c34 ahliunited-com:00757a ' +
    'ajbell-co-uk:c80015 akhuwat-org-pk:0e6641 albaraka-bh:9b5a12 albaraka-com-pk:ce1532 aldermore-co-uk:82690b ' +
    'alfransi-com-sa:01282e alhilalbank-ae:9f5314 alinma-com:002134 allica-bank:bb3b00 ally-com:852ef2 ' +
    'alrajhibank-com-sa:2119fb alrayan-com:03758d alrayanbank-co-uk:03758e americanexpress-com:0069c4 ' +
    'anb-com-sa:006dc4 anna-money:ab4839 anz-com:03253c apnabank-com-pk:4f7528 apple-com:1d1d1f aquacard-co-uk:007687 ' +
    'arbuthnotlatham-co-uk:00285a askaribank-com-pk:097495 atombank-co-uk:b63964 axisbank-com:980053 ' +
    'bank-abc-com:15768d bankalhabib-com:017a3c bankdhofar-com:ae5013 bankfab-com:67686b bankislami-com-pk:0059aa ' +
    'bankofamerica-com:cf1532 bankofbaroda-ae:b34219 bankofchina-com:b21a29 bankofscotland-co-uk:002575 ' +
    'bankofsharjah-com:033f7e banquemisr-ae:766836 barclays-ae:007192 barclays-co-uk:00739e bbkonline-com:8e5e1d ' +
    'blme-com:004162 bmo-com:006dae bnpparibas-com:007652 boc-cn:b21a29 bochk-com:b21a29 bok-com-pk:154075 ' +
    'bop-com-pk:b24a18 brownshipley-com:2c757b bunq-com:256bb1 burgan-com:346e97 bykea-com:017d23 ' +
    'cambridgebs-co-uk:be2c76 capitalone-co-uk:c72c2c capitalone-com:cb2226 cash-app:017e2a cashplus-com:416f82 ' +
    'caxtonfx-com:ca1c25 cbd-ae:5d6e1c cbq-qa:a40045 chase-co-uk:005bb7 chase-com:005bb8 chime-com:127647 ' +
    'cibc-com:c4203f citi-com:046eb0 citibank-ae:046eb0 citibank-co-uk:255be3 citibank-com:046eb0 ' +
    'citibank-com-pk:046eb0 closebrothers-com:186da1 co-operativebank-co-uk:00739f commbank-com-au:756907 ' +
    'commerzbank-com:806800 coutts-com:000000 coventrybuildingsociety-co-uk:2769b2 credit-agricole-com:01767d ' +
    'cumberland-co-uk:696968 curve-com:000000 cynergybank-co-uk:007667 db-com:0018a8 dbs-com:d61920 dib-ae:0b7947 ' +
    'dibpak-com:0b7947 discover-com:a15712 dohabank-com:01509e duncanlawrie-com:7f6a2f easypaisa-com-pk:00793c ' +
    'ecology-co-uk:00312e emiratesislamic-ae:3d0e50 emiratesnbd-com:0c1f43 fairfx-com:3c6ea5 faysalbank-com:246c84 ' +
    'fidelity-com:317923 finja-pk:c5371c firstdirect-com:030303 flagstoneim-com:257373 freetrade-io:000000 ' +
    'furnessbs-co-uk:8f586e fwbl-com-pk:af014a gatehousebank-com:21527d getchip-uk:000000 goldmansachs-com:090909 ' +
    'gulfbank-com:b24813 habibbank-com:16601d habibmetro-com:165e1d halifax-co-uk:006ab4 hampden-co-uk:72223b ' +
    'handelsbanken-co-uk:016fad hangseng-com:da0000 hbfc-com-pk:00756a hblmfb-com:5a6f6e hdfcbank-com:d30909 ' +
    'hl-co-uk:131e4a hoaresbank-co-uk:7d6836 hsbc-ae:ca2c1e hsbc-co-uk:ca2c1d hsbc-com-hk:ca2c1d hsbc-com-pk:ca2c1e ' +
    'hsbc-com-sg:ca2c1e icbc-ae:b00005 icbc-com-cn:b00005 icicibank-com:97291e idfcfirstbank-com:aa011e ' +
    'ii-co-uk:0000a0 indusind-com:9b393a ing-com-au:ab4c1a ing-de:b24400 ing-nl:b24400 investec-com:050505 ' +
    'jazzcash-com-pk:826704 johnlewis-com:000000 jpmorgan-com:232425 jsbl-com:89620a kashf-org:872828 ' +
    'khushhalibank-com-pk:034887 klarna-com:895a6e kotak-com:0e2057 leedsbuildingsociety-co-uk:2a294d ' +
    'lloydsbank-com:006a4d macquarie-com:231f20 marbles-com:8c6404 marcus-co-uk:3f4f62 marksandspencer-com:000000 ' +
    'mashreq-com:a45716 mcb-com-pk:357a30 mcbislamicbank-com:367422 meezanbank-com:5c2183 ' +
    'metrobankonline-co-uk:d51820 monese-com:0861d9 money-asda-com:002d3b moneyboxapp-com:012626 moneygram-com:d50101 ' +
    'monument-co:232323 monzo-com:14233c morganstanley-com:002a4f n26-com:06746b nab-com-au:010000 ' +
    'nationwide-co-uk:011445 natwest-com:3a0f53 nayapay-com:bb3a11 nbc-ca:da0000 nbf-ae:0173a4 nbk-com:1d417d ' +
    'nbo-om:0951d2 nbp-com-pk:42783f nbq-ae:d51924 newcastle-co-uk:587300 nomobank-com:2a303a nowmoney-me:896100 ' +
    'nrspbank-com:02794e nutmeg-com:392106 oaknorth-co-uk:167558 ocbc-com:d90512 onesavingsbank-com:202a54 ' +
    'pakbrunei-com-pk:c92c22 pakoman-com:cd1d22 pakpost-gov-pk:ce231a paragonbank-co-uk:5f713a pay-google-com:326ac6 ' +
    'paypal-com:002891 paysend-com:040404 pkic-com:14449c pnc-com:a35518 pockit-com:756c14 postoffice-co-uk:d6103d ' +
    'principality-co-uk:d4062e qib-com-qa:0e6ea6 qnb-com:3b689d rac-co-uk:c03e06 raisin-co-uk:2168b2 ' +
    'rakbank-ae:d31f23 rbc-com:023399 rbs-co-uk:3a0e51 remitly-com:2b4059 revolut-com:000000 ruya-ae:1f1f23 ' +
    'saffronbs-co-uk:6a6674 sainsburysbank-co-uk:905c12 santander-co-uk:d40000 saudipak-com:007842 sc-com:0367d3 ' +
    'schroderspersonalwealth-co-uk:577057 schwab-com:0073a0 scotiabank-com:d40f17 securetrustbank-com:007098 ' +
    'shawbrook-co-uk:ca0080 sib-ae:001588 simplii-com:ca0079 sindhbank-com-pk:0c5c40 sindhmfb-com:3d6d51 ' +
    'skipton-co-uk:006cbc smile-co-uk:c52575 sofi-com:00708a soneribank-com:826411 starlingbank-com:321e37 ' +
    'tandem-co-uk:005840 tangerine-ca:b24d15 td-com:2d7a1c telenorbank-pk:00793c tescobank-com:d70e1f ' +
    'theaa-com:826900 tide-co:1929d6 timepey-com:ce2626 trading212-com:00749d tsb-co-uk:1f6f8d ubank-com-au:00766c ' +
    'ubl-com-pk:0e7777 ubluk-com:005aa0 usbank-com:d31428 vanguardinvestor-co-uk:c80011 vanquis-co-uk:2c297a ' +
    'varomoney-com:7e4fbb venmo-com:006cc5 virginmoney-com:d50a0a weatherbys-bank:231f20 wellsfargo-com:cc1c25 ' +
    'westernunion-com:7c6b00 westpac-com-au:d1221d wirexapp-com:000e0d wise-com:45782f withplum-com:1a092b ' +
    'worldremit-com:8641dd xe-com:040f6b yap-ae:5d34b0 ybs-co-uk:007832 yonder-co-uk:377273 zopa-com:3a7662 ' +
    'ztbl-com-pk:866203').split(' ').map((x) => x.split(':')));
  const slug = (d) => String(d || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  let keys = null;
  function domains() {
    if (keys) return keys;
    keys = new Map();
    [typeof BANK_CATALOG !== 'undefined' ? BANK_CATALOG : {}, typeof BANK_DOMAINS !== 'undefined' ? BANK_DOMAINS : {}]
      .forEach((m) => Object.entries(m).forEach(([k, v]) => keys.set(k.toLowerCase(), v)));
    // Names the catalogue leaves without an address, or whose local address is only a branch of the same bank
    [['cimb', 'cimb.com'], ['cimb bank', 'cimb.com'], ['zempler', 'zempler.com'], ['zempler bank', 'zempler.com'], ['bnp paribas uae', 'bnpparibas.com'], ['state bank of india uk', 'sbi.co.in']]
      .forEach(([k, v]) => keys.set(k, v));
    return keys;
  }
  /** The bank's own domain. Exact name first, then a known name that begins this one ("HBL" in "HBL Gold").
   *  Never a loose match: a wrong bank's logo is worse than none. */
  function domain(name) {
    const n = String(name || '').trim().toLowerCase();
    if (!n) return null;
    const map = domains();
    if (map.has(n)) return map.get(n);
    const world = typeof WorldBanks !== 'undefined' && WorldBanks.domain(n);
    if (world) return world;
    if (typeof SMART_DB !== 'undefined' && Array.isArray(SMART_DB.banks)) {
      const b = SMART_DB.banks.find((x) => [x.name, ...(x.aliases || [])].some((a) => String(a).toLowerCase() === n));
      const hit = b && [b.name, ...(b.aliases || [])].map((a) => map.get(String(a).toLowerCase())).find(Boolean);
      if (hit) return hit;
    }
    const words = n.split(/\s+/);
    for (let i = words.length - 1; i > 0; i--) {
      const head = words.slice(0, i).join(' ');
      if (head.length > 2 && !/^(bank|the|al|first|national|bank of|national bank|national bank of)$/.test(head) && map.has(head)) return map.get(head);
    }
    return null;
  }
  const has = (d) => REAL.has(slug(d));
  /** Path of the real logo for the first of these names that has one, or ''. */
  function url(...names) {
    for (const n of names) { const d = domain(n); if (d && has(d)) return 'assets/banks/' + slug(d) + '.png'; }
    return '';
  }
  /** The logo's main colour, or ''. */
  function colour(...names) {
    for (const n of names) { const d = domain(n); if (d && has(d)) return '#' + REAL.get(slug(d)); }
    return '';
  }
  /** Logos much wider than tall: they get a tile of their own shape. The value is the name the logo already spells. */
  const WIDE = new Map([['hbl-com', 'HBL'], ['hblmfb-com', ''], ['silkbank-com-pk', 'Silkbank'], ['thenottingham-com', ''], ['bajk-com-pk', '']]);
  const file = (u) => u.slice(13, -4);
  /** The picture, or '' for a bank without a checked logo. */
  function img(...names) {
    const u = url(...names);
    return u ? `<img class="wt-logo${WIDE.has(file(u)) ? ' wt-logo--wide' : ''}" src="${u}" alt="" loading="lazy" decoding="async">` : '';
  }
  /** The part of a card's name its wide logo already spells ("HBL " in "HBL Gold"), or ''. */
  function spelt(name, ...names) {
    const w = WIDE.get(file(url(...names))), n = String(name);
    return w && n.toLowerCase().startsWith(w.toLowerCase() + ' ') ? n.slice(0, w.length + 1) : '';
  }
  return { domain, has, url, img, spelt, colour, count: REAL.size };
})();
window.BankLogos = BankLogos;
