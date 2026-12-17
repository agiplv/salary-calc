const DE_RATES = {
  incomeTaxAllowance: 12348,
  pensionRate: 0.093,
  pensionCap: 8450,
  unemploymentRate: 0.013,
  unemploymentCap: 8450,
  healthRate: 0.0875,
  healthCap: 5812.5,
  careRate: 0.018,
  careSurcharge: 0,
  careCap: 5812.5,
  employerRate: 0.2115,
  churchTaxRate: 0,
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
  const care = Math.min(gross, DE_RATES.careCap) * (DE_RATES.careRate + DE_RATES.careSurcharge);
  const taxableBase = Math.max(0, annualGross - DE_RATES.incomeTaxAllowance) / 12;
  const incomeTax = deIncomeTax(annualGross) / 12;
  const churchTax = incomeTax * DE_RATES.churchTaxRate;
  const employerContributions = gross * DE_RATES.employerRate;
  const totalEmployerCost = gross + employerContributions;
  const net = gross - pension - unemployment - health - care - incomeTax - churchTax;
  return {
    gross, net, pension, unemployment, health, care, incomeTax, churchTax, employerContributions,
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
      key: 'churchTax',
      label: 'quickDeChurchTax',
      default: 'none',
      options: [
        { value: 'none', labelKey: 'quickNoChurchTax', changes: { churchTaxRate: 0 } },
        { value: 'eightPercent', labelKey: 'quickChurchTax8', changes: { churchTaxRate: 0.08 } },
        { value: 'ninePercent', labelKey: 'quickChurchTax9', changes: { churchTaxRate: 0.09 } },
      ],
    },
    {
      key: 'careInsurance',
      label: 'quickDeCareInsurance',
      default: 'oneChild',
      options: [
        { value: 'oneChild', labelKey: 'quickCareOneChild', changes: { careSurcharge: 0 } },
        { value: 'twoChildren', labelKey: 'quickCareTwoChildren', changes: { careSurcharge: -0.0025 } },
        { value: 'threeChildren', labelKey: 'quickCareThreeChildren', changes: { careSurcharge: -0.005 } },
        { value: 'fourChildren', labelKey: 'quickCareFourChildren', changes: { careSurcharge: -0.0075 } },
        { value: 'fiveChildren', labelKey: 'quickCareFivePlusChildren', changes: { careSurcharge: -0.01 } },
        { value: 'childless', labelKey: 'quickChildlessOver23', changes: { careSurcharge: 0.006 } },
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
    { label: 'deChurchTax', value: 'churchTax' },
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
