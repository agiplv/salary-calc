const LT_RATES = {
  employeeVsd: 0.1252,
  employeePsd: 0.0698,
  employerVsd: 0.0145,
  employerFunds: 0.0032,
  incomeTaxLow: 0.20,
  incomeTaxLowThreshold: 83237.40 / 12,
  incomeTaxMid: 0.25,
  incomeTaxHighThreshold: 138729 / 12,
  incomeTaxHigh: 0.32,
  nonTaxMinMax: 747,
  nonTaxMinGrossThreshold: 1153,
  nonTaxMinReductionRate: 0.49,
  socialContributionCap: 138729 / 12,
  pensionPillarRate: 0,
};

function ltNonTaxMin(gross) {
  if (!taxBookToggle.checked) return 0;
  if (gross <= LT_RATES.nonTaxMinGrossThreshold) return LT_RATES.nonTaxMinMax;
  return Math.max(0, LT_RATES.nonTaxMinMax - LT_RATES.nonTaxMinReductionRate * (gross - LT_RATES.nonTaxMinGrossThreshold));
}

function ltIncomeTax(taxableBase) {
  const lowThreshold = Math.max(0, LT_RATES.incomeTaxLowThreshold);
  const highThreshold = Math.max(lowThreshold, LT_RATES.incomeTaxHighThreshold);
  const lowBand = Math.min(taxableBase, lowThreshold) * LT_RATES.incomeTaxLow;
  const middleBand = Math.max(0, Math.min(taxableBase, highThreshold) - lowThreshold) * LT_RATES.incomeTaxMid;
  const highBand = Math.max(0, taxableBase - highThreshold) * LT_RATES.incomeTaxHigh;
  return lowBand + middleBand + highBand;
}

function ltBreakdownFromGross(gross) {
  const contributionBase = Math.min(gross, LT_RATES.socialContributionCap);
  const employeeSocial = contributionBase * LT_RATES.employeeVsd + gross * LT_RATES.employeePsd;
  const pensionPillar = gross * LT_RATES.pensionPillarRate;
  const nonTaxMin = ltNonTaxMin(gross);
  const taxableBase = Math.max(0, gross - nonTaxMin);
  const incomeTax = ltIncomeTax(taxableBase);
  const net = gross - employeeSocial - pensionPillar - incomeTax;
  const employerSocial = contributionBase * LT_RATES.employerVsd + gross * LT_RATES.employerFunds;
  const totalEmployerCost = gross + employerSocial;
  return { gross, net, employeeSocial, pensionPillar, incomeTax, employerSocial, nonTaxMin, taxableBase, totalEmployerCost };
}

function ltGrossFromNet(targetNet) {
  if (targetNet <= 0) return 0;
  let lo = 0, hi = targetNet * 4 + 10000;
  for (let i = 0; i < 64; i++) {
    const mid = (lo + hi) / 2;
    if (ltBreakdownFromGross(mid).net < targetNet) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

function ltGrossFromEmployerCost(employerCost) {
  if (employerCost <= 0) return 0;
  let lo = 0, hi = employerCost;
  for (let i = 0; i < 64; i++) {
    const mid = (lo + hi) / 2;
    if (ltBreakdownFromGross(mid).totalEmployerCost < employerCost) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

registerCountry({
  code: 'lt',
  order: 3,
  nameKey: 'countryLt',
  currency: 'EUR',
  symbol: '€',
  rates: LT_RATES,
  calculator: { breakdownFromGross: ltBreakdownFromGross, grossFromNet: ltGrossFromNet, grossFromEmployerCost: ltGrossFromEmployerCost },
  taxBook: true,
  dependents: false,
  taxBookLabel: 'applyNpd',
  quickAdjustments: [
    {
      key: 'pensionPillar',
      label: 'quickLtPensionPillar',
      default: 'off',
      options: [
        { value: 'off', labelKey: 'quickPensionPillarOff', changes: { pensionPillarRate: 0 } },
        { value: 'on', labelKey: 'quickPensionPillarOn', changes: { pensionPillarRate: 0.03 } },
      ],
    },
  ],
  breakdown: [
    { label: 'ltEmployeeSocial', value: 'employeeSocial' },
    { label: 'ltPensionPillar', value: 'pensionPillar' },
    { label: 'ltIncomeTax', value: 'incomeTax' },
    { label: 'ltEmployerSocial', value: 'employerSocial' },
    { label: 'ltNonTaxMin', value: 'nonTaxMin' },
  ],
  settings: [
    { label: 'settingLtEmployeeVsd', rate: 'employeeVsd', percent: true },
    { label: 'settingLtEmployeePsd', rate: 'employeePsd', percent: true },
    { label: 'settingLtEmployerVsd', rate: 'employerVsd', percent: true },
    { label: 'settingLtEmployerFunds', rate: 'employerFunds', percent: true },
    { label: 'settingLtSocialCap', rate: 'socialContributionCap' },
    { label: 'settingLtIncomeTaxLow', rate: 'incomeTaxLow', percent: true },
    { label: 'settingLtIncomeTaxLowThreshold', rate: 'incomeTaxLowThreshold' },
    { label: 'settingLtIncomeTaxMid', rate: 'incomeTaxMid', percent: true },
    { label: 'settingLtIncomeTaxHighThreshold', rate: 'incomeTaxHighThreshold' },
    { label: 'settingLtIncomeTaxHigh', rate: 'incomeTaxHigh', percent: true },
    { label: 'settingLtNpdMax', rate: 'nonTaxMinMax' },
    { label: 'settingLtNpdThreshold', rate: 'nonTaxMinGrossThreshold' },
    { label: 'settingLtNpdReductionRate', rate: 'nonTaxMinReductionRate', percent: true },
  ],
});
