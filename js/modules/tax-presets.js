'use strict';
// VaultCap — researched personal income-tax presets. © 2026 Shamikh Ahmed. Source-available.
/* One entry per country: resident, single, employment income, annual, local currency.
   b: marginal bands as [upperBound, rate] (upper null = no limit), applied to taxable income.
   ded: allowance deducted before the bands. credit: tax credit = ded-like amount × lowest rate.
   dedPct: allowance as a share of income, capped. taper: no tax up to zeroTo, then base − slope × income off.
   flatCredit: fixed amount off the tax. rebate: {maxTaxable, max} (India 87A).
   sur: [{label, ofTax|ofIncome}] added after credits. verify: figure not confirmed against the
   official text. approx: the real rule is a formula or regional; bands only approximate it.
   Research and sources: docs/research/worldwide-features.md §2.2. Never roll a preset forward
   silently — add a new year instead. */
const TAX_PRESETS = {
  US: { year: '2026', cur: 'USD', ded: 16100, label: 'Federal income tax (single)', src: 'https://www.irs.gov/newsroom/one-big-beautiful-bill-provisions-individuals-and-workers',
    note: 'Federal only, single filer, standard deduction $16,100. State income tax, Social Security and Medicare (FICA) are extra.',
    b: [[12400, .10], [50400, .12], [105700, .22], [201775, .24], [256225, .32], [640600, .35], [null, .37]] },
  CA: { year: '2026', cur: 'CAD', credit: 16452, label: 'Federal income tax', src: 'https://taxsummaries.pwc.com/canada/individual/taxes-on-personal-income',
    note: 'Federal only — your province or territory adds its own tax. Basic personal amount $16,452 taken as a credit (smaller for high incomes, not modelled).',
    b: [[58523, .14], [117045, .205], [181440, .26], [258482, .29], [null, .33]] },
  AU: { year: '2026-27', cur: 'AUD', label: 'Resident income tax', src: 'https://taxsummaries.pwc.com/australia/individual/taxes-on-personal-income',
    note: 'Australian residents, 1 July 2026 to 30 June 2027. Includes the 2% Medicare levy (low-income reductions not modelled).',
    b: [[18200, 0], [45000, .15], [135000, .30], [190000, .37], [null, .45]], sur: [{ label: 'Medicare levy (2%)', ofIncome: .02 }] },
  IN: { year: 'Tax year 2026-27', cur: 'INR', ded: 75000, rebate: { maxTaxable: 1200000, max: 60000 }, label: 'New regime', src: 'https://incometaxindia.gov.in',
    note: 'New tax regime, salaried: ₹75,000 standard deduction and the s.87A rebate (no tax up to ₹12 lakh taxable). 4% health & education cess included. Marginal relief and surcharge above ₹50 lakh not modelled.',
    b: [[400000, 0], [800000, .05], [1200000, .10], [1600000, .15], [2000000, .20], [2400000, .25], [null, .30]], sur: [{ label: 'Health & education cess (4%)', ofTax: .04 }] },
  NG: { year: '2026', cur: 'NGN', verify: true, label: 'Personal income tax (Nigeria Tax Act 2025)', src: 'https://taxsummaries.pwc.com/nigeria/individual/taxes-on-personal-income',
    note: 'Nigeria Tax Act 2025, in force 1 January 2026. Consolidated relief is abolished; rent relief (20% of rent, max ₦500,000) and pension/NHF/NHIS contributions are deductible — subtract them from income first.',
    b: [[800000, 0], [3000000, .15], [12000000, .18], [25000000, .21], [50000000, .23], [null, .25]] },
  KE: { year: '2026', cur: 'KES', flatCredit: 28800, label: 'PAYE (annualised)', src: 'https://www.kra.go.ke/individual/filing-paying/types-of-taxes/paye',
    note: 'Monthly PAYE bands × 12 with personal relief KES 2,400/month. SHIF, Housing Levy and NSSF are deductible — subtract them from income first.',
    b: [[288000, .10], [387996, .25], [6000000, .30], [9600000, .325], [null, .35]] },
  ZA: { year: '2026/27', cur: 'ZAR', flatCredit: 17820, label: 'Income tax (under 65)', src: 'https://www.sars.gov.za/tax-rates/income-tax/rates-of-tax-for-individuals/',
    note: '1 March 2026 to 28 February 2027. Under-65 primary rebate R17,820 (tax threshold R99,000). Rebates for 65+ not included.',
    b: [[245100, .18], [383100, .26], [530200, .31], [695800, .36], [887000, .39], [1878600, .41], [null, .45]] },
  BR: { year: '2026', cur: 'BRL', verify: true, dedPct: { rate: .20, max: 17640 }, taper: { zeroTo: 60000, until: 88200, base: 8429.73, slope: .095575 }, label: 'IRPF (annual table)', src: 'https://www.gov.br/receitafederal/pt-br/assuntos/meu-imposto-de-renda/tabelas/2026',
    note: 'Income earned in 2026, with the 20% simplified discount. No tax up to R$60,000 a year, and a shrinking reduction up to R$88,200 (Lei 15.270/2025). INSS and the minimum tax on very high incomes are not modelled.',
    b: [[29145.60, 0], [33919.80, .075], [45012.60, .15], [55976.16, .225], [null, .275]] },
  MX: { year: '2026', cur: 'MXN', label: 'ISR (annual)', src: 'https://taxsummaries.pwc.com/mexico/individual/taxes-on-personal-income',
    note: 'Annual ISR table for 2026. Employment subsidy not modelled.',
    b: [[10135.11, .0192], [86022.11, .064], [151176.19, .1088], [175735.66, .16], [210403.69, .1792], [424353.97, .2136], [668840.14, .2352], [1276925.98, .30], [1702567.97, .32], [5107703.92, .34], [null, .35]] },
  ID: { year: '2026', cur: 'IDR', ded: 54000000, label: 'PPh 21 (UU HPP)', src: 'https://www.pajak.go.id',
    note: 'Single person PTKP Rp54 million (add Rp4.5 million per dependant yourself). Monthly withholding uses TER tables; this is the annual reconciliation.',
    b: [[60000000, .05], [250000000, .15], [500000000, .25], [5000000000, .30], [null, .35]] },
  PH: { year: '2023+', cur: 'PHP', label: 'Income tax (TRAIN)', src: 'https://www.bir.gov.ph/income-tax',
    note: 'Graduated rates for compensation income from 2023 onwards.',
    b: [[250000, 0], [400000, .15], [800000, .20], [2000000, .25], [8000000, .30], [null, .35]] },
  BD: { year: 'FY 2026-27', cur: 'BDT', verify: true, label: 'Income tax', src: 'https://taxsummaries.pwc.com/bangladesh/individual/taxes-on-personal-income',
    note: 'Tax-free threshold Tk 400,000 (women and 65+: Tk 450,000 — edit the first band and move the others up by the same amount). Minimum tax and the wealth surcharge are not modelled.',
    b: [[400000, 0], [700000, .10], [1100000, .15], [1600000, .20], [3600000, .25], [null, .30]] },
  EG: { year: '2024+', cur: 'EGP', ded: 20000, verify: true, approx: true, label: 'Income tax (Law 7/2024)', src: 'https://taxsummaries.pwc.com/egypt/individual/taxes-on-personal-income',
    note: 'Personal exemption EGP 20,000. Above EGP 600,000 the lower bands drop away step by step — not modelled, so tax is understated for high earners.',
    b: [[40000, 0], [55000, .10], [70000, .15], [200000, .20], [400000, .225], [1200000, .25], [null, .275]] },
  JP: { year: '2026', cur: 'JPY', ded: 620000, approx: true, label: 'National income tax', src: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1199.htm',
    note: 'Basic deduction ¥620,000. In 2026 it is higher for lower incomes (¥1,040,000 up to ¥4.89 million of total income, ¥670,000 up to ¥6.55 million), so tax is overstated there. Includes the 2.1% reconstruction surtax. Local inhabitant tax (~10%) not included — enter income after the employment deduction.',
    b: [[1950000, .05], [3300000, .10], [6950000, .20], [9000000, .23], [18000000, .33], [40000000, .40], [null, .45]], sur: [{ label: 'Reconstruction surtax (2.1%)', ofTax: .021 }] },
  SG: { year: 'YA 2024+', cur: 'SGD', label: 'Resident income tax', src: 'https://www.iras.gov.sg/taxes/individual-income-tax/basics-of-individual-income-tax/tax-residency-and-tax-rates/individual-income-tax-rates',
    note: 'Resident rates on chargeable income (after reliefs).',
    b: [[20000, 0], [30000, .02], [40000, .035], [80000, .07], [120000, .115], [160000, .15], [200000, .18], [240000, .19], [280000, .195], [320000, .20], [500000, .22], [1000000, .23], [null, .24]] },
  MY: { year: 'YA 2026', cur: 'MYR', ded: 9000, label: 'Resident income tax', src: 'https://www.hasil.gov.my/wp-content/uploads/spesifikasi-kaedah-pengiraan-berkomputer-pcb-2026.pdf',
    note: 'Self relief RM9,000. Other reliefs (EPF, insurance, lifestyle) and the RM400 rebate not included.',
    b: [[5000, 0], [20000, .01], [35000, .03], [50000, .06], [70000, .11], [100000, .19], [400000, .25], [600000, .26], [2000000, .28], [null, .30]] },
  TR: { year: '2026', cur: 'TRY', label: 'Income tax (wages)', src: 'https://taxsummaries.pwc.com/turkiye/individual/taxes-on-personal-income',
    note: 'Wage-income bands. Minimum-wage exemption not modelled. For non-wage income the 27% band ends earlier, at TRY 1,000,000.',
    b: [[190000, .15], [400000, .20], [1500000, .27], [5300000, .35], [null, .40]] },
  ES: { year: '2026', cur: 'EUR', credit: 5550, approx: true, label: 'IRPF (state + average region)', src: 'https://sede.agenciatributaria.gob.es',
    note: 'Approximation: state scale plus an average regional scale. Your autonomous community (Madrid, Catalonia, Valencia…) differs — edit the bands. The personal minimum of €5,550 is taken off the tax, not off income.',
    b: [[12450, .19], [20200, .24], [35200, .30], [60000, .37], [300000, .45], [null, .47]] },
  IT: { year: '2026', cur: 'EUR', label: 'IRPEF', src: 'https://taxsummaries.pwc.com/italy/individual/taxes-on-personal-income',
    note: 'National IRPEF bands; the middle rate is 33% from 2026. Employee tax credits and regional/municipal surcharges not modelled.',
    b: [[28000, .23], [50000, .33], [null, .43]] },
  NL: { year: '2026', cur: 'EUR', label: 'Box 1 (below state-pension age)', src: 'https://www.belastingdienst.nl/wps/wcm/connect/nl/werk-en-inkomen/content/hoeveel-inkomstenbelasting-betalen',
    note: 'Box 1 including national insurance, below AOW age. General and labour tax credits not modelled, so this overstates tax.',
    b: [[38883, .3575], [78426, .3756], [null, .495]] },
  NZ: { year: '2026-27', cur: 'NZD', label: 'Income tax', src: 'https://www.ird.govt.nz/income-tax/income-tax-for-individuals/tax-codes-and-tax-rates-for-individuals/tax-rates-for-individuals',
    note: 'Rates from 31 July 2024. No tax-free allowance. ACC levy not included.',
    b: [[15600, .105], [53500, .175], [78100, .30], [180000, .33], [null, .39]] },
  DE: { year: '2026', cur: 'EUR', approx: true, label: 'Einkommensteuer (approx.)', src: 'https://www.gesetze-im-internet.de/estg/__32a.html',
    note: 'Approximation of the §32a formula: Grundfreibetrag €12,348, then two linear-progressive zones shown as average rates, 42% and 45%. Solidarity surcharge and church tax not included.',
    b: [[12348, 0], [17799, .19], [69878, .33], [277825, .42], [null, .45]] },
  FR: { year: '2026 (2025 income)', cur: 'EUR', approx: true, label: 'Impôt sur le revenu (1 part)', src: 'https://www.service-public.gouv.fr/particuliers/vosdroits/F1419',
    note: 'Barème 2026, applied to 2025 income, for one part. Quotient familial (divide income by your parts), the 10% expense deduction and décote are not modelled.',
    b: [[11600, 0], [29579, .11], [84577, .30], [181917, .41], [null, .45]] },
};

/* No personal income tax on employment income. UAE has its own detailed calculator. */
const TAX_FREE_COUNTRIES = {
  SA: 'Saudi nationals pay zakat and GOSI; foreign nationals are taxed only on business income.',
  QA: 'Qatar taxes business income (10%), not salaries.',
  KW: 'No personal income tax in Kuwait.',
  BH: 'No personal income tax in Bahrain.',
  OM: 'No personal income tax in Oman yet (a tax on high earners is planned from 2028).',
  BS: 'No personal income tax in the Bahamas.', BM: 'No personal income tax in Bermuda (payroll tax applies).',
  KY: 'No personal income tax in the Cayman Islands.', BN: 'No personal income tax in Brunei.',
  MC: 'No personal income tax for most Monaco residents (French nationals excepted).', VU: 'No personal income tax in Vanuatu.',
};

/** Pure: income (gross, local currency) → breakdown. slabs override the preset bands when given. */
function computePresetTax(p, income, slabs) {
  const ded = p.dedPct ? Math.min(income * p.dedPct.rate, p.dedPct.max) : (p.ded || 0);
  const taxable = Math.max(0, income - ded);
  let bands = slabs;
  if (!bands) {
    let lo = 0;
    bands = p.b.map(([hi, rate]) => { const s = { min: lo, max: hi == null ? Infinity : hi, rate }; lo = hi || lo; return s; });
  }
  let tax = 0;
  const breakdown = [];
  bands.forEach(s => {
    if (taxable <= s.min) return;
    const part = Math.min(taxable, s.max) - s.min;
    if (part <= 0) return;
    const t = part * s.rate;
    tax += t;
    if (t > 0) breakdown.push({ label: s.label || ('Band ' + (breakdown.length + 1)), rate: s.rate, taxable: part, tax: t });
  });
  const credits = [];
  if (p.credit) { const lowest = bands.find(s => s.rate > 0); const c = Math.min(tax, p.credit * (lowest ? lowest.rate : 0)); if (c) credits.push({ label: 'Personal amount credit', amount: c }); tax -= c; }
  if (p.flatCredit) { const c = Math.min(tax, p.flatCredit); if (c) credits.push({ label: 'Personal relief / rebate', amount: c }); tax -= c; }
  if (p.rebate && taxable <= p.rebate.maxTaxable) { const c = Math.min(tax, p.rebate.max); if (c) credits.push({ label: 'Rebate', amount: c }); tax -= c; }
  if (p.taper && income <= p.taper.until) {
    const c = income <= p.taper.zeroTo ? tax : Math.min(tax, p.taper.base - p.taper.slope * income);
    if (c > 0) credits.push({ label: 'Low-income reduction', amount: c });
    tax -= Math.max(0, c);
  }
  tax = Math.max(0, tax);
  const extras = (p.sur || []).map(s => ({ label: s.label, amount: s.ofTax ? tax * s.ofTax : taxable * (s.ofIncome || 0) })).filter(e => e.amount > 0);
  const total = tax + extras.reduce((a, e) => a + e.amount, 0);
  return { taxable, deduction: Math.min(ded, income), incomeTax: tax, credits, extras, total, breakdown };
}

window.TAX_PRESETS = TAX_PRESETS;
window.TAX_FREE_COUNTRIES = TAX_FREE_COUNTRIES;
window.computePresetTax = computePresetTax;
