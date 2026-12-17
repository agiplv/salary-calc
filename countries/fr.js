const FR_RATES = {
  employeeSocial: 0.22,
  employerSocial: 0.45,
  taxableAllowanceRate: 0.10,
  taxableAllowanceCap: 14171,
  taxBrackets: [
    { limit: 11600, rate: 0 },
    { limit: 29579, rate: 0.11 },
    { limit: 84577, rate: 0.30 },
    { limit: 181917, rate: 0.41 },
    { limit: Infinity, rate: 0.45 },
  ],
  familyParts: 1,
};

function frIncomeTax(annualTaxableIncome) {
  let tax = 0;
  let previous = 0;
  for (const band of FR_RATES.taxBrackets) {
    tax += Math.max(0, Math.min(annualTaxableIncome, band.limit) - previous) * band.rate;
    previous = band.limit;
  }
  return tax;
}

function frBreakdownFromGross(gross) {
  const annualGross = gross * 12;
  const employeeSocial = gross * FR_RATES.employeeSocial;
  const taxableSalary = Math.max(0, annualGross - employeeSocial * 12);
  const deductions = Math.min(taxableSalary * FR_RATES.taxableAllowanceRate, FR_RATES.taxableAllowanceCap);
  const taxableBase = Math.max(0, taxableSalary - deductions);
  const incomeTax = frIncomeTax(taxableBase / FR_RATES.familyParts) * FR_RATES.familyParts / 12;
  const employerContributions = gross * FR_RATES.employerSocial;
  const totalEmployerCost = gross + employerContributions;
  const net = gross - employeeSocial - incomeTax;
  return { gross, net, employeeSocial, incomeTax, employerContributions, deductions: deductions / 12, taxableBase: taxableBase / 12, totalEmployerCost };
}

function frGrossFromNet(targetNet) {
  if (targetNet <= 0) return 0;
  let lo = 0, hi = targetNet * 4 + 10000;
  for (let i = 0; i < 64; i++) {
    const mid = (lo + hi) / 2;
    if (frBreakdownFromGross(mid).net < targetNet) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

function frGrossFromEmployerCost(employerCost) {
  if (employerCost <= 0) return 0;
  return employerCost / (1 + FR_RATES.employerSocial);
}

registerCountry({
  code: 'fr',
  order: 7,
  nameKey: 'countryFr',
  currency: 'EUR',
  symbol: '€',
  rates: FR_RATES,
  calculator: { breakdownFromGross: frBreakdownFromGross, grossFromNet: frGrossFromNet, grossFromEmployerCost: frGrossFromEmployerCost },
  taxBook: false,
  dependents: false,
  taxBookLabel: 'taxBook',
  estimateNote: 'frEstimateNote',
  quickAdjustments: [
    {
      key: 'familyProfile',
      label: 'settingFrAllowanceRate',
      default: 'single',
      options: [
        { value: 'single', labelKey: 'quickSingle', changes: { familyParts: 1 } },
        { value: 'couple', labelKey: 'quickCouple', changes: { familyParts: 2 } },
        { value: 'oneChild', labelKey: 'quickOneChild', changes: { familyParts: 2.5 } },
        { value: 'twoChildren', labelKey: 'quickTwoChildren', changes: { familyParts: 3 } },
      ],
    },
  ],
  breakdown: [
    { label: 'frEmployeeSocial', value: 'employeeSocial' },
    { label: 'frIncomeTax', value: 'incomeTax' },
    { label: 'frEmployerSocial', value: 'employerContributions' },
    { label: 'frDeductions', value: 'deductions' },
  ],
  settings: [
    { label: 'settingFrEmployeeSocial', rate: 'employeeSocial', percent: true },
    { label: 'settingFrEmployerSocial', rate: 'employerSocial', percent: true },
    { label: 'settingFrAllowanceRate', rate: 'taxableAllowanceRate', percent: true },
    { label: 'settingFrAllowanceCap', rate: 'taxableAllowanceCap' },
  ],
});
