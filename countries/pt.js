const PT_RATES = {
  employeeSocial: 0.11,
  employerSocial: 0.2375,
  taxBrackets: [
    { limit: 8342, rate: 0.125 },
    { limit: 12587, rate: 0.16 },
    { limit: 17838, rate: 0.215 },
    { limit: 23089, rate: 0.244 },
    { limit: 29397, rate: 0.314 },
    { limit: 43146, rate: 0.349 },
    { limit: 46566, rate: 0.431 },
    { limit: 81199, rate: 0.446 },
    { limit: 86634, rate: 0.48 },
    { limit: Infinity, rate: 0.48 },
  ],
  regionalTaxFactor: 1,
};

function ptIncomeTax(annualTaxableIncome) {
  let tax = 0;
  let previous = 0;
  for (const band of PT_RATES.taxBrackets) {
    tax += Math.max(0, Math.min(annualTaxableIncome, band.limit) - previous) * band.rate;
    previous = band.limit;
  }
  return tax;
}

function ptBreakdownFromGross(gross) {
  const annualGross = gross * 12;
  const employeeSocial = gross * PT_RATES.employeeSocial;
  const taxableBase = Math.max(0, annualGross - employeeSocial * 12);
  const incomeTax = ptIncomeTax(taxableBase) * PT_RATES.regionalTaxFactor / 12;
  const employerContributions = gross * PT_RATES.employerSocial;
  const totalEmployerCost = gross + employerContributions;
  const net = gross - employeeSocial - incomeTax;
  return { gross, net, employeeSocial, incomeTax, employerContributions, taxableBase: taxableBase / 12, totalEmployerCost };
}

function ptGrossFromNet(targetNet) {
  if (targetNet <= 0) return 0;
  let lo = 0, hi = targetNet * 4 + 10000;
  for (let i = 0; i < 64; i++) {
    const mid = (lo + hi) / 2;
    if (ptBreakdownFromGross(mid).net < targetNet) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

function ptGrossFromEmployerCost(employerCost) {
  if (employerCost <= 0) return 0;
  return employerCost / (1 + PT_RATES.employerSocial);
}

registerCountry({
  code: 'pt',
  order: 9,
  nameKey: 'countryPt',
  currency: 'EUR',
  symbol: '€',
  rates: PT_RATES,
  calculator: { breakdownFromGross: ptBreakdownFromGross, grossFromNet: ptGrossFromNet, grossFromEmployerCost: ptGrossFromEmployerCost },
  taxBook: false,
  dependents: false,
  taxBookLabel: 'taxBook',
  quickAdjustments: [
    {
      key: 'region',
      label: 'settingPtEmployeeSocial',
      default: 'mainland',
      options: [
        { value: 'mainland', labelKey: 'quickMainland', changes: { regionalTaxFactor: 1 } },
        { value: 'madeira', labelKey: 'quickMadeira', changes: { regionalTaxFactor: 0.90 } },
        { value: 'azores', labelKey: 'quickAzores', changes: { regionalTaxFactor: 0.82 } },
      ],
    },
  ],
  estimateNote: 'ptEstimateNote',
  breakdown: [
    { label: 'ptEmployeeSocial', value: 'employeeSocial' },
    { label: 'ptIncomeTax', value: 'incomeTax' },
    { label: 'ptEmployerSocial', value: 'employerContributions' },
  ],
  settings: [
    { label: 'settingPtEmployeeSocial', rate: 'employeeSocial', percent: true },
    { label: 'settingPtEmployerSocial', rate: 'employerSocial', percent: true },
  ],
});
