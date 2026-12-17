const NO_RATES = {
  incomeTax: 0.22,
  socialSecurity: 0.076,
  employerContributions: 0.141,
  minimumDeductionRate: 0.46,
  minimumDeductionCap: 95700,
  personalDeduction: 114540,
  bracketTax: [
    { threshold: 226100, rate: 0.017 },
    { threshold: 318300, rate: 0.04 },
    { threshold: 725050, rate: 0.137 },
    { threshold: 980100, rate: 0.168 },
    { threshold: 1467200, rate: 0.178 },
  ],
};

function noBracketTax(annualIncome) {
  return NO_RATES.bracketTax.reduce((tax, bracket, index) => {
    const nextThreshold = NO_RATES.bracketTax[index + 1]?.threshold || Infinity;
    const bracketIncome = Math.max(0, Math.min(annualIncome, nextThreshold) - bracket.threshold);
    return tax + bracketIncome * bracket.rate;
  }, 0);
}

function noBreakdownFromGross(gross) {
  const annualGross = gross * 12;
  const minimumDeduction = Math.min(annualGross * NO_RATES.minimumDeductionRate, NO_RATES.minimumDeductionCap);
  const deductions = minimumDeduction + NO_RATES.personalDeduction;
  const taxableBase = Math.max(0, annualGross - deductions);
  const incomeTax = taxableBase * NO_RATES.incomeTax / 12;
  const bracketTax = noBracketTax(annualGross) / 12;
  const socialSecurity = gross * NO_RATES.socialSecurity;
  const employerContributions = gross * NO_RATES.employerContributions;
  const totalEmployerCost = gross + employerContributions;
  const net = gross - incomeTax - bracketTax - socialSecurity;
  return {
    gross, net, incomeTax, bracketTax, socialSecurity, employerContributions,
    deductions: deductions / 12, taxableBase: taxableBase / 12, totalEmployerCost,
  };
}

function noGrossFromNet(targetNet) {
  if (targetNet <= 0) return 0;
  let lo = 0, hi = targetNet * 4 + 10000;
  for (let i = 0; i < 64; i++) {
    const mid = (lo + hi) / 2;
    if (noBreakdownFromGross(mid).net < targetNet) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

function noGrossFromEmployerCost(employerCost) {
  if (employerCost <= 0) return 0;
  return employerCost / (1 + NO_RATES.employerContributions);
}

registerCountry({
  code: 'no',
  order: 5,
  nameKey: 'countryNo',
  currency: 'NOK',
  symbol: 'kr',
  rates: NO_RATES,
  calculator: { breakdownFromGross: noBreakdownFromGross, grossFromNet: noGrossFromNet, grossFromEmployerCost: noGrossFromEmployerCost },
  taxBook: false,
  dependents: false,
  taxBookLabel: 'taxBook',
  quickAdjustments: [
    {
      key: 'employerZone',
      label: 'settingNoEmployerContributions',
      default: 'zone1',
      options: [
        { value: 'zone1', labelKey: 'quickZone1', changes: { employerContributions: 0.141 } },
        { value: 'zone2', labelKey: 'quickZone2', changes: { employerContributions: 0.106 } },
        { value: 'zone3', labelKey: 'quickZone3', changes: { employerContributions: 0.064 } },
        { value: 'zone4', labelKey: 'quickZone4', changes: { employerContributions: 0.051 } },
        { value: 'zone4a', labelKey: 'quickZone4a', changes: { employerContributions: 0.079 } },
        { value: 'zone5', labelKey: 'quickZone5', changes: { employerContributions: 0 } },
      ],
    },
  ],
  estimateNote: 'noEstimateNote',
  breakdown: [
    { label: 'noSocialSecurity', value: 'socialSecurity' },
    { label: 'noIncomeTax', value: 'incomeTax' },
    { label: 'noBracketTax', value: 'bracketTax' },
    { label: 'noEmployerContributions', value: 'employerContributions' },
    { label: 'noDeductions', value: 'deductions' },
  ],
  settings: [
    { label: 'settingNoIncomeTax', rate: 'incomeTax', percent: true },
    { label: 'settingNoSocialSecurity', rate: 'socialSecurity', percent: true },
    { label: 'settingNoEmployerContributions', rate: 'employerContributions', percent: true },
  ],
});
