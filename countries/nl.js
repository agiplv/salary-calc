const NL_RATES = {
  employeeSocial: 0.2765,
  employerSocial: 0.2500,
  incomeTaxAllowance: 11700,
  generalTaxCredit: 3070,
  rulingEligible: 0,
  rulingRate: 0.30,
  rulingExemptionCap: 78600,
  rulingMinimumTaxableSalary: 48013,
  incomeTaxBrackets: [
    { limit: 38441, rate: 0.3582 },
    { limit: 76817, rate: 0.3748 },
    { limit: Infinity, rate: 0.4950 },
  ],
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
  const rulingExemption = NL_RATES.rulingEligible
    ? Math.min(
      annualGross * NL_RATES.rulingRate,
      NL_RATES.rulingExemptionCap,
      Math.max(0, annualGross - NL_RATES.rulingMinimumTaxableSalary),
    )
    : 0;
  const taxableAnnualGross = annualGross - rulingExemption;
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
      label: 'quickNlExpatRegime',
      default: 'notEligible',
      options: [
        { value: 'notEligible', labelKey: 'quickNotEligibleRuling', changes: { rulingEligible: 0, rulingMinimumTaxableSalary: 48013 } },
        { value: 'ruling30', labelKey: 'quick30PercentRuling', changes: { rulingEligible: 1, rulingMinimumTaxableSalary: 48013 } },
        { value: 'ruling30Under30', labelKey: 'quick30PercentRulingUnder30', changes: { rulingEligible: 1, rulingMinimumTaxableSalary: 36497 } },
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
