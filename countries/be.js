const BE_RATES = {
  employeeSocial: 0.1307,
  employerSocial: 0.2500,
  personalAllowance: 11550,
  dependentChildrenAllowance: 0,
  incomeTaxLimit1: 16720,
  incomeTaxLimit2: 29510,
  incomeTaxLimit3: 51070,
  incomeTaxBrackets: [
    { limit: 16720, rate: 0.25 },
    { limit: 29510, rate: 0.40 },
    { limit: 51070, rate: 0.45 },
    { limit: Infinity, rate: 0.50 },
  ],
};

function beIncomeTax(annualTaxableIncome) {
  const taxable = Math.max(0, annualTaxableIncome);
  return Math.min(taxable, BE_RATES.incomeTaxLimit1) * 0.25
    + Math.max(0, Math.min(taxable, BE_RATES.incomeTaxLimit2) - BE_RATES.incomeTaxLimit1) * 0.40
    + Math.max(0, Math.min(taxable, BE_RATES.incomeTaxLimit3) - BE_RATES.incomeTaxLimit2) * 0.45
    + Math.max(0, taxable - BE_RATES.incomeTaxLimit3) * 0.50;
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
