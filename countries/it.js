const IT_RATES = {
  employeeSocial: 0.0919,
  employerSocial: 0.30,
  localTax: 0.008,
  regionalTaxProfile: 'national',
  incomeTaxBrackets: [
    { limit: 28000, rate: 0.23 },
    { limit: 50000, rate: 0.33 },
    { limit: Infinity, rate: 0.43 },
  ],
};

function itRegionalTax(annualTaxableIncome) {
  const profile = IT_RATES.regionalTaxProfile;
  if (profile === 'lazio') {
    if (annualTaxableIncome <= 28000) return annualTaxableIncome * 0.0173;
    if (annualTaxableIncome <= 30000) return Math.max(0, annualTaxableIncome * 0.0173 - 60);
    return annualTaxableIncome * 0.0333;
  }
  const brackets = profile === 'lombardy'
    ? [{ limit: 15000, rate: 0.0123 }, { limit: 28000, rate: 0.0158 }, { limit: 50000, rate: 0.0172 }, { limit: Infinity, rate: 0.0172 }]
    : profile === 'campania'
      ? [{ limit: 28000, rate: 0.0203 }, { limit: 50000, rate: 0.0223 }, { limit: Infinity, rate: 0.0363 }]
      : [{ limit: Infinity, rate: 0.0123 }];
  let tax = 0;
  let previous = 0;
  for (const band of brackets) {
    tax += Math.max(0, Math.min(annualTaxableIncome, band.limit) - previous) * band.rate;
    previous = band.limit;
  }
  return tax;
}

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
  const regionalTax = itRegionalTax(taxableBase);
  const municipalTax = taxableBase * IT_RATES.localTax;
  const localTax = (regionalTax + municipalTax) / 12;
  const employerContributions = gross * IT_RATES.employerSocial;
  const totalEmployerCost = gross + employerContributions;
  const net = gross - employeeSocial - incomeTax - localTax;
  return { gross, net, employeeSocial, incomeTax, regionalTax: regionalTax / 12, municipalTax: municipalTax / 12, localTax, employerContributions, taxableBase: taxableBase / 12, totalEmployerCost };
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
      key: 'regionalTaxProfile',
      label: 'quickItRegion',
      default: 'national',
      options: [
        { value: 'national', labelKey: 'quickNationalRate', changes: { regionalTaxProfile: 'national' } },
        { value: 'lombardy', labelKey: 'quickLombardy', changes: { regionalTaxProfile: 'lombardy' } },
        { value: 'lazio', labelKey: 'quickLazio', changes: { regionalTaxProfile: 'lazio' } },
        { value: 'campania', labelKey: 'quickCampania', changes: { regionalTaxProfile: 'campania' } },
      ],
    },
  ],
  estimateNote: 'itEstimateNote',
  breakdown: [
    { label: 'itEmployeeSocial', value: 'employeeSocial' },
    { label: 'itIncomeTax', value: 'incomeTax' },
    { label: 'itLocalTax', value: 'localTax' },
    { label: 'itRegionalTax', value: 'regionalTax' },
    { label: 'itEmployerSocial', value: 'employerContributions' },
  ],
  settings: [
    { label: 'settingItEmployeeSocial', rate: 'employeeSocial', percent: true },
    { label: 'settingItEmployerSocial', rate: 'employerSocial', percent: true },
    { label: 'settingItLocalTax', rate: 'localTax', percent: true },
  ],
});
