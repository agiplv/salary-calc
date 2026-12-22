const LV_RATES = {
  employeeVsaoi: 0.105,
  employerVsaoi: 0.2359,
  incomeTaxLow: 0.255,
  incomeTaxHigh: 0.33,
  incomeTaxThreshold: 105300,
  socialContributionCap: 105300,
  nonTaxMin: 550,
  depAllowance: 250,
  riskDuty: 0.36,
};

function lvIncomeTax(annualTaxableIncome) {
  const taxable = Math.max(0, annualTaxableIncome);
  const threshold = LV_RATES.incomeTaxThreshold;
  return Math.min(taxable, threshold) * LV_RATES.incomeTaxLow
    + Math.max(0, taxable - threshold) * LV_RATES.incomeTaxHigh;
}

function lvAllowanceTotal() {
  if (!taxBookToggle.checked) return 0;
  return LV_RATES.nonTaxMin + getDependents() * LV_RATES.depAllowance;
}

function lvBreakdownFromGross(gross) {
  const contributionBase = Math.min(gross, LV_RATES.socialContributionCap / 12);
  const employeeSocial = contributionBase * LV_RATES.employeeVsaoi;
  const allowance = lvAllowanceTotal();
  const taxableBase = Math.max(0, gross - employeeSocial - allowance);
  const iin = lvIncomeTax(taxableBase * 12) / 12;
  const net = gross - employeeSocial - iin;
  const employerSocial = contributionBase * LV_RATES.employerVsaoi;
  const totalEmployerCost = gross + employerSocial + LV_RATES.riskDuty;

  return { gross, net, employeeSocial, iin, employerSocial, riskDuty: LV_RATES.riskDuty, allowance, taxableBase, totalEmployerCost };
}

function lvGrossFromNet(targetNet) {
  if (targetNet <= 0) return 0;
  let low = 0, high = targetNet * 4 + 10000;
  for (let i = 0; i < 64; i++) {
    const middle = (low + high) / 2;
    if (lvBreakdownFromGross(middle).net < targetNet) low = middle;
    else high = middle;
  }
  return (low + high) / 2;
}

function lvGrossFromEmployerCost(employerCost) {
  if (employerCost < LV_RATES.riskDuty) return 0;
  let low = 0, high = employerCost;
  for (let i = 0; i < 64; i++) {
    const middle = (low + high) / 2;
    if (lvBreakdownFromGross(middle).totalEmployerCost < employerCost) low = middle;
    else high = middle;
  }
  return (low + high) / 2;
}

registerCountry({
  code: 'lv',
  order: 0,
  nameKey: 'countryLv',
  currency: 'EUR',
  symbol: '€',
  rates: LV_RATES,
  calculator: { breakdownFromGross: lvBreakdownFromGross, grossFromNet: lvGrossFromNet, grossFromEmployerCost: lvGrossFromEmployerCost },
  taxBook: true,
  dependents: true,
  taxBookLabel: 'taxBook',
  quickAdjustments: [],
  breakdown: [
    { label: 'empSocial', value: 'employeeSocial' },
    { label: 'iin', value: 'iin' },
    { label: 'employerSocial', value: 'employerSocial' },
    { label: 'riskDuty', value: 'riskDuty' },
    { label: 'allowance', value: 'allowance' },
  ],
  settings: [
    { label: 'settingLvEmployeeVsaoi', rate: 'employeeVsaoi', percent: true },
    { label: 'settingLvEmployerVsaoi', rate: 'employerVsaoi', percent: true },
    { label: 'settingLvIncomeTaxLow', rate: 'incomeTaxLow', percent: true },
    { label: 'settingLvIncomeTaxHigh', rate: 'incomeTaxHigh', percent: true },
    { label: 'settingLvIncomeTaxThreshold', rate: 'incomeTaxThreshold' },
    { label: 'settingLvSocialContributionCap', rate: 'socialContributionCap' },
    { label: 'settingLvNonTaxMin', rate: 'nonTaxMin' },
    { label: 'settingLvDepAllowance', rate: 'depAllowance' },
    { label: 'settingLvRiskDuty', rate: 'riskDuty' },
  ],
});
