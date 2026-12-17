const IT_RATES = {
  employeeSocial: 0.0919,
  employerSocial: 0.30,
  localTax: 0.015,
  incomeTaxBrackets: [
    { limit: 28000, rate: 0.23 },
    { limit: 50000, rate: 0.33 },
    { limit: Infinity, rate: 0.43 },
  ],
};

function itIncomeTax(annualTaxableIncome) {
  let tax = 0;
  let previous = 0;
  for (const band of IT_RATES.incomeTaxBrackets) {
    tax += Math.max(0, Math.min(annualTaxableIncome, band.limit) - previous) * band.rate;
    previous = band.limit;
  }
  return tax;
}

function itBreakdownFromGross(gross) {
  const annualGross = gross * 12;
  const employeeSocial = gross * IT_RATES.employeeSocial;
  const taxableBase = Math.max(0, annualGross - employeeSocial * 12);
  const incomeTax = itIncomeTax(taxableBase) / 12;
  const localTax = taxableBase * IT_RATES.localTax / 12;
  const employerContributions = gross * IT_RATES.employerSocial;
  const totalEmployerCost = gross + employerContributions;
  const net = gross - employeeSocial - incomeTax - localTax;
  return { gross, net, employeeSocial, incomeTax, localTax, employerContributions, taxableBase: taxableBase / 12, totalEmployerCost };
}

function itGrossFromNet(targetNet) {
  if (targetNet <= 0) return 0;
  let lo = 0, hi = targetNet * 4 + 10000;
  for (let i = 0; i < 64; i++) {
    const mid = (lo + hi) / 2;
    if (itBreakdownFromGross(mid).net < targetNet) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

function itGrossFromEmployerCost(employerCost) {
  if (employerCost <= 0) return 0;
  return employerCost / (1 + IT_RATES.employerSocial);
}

registerCountry({
  code: 'it',
  order: 10,
  nameKey: 'countryIt',
  currency: 'EUR',
  symbol: '€',
  rates: IT_RATES,
  calculator: { breakdownFromGross: itBreakdownFromGross, grossFromNet: itGrossFromNet, grossFromEmployerCost: itGrossFromEmployerCost },
  taxBook: false,
  dependents: false,
  taxBookLabel: 'taxBook',
  quickAdjustments: [
    {
      key: 'region',
      label: 'settingItLocalTax',
      default: 'average',
      options: [
        { value: 'average', labelKey: 'quickAverageRegional', changes: { localTax: 0.015 } },
        { value: 'lombardy', labelKey: 'quickLombardy', changes: { localTax: 0.012 } },
        { value: 'lazio', labelKey: 'quickLazio', changes: { localTax: 0.018 } },
        { value: 'campania', labelKey: 'quickCampania', changes: { localTax: 0.010 } },
      ],
    },
  ],
  estimateNote: 'itEstimateNote',
  breakdown: [
    { label: 'itEmployeeSocial', value: 'employeeSocial' },
    { label: 'itIncomeTax', value: 'incomeTax' },
    { label: 'itLocalTax', value: 'localTax' },
    { label: 'itEmployerSocial', value: 'employerContributions' },
  ],
  settings: [
    { label: 'settingItEmployeeSocial', rate: 'employeeSocial', percent: true },
    { label: 'settingItEmployerSocial', rate: 'employerSocial', percent: true },
    { label: 'settingItLocalTax', rate: 'localTax', percent: true },
  ],
});
