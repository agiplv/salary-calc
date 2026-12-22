const NL_RATES = {
  employerSocial: 0.2500,
  generalTaxCredit: 3115,
  rulingEligible: 0,
  rulingRate: 0.30,
  rulingExemptionCap: 78600,
  rulingMinimumTaxableSalary: 48013,
};

function nlIncomeTax(annualTaxableIncome) {
  const income = Math.max(0, annualTaxableIncome);
  const tax = Math.min(income, 38883) * 0.3575
    + Math.max(0, Math.min(income, 78426) - 38883) * 0.3756
    + Math.max(0, income - 78426) * 0.495;
  const generalCredit = Math.max(0, NL_RATES.generalTaxCredit - Math.max(0, income - 29736) * 0.06398);
  let labourCredit;
  // Keep the published rounded credit amounts continuous at bracket boundaries.
  if (income <= 11965) labourCredit = income * 0.08324;
  else if (income <= 25845) labourCredit = Math.min(5300, 11965 * 0.08324 + (income - 11965) * 0.31009);
  else if (income <= 45592) labourCredit = Math.min(5685, 5300 + (income - 25845) * 0.0195);
  else labourCredit = Math.max(0, 5685 - (income - 45592) * 0.0651);
  const credits = Math.min(tax, generalCredit + labourCredit);
  return { tax: tax - credits, credits };
}

function nlBreakdownFromGross(gross) {
  const annualGross = gross * 12;
  const rulingExemption = NL_RATES.rulingEligible
    ? Math.min(
      annualGross * NL_RATES.rulingRate,
      NL_RATES.rulingExemptionCap,
      Math.max(0, annualGross - NL_RATES.rulingMinimumTaxableSalary),
    )
    : 0;
  const taxableBase = Math.max(0, annualGross - rulingExemption);
  const tax = nlIncomeTax(taxableBase);
  const incomeTax = tax.tax / 12;
  const employerContributions = gross * NL_RATES.employerSocial;
  const totalEmployerCost = gross + employerContributions;
  const net = gross - incomeTax;
  return {
    gross,
    net,
    incomeTax,
    employerContributions,
    deductions: tax.credits / 12,
    taxableBase: taxableBase / 12,
    totalEmployerCost,
  };
}

function nlGrossFromNet(targetNet) {
  if (targetNet <= 0) return 0;
  let lo = 0, hi = targetNet * 4 + 10000;
  for (let i = 0; i < 64; i++) {
    const mid = (lo + hi) / 2;
    if (nlBreakdownFromGross(mid).net < targetNet) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

function nlGrossFromEmployerCost(employerCost) {
  if (employerCost <= 0) return 0;
  let lo = 0, hi = employerCost;
  for (let i = 0; i < 64; i++) {
    const mid = (lo + hi) / 2;
    if (nlBreakdownFromGross(mid).totalEmployerCost < employerCost) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

registerCountry({
  code: 'nl',
  order: 13,
  nameKey: 'countryNl',
  currency: 'EUR',
  symbol: '€',
  rates: NL_RATES,
  calculator: {
    breakdownFromGross: nlBreakdownFromGross,
    grossFromNet: nlGrossFromNet,
    grossFromEmployerCost: nlGrossFromEmployerCost,
  },
  taxBook: false,
  dependents: false,
  taxBookLabel: 'taxBook',
  estimateNote: 'nlEstimateNote',
  quickAdjustments: [
    {
      key: 'taxProfile',
      label: 'quickNlExpatRegime',
      default: 'notEligible',
      options: [
        { value: 'notEligible', labelKey: 'quickNotEligibleRuling', changes: { rulingEligible: 0, rulingMinimumTaxableSalary: 48013 } },
        { value: 'ruling30', labelKey: 'quick30PercentRuling', changes: { rulingEligible: 1, rulingMinimumTaxableSalary: 48013 } },
        { value: 'ruling30Under30', labelKey: 'quick30PercentRulingUnder30', changes: { rulingEligible: 1, rulingMinimumTaxableSalary: 36497 } },
      ],
    },
  ],
  breakdown: [
    { label: 'nlCombinedTax', value: 'incomeTax' },
    { label: 'nlEmployerSocial', value: 'employerContributions' },
    { label: 'nlAppliedCredits', value: 'deductions' },
  ],
  settings: [
    { label: 'settingNlEmployerSocial', rate: 'employerSocial', percent: true },
    { label: 'settingNlTaxCredit', rate: 'generalTaxCredit' },
  ],
});
