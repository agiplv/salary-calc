const DE_RATES = {
  incomeTaxAllowance: 12348,
  pensionRate: 0.093,
  pensionCap: 8450,
  unemploymentRate: 0.013,
  unemploymentCap: 8450,
  healthRate: 0.0875,
  healthCap: 5812.5,
  careRate: 0.018,
  careCap: 5812.5,
  employerRate: 0.2115,
  incomeTaxFactor: 1,
};

function deIncomeTax(annualTaxableIncome) {
  const taxable = Math.max(0, annualTaxableIncome - DE_RATES.incomeTaxAllowance);
  const bands = [
    { limit: 5448, rate: 0.14 },
    { limit: 57530, rate: 0.24 },
    { limit: 265477, rate: 0.42 },
    { limit: Infinity, rate: 0.45 },
  ];
  let tax = 0;
  let previous = 0;
  for (const band of bands) {
    const taxableInBand = Math.max(0, Math.min(taxable, band.limit) - previous);
    tax += taxableInBand * band.rate;
    previous = band.limit;
  }
  return tax;
}

function deBreakdownFromGross(gross) {
  const annualGross = gross * 12;
  const pension = Math.min(gross, DE_RATES.pensionCap) * DE_RATES.pensionRate;
  const unemployment = Math.min(gross, DE_RATES.unemploymentCap) * DE_RATES.unemploymentRate;
  const health = Math.min(gross, DE_RATES.healthCap) * DE_RATES.healthRate;
  const care = Math.min(gross, DE_RATES.careCap) * DE_RATES.careRate;
  const taxableBase = Math.max(0, annualGross - DE_RATES.incomeTaxAllowance) / 12;
  const incomeTax = deIncomeTax(annualGross) * DE_RATES.incomeTaxFactor / 12;
  const employerContributions = gross * DE_RATES.employerRate;
  const totalEmployerCost = gross + employerContributions;
  const net = gross - pension - unemployment - health - care - incomeTax;
  return {
    gross, net, pension, unemployment, health, care, incomeTax, employerContributions,
    taxableBase, totalEmployerCost,
  };
}

function deGrossFromNet(targetNet) {
  if (targetNet <= 0) return 0;
  let lo = 0, hi = targetNet * 4 + 10000;
  for (let i = 0; i < 64; i++) {
    const mid = (lo + hi) / 2;
    if (deBreakdownFromGross(mid).net < targetNet) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

function deGrossFromEmployerCost(employerCost) {
  if (employerCost <= 0) return 0;
  return employerCost / (1 + DE_RATES.employerRate);
}

registerCountry({
  code: 'de',
  order: 6,
  nameKey: 'countryDe',
  currency: 'EUR',
  symbol: '€',
  rates: DE_RATES,
  calculator: { breakdownFromGross: deBreakdownFromGross, grossFromNet: deGrossFromNet, grossFromEmployerCost: deGrossFromEmployerCost },
  taxBook: false,
  dependents: false,
  taxBookLabel: 'taxBook',
  quickAdjustments: [
    {
      key: 'taxClass',
      label: 'settingDeIncomeTaxAllowance',
      default: 'class1',
      options: [
        { value: 'class1', labelKey: 'quickTaxClass1', changes: { incomeTaxFactor: 1 } },
        { value: 'class2', labelKey: 'quickTaxClass2', changes: { incomeTaxFactor: 0.92 } },
        { value: 'class3', labelKey: 'quickTaxClass3', changes: { incomeTaxFactor: 0.55 } },
        { value: 'class4', labelKey: 'quickTaxClass4', changes: { incomeTaxFactor: 0.85 } },
        { value: 'class5', labelKey: 'quickTaxClass5', changes: { incomeTaxFactor: 1.25 } },
        { value: 'class6', labelKey: 'quickTaxClass6', changes: { incomeTaxFactor: 1.35 } },
      ],
    },
  ],
  estimateNote: 'deEstimateNote',
  breakdown: [
    { label: 'dePension', value: 'pension' },
    { label: 'deUnemployment', value: 'unemployment' },
    { label: 'deHealth', value: 'health' },
    { label: 'deCare', value: 'care' },
    { label: 'deIncomeTax', value: 'incomeTax' },
    { label: 'deEmployerContributions', value: 'employerContributions' },
  ],
  settings: [
    { label: 'settingDeIncomeTaxAllowance', rate: 'incomeTaxAllowance' },
    { label: 'settingDePensionRate', rate: 'pensionRate', percent: true },
    { label: 'settingDeHealthRate', rate: 'healthRate', percent: true },
    { label: 'settingDeCareRate', rate: 'careRate', percent: true },
    { label: 'settingDeEmployerRate', rate: 'employerRate', percent: true },
  ],
});
