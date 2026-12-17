const EE_RATES = {
  empUnemployment: 0.016,
  employerUnemployment: 0.008,
  incomeTax: 0.22,
  employerSocialTax: 0.33,
  nonTaxMinMax: 700,
  nonTaxMinEnabled: 1,
};

function eeNonTaxMin(gross) {
  if (!EE_RATES.nonTaxMinEnabled) return 0;
  return Math.min(gross, EE_RATES.nonTaxMinMax);
}

function eeBreakdownFromGross(gross) {
  const empUnemployment = gross * EE_RATES.empUnemployment;
  const nonTaxMin = eeNonTaxMin(gross);
  const taxableBase = Math.max(0, gross - empUnemployment - nonTaxMin);
  const incomeTax = taxableBase * EE_RATES.incomeTax;
  const net = gross - empUnemployment - incomeTax;
  const employerSocialTax = gross * EE_RATES.employerSocialTax;
  const employerUnemployment = gross * EE_RATES.employerUnemployment;
  const totalEmployerCost = gross + employerSocialTax + employerUnemployment;

  return { gross, net, empUnemployment, incomeTax, employerSocialTax, employerUnemployment, nonTaxMin, taxableBase, totalEmployerCost };
}

function eeGrossFromNet(targetNet) {
  if (targetNet <= 0) return 0;
  let lo = 0, hi = targetNet * 4 + 10000;
  for (let i = 0; i < 64; i++) {
    const mid = (lo + hi) / 2;
    if (eeBreakdownFromGross(mid).net < targetNet) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

function eeGrossFromEmployerCost(employerCost) {
  if (employerCost <= 0) return 0;
  return employerCost / (1 + EE_RATES.employerSocialTax + EE_RATES.employerUnemployment);
}

registerCountry({
  code: 'ee',
  order: 1,
  nameKey: 'countryEe',
  currency: 'EUR',
  symbol: '€',
  rates: EE_RATES,
  calculator: { breakdownFromGross: eeBreakdownFromGross, grossFromNet: eeGrossFromNet, grossFromEmployerCost: eeGrossFromEmployerCost },
  taxBook: false,
  dependents: false,
  taxBookLabel: 'taxBook',
  quickAdjustments: [
    {
      key: 'nonTaxMinProfile',
      label: 'quickEeBasicExemption',
      default: 'standard',
      options: [
        { value: 'standard', labelKey: 'quickEstonianMinimum', changes: { nonTaxMinEnabled: 1, nonTaxMinMax: 700 } },
        { value: 'pensionAge', labelKey: 'quickEstonianPensionAgeMinimum', changes: { nonTaxMinEnabled: 1, nonTaxMinMax: 776 } },
        { value: 'disabled', labelKey: 'quickEstonianMinimumDisabled', changes: { nonTaxMinEnabled: 0, nonTaxMinMax: 700 } },
      ],
    },
  ],
  breakdown: [
    { label: 'empUnemployment', value: 'empUnemployment' },
    { label: 'incomeTax', value: 'incomeTax' },
    { label: 'employerSocialTax', value: 'employerSocialTax' },
    { label: 'employerUnemployment', value: 'employerUnemployment' },
    { label: 'nonTaxMin', value: 'nonTaxMin' },
  ],
  settings: [
    { label: 'settingEeEmpUnemployment', rate: 'empUnemployment', percent: true },
    { label: 'settingEeEmployerUnemployment', rate: 'employerUnemployment', percent: true },
    { label: 'settingEeIncomeTax', rate: 'incomeTax', percent: true },
    { label: 'settingEeEmployerSocialTax', rate: 'employerSocialTax', percent: true },
    { label: 'settingEeNonTaxMinMax', rate: 'nonTaxMinMax' },
  ],
});
