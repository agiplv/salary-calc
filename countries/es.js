const ES_RATES = {
  employeeSocial: 0.0648,
  employerSocial: 0.3065,
  contributionCap: 5101.2,
  personalAllowance: 5550,
  dependentChildren: 0,
  incomeTaxBrackets: [
    { limit: 12450, rate: 0.19 },
    { limit: 20200, rate: 0.24 },
    { limit: 35200, rate: 0.30 },
    { limit: 60000, rate: 0.37 },
    { limit: 300000, rate: 0.45 },
    { limit: Infinity, rate: 0.47 },
  ],
};

function esFamilyAllowance() {
  const allowanceByChild = [0, 2400, 5100, 9100, 13600];
  return allowanceByChild[Math.min(4, Math.max(0, ES_RATES.dependentChildren))];
}

function esIncomeTax(annualTaxableIncome) {
  let tax = 0;
  let previous = 0;
  for (const band of ES_RATES.incomeTaxBrackets) {
    tax += Math.max(0, Math.min(annualTaxableIncome, band.limit) - previous) * band.rate;
    previous = band.limit;
  }
  return tax;
}

function esBreakdownFromGross(gross) {
  const annualGross = gross * 12;
  const contributionBase = Math.min(gross, ES_RATES.contributionCap);
  const employeeSocial = contributionBase * ES_RATES.employeeSocial;
  const taxableBase = Math.max(0, annualGross - ES_RATES.personalAllowance - esFamilyAllowance());
  const incomeTax = esIncomeTax(taxableBase) / 12;
  const employerContributions = contributionBase * ES_RATES.employerSocial;
  const totalEmployerCost = gross + employerContributions;
  const net = gross - employeeSocial - incomeTax;
  return { gross, net, employeeSocial, incomeTax, employerContributions, deductions: ES_RATES.personalAllowance / 12, taxableBase: taxableBase / 12, totalEmployerCost };
}

function esGrossFromNet(targetNet) {
  if (targetNet <= 0) return 0;
  let lo = 0, hi = targetNet * 4 + 10000;
  for (let i = 0; i < 64; i++) {
    const mid = (lo + hi) / 2;
    if (esBreakdownFromGross(mid).net < targetNet) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

function esGrossFromEmployerCost(employerCost) {
  if (employerCost <= 0) return 0;
  let lo = 0, hi = employerCost;
  for (let i = 0; i < 64; i++) {
    const mid = (lo + hi) / 2;
    if (esBreakdownFromGross(mid).totalEmployerCost < employerCost) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

registerCountry({
  code: 'es',
  order: 8,
  nameKey: 'countryEs',
  currency: 'EUR',
  symbol: '€',
  rates: ES_RATES,
  calculator: { breakdownFromGross: esBreakdownFromGross, grossFromNet: esGrossFromNet, grossFromEmployerCost: esGrossFromEmployerCost },
  taxBook: false,
  dependents: false,
  taxBookLabel: 'taxBook',
  estimateNote: 'esEstimateNote',
  quickAdjustments: [
    {
      key: 'dependentChildren',
      label: 'quickEsDependentChildren',
      default: '0',
      options: [
        { value: '0', labelKey: 'quickNoDependentChildren', changes: { dependentChildren: 0 } },
        { value: '1', labelKey: 'quickOneDependentChild', changes: { dependentChildren: 1 } },
        { value: '2', labelKey: 'quickTwoDependentChildren', changes: { dependentChildren: 2 } },
        { value: '3', labelKey: 'quickThreeDependentChildren', changes: { dependentChildren: 3 } },
        { value: '4', labelKey: 'quickFourPlusDependentChildren', changes: { dependentChildren: 4 } },
      ],
    },
  ],
  breakdown: [
    { label: 'esEmployeeSocial', value: 'employeeSocial' },
    { label: 'esIncomeTax', value: 'incomeTax' },
    { label: 'esEmployerSocial', value: 'employerContributions' },
    { label: 'esDeductions', value: 'deductions' },
  ],
  settings: [
    { label: 'settingEsEmployeeSocial', rate: 'employeeSocial', percent: true },
    { label: 'settingEsEmployerSocial', rate: 'employerSocial', percent: true },
    { label: 'settingEsContributionCap', rate: 'contributionCap' },
    { label: 'settingEsPersonalAllowance', rate: 'personalAllowance' },
  ],
});
