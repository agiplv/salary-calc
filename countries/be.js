const BE_RATES = {
  employeeSocial: 0.1307,
  employerSocial: 0.2500,
  personalAllowance: 10670,
  dependentChildrenAllowance: 0,
  incomeTaxBrackets: [
    { limit: 15200, rate: 0.25 },
    { limit: 26830, rate: 0.40 },
    { limit: 46440, rate: 0.45 },
    { limit: Infinity, rate: 0.50 },
  ],
};

function beIncomeTax(annualTaxableIncome) {
  let tax = 0;
  let previous = 0;
  for (const band of BE_RATES.incomeTaxBrackets) {
    tax += Math.max(0, Math.min(annualTaxableIncome, band.limit) - previous) * band.rate;
    previous = band.limit;
  }
  return tax;
}

function beBreakdownFromGross(gross) {
  const annualGross = gross * 12;
  const employeeSocial = gross * BE_RATES.employeeSocial;
  const taxableBase = Math.max(0, annualGross - BE_RATES.personalAllowance - BE_RATES.dependentChildrenAllowance);
  const incomeTax = beIncomeTax(taxableBase) / 12;
  const employerContributions = gross * BE_RATES.employerSocial;
  const totalEmployerCost = gross + employerContributions;
  const net = gross - employeeSocial - incomeTax;
  return {
    gross,
    net,
    employeeSocial,
    incomeTax,
    employerContributions,
    deductions: BE_RATES.personalAllowance / 12,
    dependentChildrenAllowance: BE_RATES.dependentChildrenAllowance / 12,
    taxableBase: taxableBase / 12,
    totalEmployerCost,
  };
}

function beGrossFromNet(targetNet) {
  if (targetNet <= 0) return 0;
  let lo = 0, hi = targetNet * 4 + 10000;
  for (let i = 0; i < 64; i++) {
    const mid = (lo + hi) / 2;
    if (beBreakdownFromGross(mid).net < targetNet) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

function beGrossFromEmployerCost(employerCost) {
  if (employerCost <= 0) return 0;
  let lo = 0, hi = employerCost;
  for (let i = 0; i < 64; i++) {
    const mid = (lo + hi) / 2;
    if (beBreakdownFromGross(mid).totalEmployerCost < employerCost) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

registerCountry({
  code: 'be',
  order: 14,
  nameKey: 'countryBe',
  currency: 'EUR',
  symbol: '€',
  rates: BE_RATES,
  calculator: {
    breakdownFromGross: beBreakdownFromGross,
    grossFromNet: beGrossFromNet,
    grossFromEmployerCost: beGrossFromEmployerCost,
  },
  taxBook: false,
  dependents: false,
  taxBookLabel: 'taxBook',
  quickAdjustments: [
    {
      key: 'dependentChildrenAllowance',
      label: 'quickBeDependentChildren',
      default: '0',
      options: [
        { value: '0', labelKey: 'quickNoDependentChildren', changes: { dependentChildrenAllowance: 0 } },
        { value: '1', labelKey: 'quickOneDependentChild', changes: { dependentChildrenAllowance: 2030 } },
        { value: '2', labelKey: 'quickTwoDependentChildren', changes: { dependentChildrenAllowance: 5230 } },
        { value: '3', labelKey: 'quickThreeDependentChildren', changes: { dependentChildrenAllowance: 11720 } },
        { value: '4plus', labelKey: 'quickFourPlusDependentChildren', changes: { dependentChildrenAllowance: 18970 } },
      ],
    },
  ],
  estimateNote: 'beEstimateNote',
  breakdown: [
    { label: 'beEmployeeSocial', value: 'employeeSocial' },
    { label: 'beIncomeTax', value: 'incomeTax' },
    { label: 'beEmployerSocial', value: 'employerContributions' },
    { label: 'beDeductions', value: 'deductions' },
    { label: 'beDependentChildrenAllowance', value: 'dependentChildrenAllowance' },
  ],
  settings: [
    { label: 'settingBeEmployeeSocial', rate: 'employeeSocial', percent: true },
    { label: 'settingBeEmployerSocial', rate: 'employerSocial', percent: true },
    { label: 'settingBePersonalAllowance', rate: 'personalAllowance' },
  ],
});
