const GR_RATES = {
  employeeSocial: 0.1337,
  employerSocial: 0.2229,
  contributionCap: 7373.53,
  taxCredit: 777,
  taxCreditThreshold: 12000,
  taxCreditReduction: 0.02,
  incomeTaxBrackets: [
    { limit: 10000, rate: 0.09 },
    { limit: 20000, rate: 0.22 },
    { limit: 30000, rate: 0.28 },
    { limit: 40000, rate: 0.36 },
    { limit: 60000, rate: 0.39 },
    { limit: Infinity, rate: 0.44 },
  ],
  familyTaxCreditFactor: 1,
};

function grIncomeTax(annualTaxableIncome) {
  let tax = 0;
  let previous = 0;
  for (const band of GR_RATES.incomeTaxBrackets) {
    tax += Math.max(0, Math.min(annualTaxableIncome, band.limit) - previous) * band.rate;
    previous = band.limit;
  }
  const credit = Math.max(0, GR_RATES.taxCredit * GR_RATES.familyTaxCreditFactor - Math.max(0, annualTaxableIncome - GR_RATES.taxCreditThreshold) * GR_RATES.taxCreditReduction);
  return Math.max(0, tax - credit);
}

function grBreakdownFromGross(gross) {
  const annualGross = gross * 12;
  const contributionBase = Math.min(gross, GR_RATES.contributionCap);
  const employeeSocial = contributionBase * GR_RATES.employeeSocial;
  const taxableBase = Math.max(0, annualGross - employeeSocial * 12);
  const incomeTax = grIncomeTax(taxableBase) / 12;
  const employerContributions = contributionBase * GR_RATES.employerSocial;
  const totalEmployerCost = gross + employerContributions;
  const net = gross - employeeSocial - incomeTax;
  return { gross, net, employeeSocial, incomeTax, employerContributions, deductions: Math.max(0, annualGross - taxableBase) / 12, taxableBase: taxableBase / 12, totalEmployerCost };
}

function grGrossFromNet(targetNet) {
  if (targetNet <= 0) return 0;
  let lo = 0, hi = targetNet * 4 + 10000;
  for (let i = 0; i < 64; i++) {
    const mid = (lo + hi) / 2;
    if (grBreakdownFromGross(mid).net < targetNet) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

function grGrossFromEmployerCost(employerCost) {
  if (employerCost <= 0) return 0;
  let lo = 0, hi = employerCost;
  for (let i = 0; i < 64; i++) {
    const mid = (lo + hi) / 2;
    if (grBreakdownFromGross(mid).totalEmployerCost < employerCost) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

registerCountry({
  code: 'gr',
  order: 11,
  nameKey: 'countryGr',
  currency: 'EUR',
  symbol: '€',
  rates: GR_RATES,
  calculator: { breakdownFromGross: grBreakdownFromGross, grossFromNet: grGrossFromNet, grossFromEmployerCost: grGrossFromEmployerCost },
  taxBook: false,
  dependents: false,
  taxBookLabel: 'taxBook',
  estimateNote: 'grEstimateNote',
  quickAdjustments: [
    {
      key: 'familyProfile',
      label: 'settingGrTaxCredit',
      default: 'single',
      options: [
        { value: 'single', labelKey: 'quickSingle', changes: { familyTaxCreditFactor: 1 } },
        { value: 'married', labelKey: 'quickMarried', changes: { familyTaxCreditFactor: 1.15 } },
        { value: 'oneChild', labelKey: 'quickOneChild', changes: { familyTaxCreditFactor: 1.30 } },
        { value: 'twoChildren', labelKey: 'quickTwoChildren', changes: { familyTaxCreditFactor: 1.50 } },
      ],
    },
  ],
  breakdown: [
    { label: 'grEmployeeSocial', value: 'employeeSocial' },
    { label: 'grIncomeTax', value: 'incomeTax' },
    { label: 'grEmployerSocial', value: 'employerContributions' },
    { label: 'grDeductions', value: 'deductions' },
  ],
  settings: [
    { label: 'settingGrEmployeeSocial', rate: 'employeeSocial', percent: true },
    { label: 'settingGrEmployerSocial', rate: 'employerSocial', percent: true },
    { label: 'settingGrContributionCap', rate: 'contributionCap' },
    { label: 'settingGrTaxCredit', rate: 'taxCredit' },
  ],
});
