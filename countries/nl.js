const NL_RATES = {
  employeeSocial: 0.2765,
  employerSocial: 0.2500,
  incomeTaxAllowance: 11700,
  generalTaxCredit: 3070,
  incomeTaxBrackets: [
    { limit: 38441, rate: 0.3582 },
    { limit: 76817, rate: 0.3748 },
    { limit: Infinity, rate: 0.4950 },
  ],
  rulingExemptRate: 0,
};

function nlIncomeTax(annualTaxableIncome) {
  let tax = 0;
  let previous = 0;
  for (const band of NL_RATES.incomeTaxBrackets) {
    tax += Math.max(0, Math.min(annualTaxableIncome, band.limit) - previous) * band.rate;
    previous = band.limit;
  }
  return Math.max(0, tax - NL_RATES.generalTaxCredit);
}

function nlBreakdownFromGross(gross) {
  const annualGross = gross * 12;
  const employeeSocial = gross * NL_RATES.employeeSocial;
  const taxableAnnualGross = annualGross * (1 - NL_RATES.rulingExemptRate);
  const taxableBase = Math.max(0, taxableAnnualGross - NL_RATES.incomeTaxAllowance);
  const incomeTax = nlIncomeTax(taxableBase) / 12;
  const employerContributions = gross * NL_RATES.employerSocial;
  const totalEmployerCost = gross + employerContributions;
  const net = gross - employeeSocial - incomeTax;
  return {
    gross,
    net,
    employeeSocial,
    incomeTax,
    employerContributions,
    deductions: NL_RATES.incomeTaxAllowance / 12,
    taxableBase: taxableBase / 12,
    totalEmployerCost,
  };
}

function nlGrossFromNet(targetNet) {
  if (targetNet <= 0) return 0;
  let lo = 0, hi = targetNet * 4 + 10000;
  for (let i = 0; i < 64; i++) {
    const mid = (lo + hi) / 2;
    if (nlBreakdownFromGross(mid).net < targetNet) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

function nlGrossFromEmployerCost(employerCost) {
  if (employerCost <= 0) return 0;
  let lo = 0, hi = employerCost;
  for (let i = 0; i < 64; i++) {
    const mid = (lo + hi) / 2;
    if (nlBreakdownFromGross(mid).totalEmployerCost < employerCost) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

registerCountry({
  code: 'nl',
  order: 13,
  nameKey: 'countryNl',
  currency: 'EUR',
  symbol: '€',
  rates: NL_RATES,
  calculator: {
    breakdownFromGross: nlBreakdownFromGross,
    grossFromNet: nlGrossFromNet,
    grossFromEmployerCost: nlGrossFromEmployerCost,
  },
  taxBook: false,
  dependents: false,
  taxBookLabel: 'taxBook',
  estimateNote: 'nlEstimateNote',
  quickAdjustments: [
    {
      key: 'taxProfile',
      label: 'settingNlIncomeTaxAllowance',
      default: 'standard',
      options: [
        { value: 'standard', labelKey: 'quickStandardEmployee', changes: { rulingExemptRate: 0 } },
        { value: 'ruling30', labelKey: 'quick30PercentRuling', changes: { rulingExemptRate: 0.30 } },
      ],
    },
  ],
  breakdown: [
    { label: 'nlEmployeeSocial', value: 'employeeSocial' },
    { label: 'nlIncomeTax', value: 'incomeTax' },
    { label: 'nlEmployerSocial', value: 'employerContributions' },
    { label: 'nlDeductions', value: 'deductions' },
  ],
  settings: [
    { label: 'settingNlEmployeeSocial', rate: 'employeeSocial', percent: true },
    { label: 'settingNlEmployerSocial', rate: 'employerSocial', percent: true },
    { label: 'settingNlIncomeTaxAllowance', rate: 'incomeTaxAllowance' },
    { label: 'settingNlTaxCredit', rate: 'generalTaxCredit' },
  ],
});
