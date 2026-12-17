const FI_RATES = {
  municipalTax: 0.0757,
  employeePension: 0.073,
  employeeUnemployment: 0.0089,
  medicalCare: 0.011,
  dailyAllowance: 0.0088,
  dailyAllowanceThreshold: 17255,
  employerContributions: 0.1989,
  employmentDeduction: 750,
  municipalBasicDeduction: 4265,
  stateTaxBrackets: [
    { limit: 22000, baseTax: 0, rate: 0.1264 },
    { limit: 32600, baseTax: 2780.8, rate: 0.19 },
    { limit: 40100, baseTax: 4794.8, rate: 0.3025 },
    { limit: 52100, baseTax: 7063.55, rate: 0.3325 },
    { limit: Infinity, baseTax: 11053.55, rate: 0.375 },
  ],
};

function fiStateTax(annualTaxableIncome) {
  const bracket = FI_RATES.stateTaxBrackets.find(item => annualTaxableIncome <= item.limit);
  const previousLimit = FI_RATES.stateTaxBrackets[FI_RATES.stateTaxBrackets.indexOf(bracket) - 1]?.limit || 0;
  return bracket.baseTax + Math.max(0, annualTaxableIncome - previousLimit) * bracket.rate;
}

function fiBreakdownFromGross(gross) {
  const annualGross = gross * 12;
  const employeePension = gross * FI_RATES.employeePension;
  const employeeUnemployment = gross * FI_RATES.employeeUnemployment;
  const annualEmployeeContributions = (employeePension + employeeUnemployment) * 12;
  const healthContribution = gross * FI_RATES.medicalCare
    + (annualGross >= FI_RATES.dailyAllowanceThreshold ? gross * FI_RATES.dailyAllowance : 0);
  const stateTaxBase = Math.max(0, annualGross - annualEmployeeContributions - FI_RATES.employmentDeduction);
  const stateTax = fiStateTax(stateTaxBase) / 12;
  const municipalTaxBase = Math.max(0, annualGross - annualEmployeeContributions - FI_RATES.municipalBasicDeduction);
  const municipalTax = municipalTaxBase * FI_RATES.municipalTax / 12;
  const employerContributions = gross * FI_RATES.employerContributions;
  const totalEmployerCost = gross + employerContributions;
  const deductions = (FI_RATES.employmentDeduction + FI_RATES.municipalBasicDeduction) / 12;
  const net = gross - employeePension - employeeUnemployment - healthContribution - stateTax - municipalTax;
  return {
    gross, net, employeePension, employeeUnemployment, healthContribution, stateTax,
    municipalTax, employerContributions, deductions, taxableBase: stateTaxBase / 12, totalEmployerCost,
  };
}

function fiGrossFromNet(targetNet) {
  if (targetNet <= 0) return 0;
  let lo = 0, hi = targetNet * 4 + 10000;
  for (let i = 0; i < 64; i++) {
    const mid = (lo + hi) / 2;
    if (fiBreakdownFromGross(mid).net < targetNet) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

function fiGrossFromEmployerCost(employerCost) {
  if (employerCost <= 0) return 0;
  return employerCost / (1 + FI_RATES.employerContributions);
}

registerCountry({
  code: 'fi',
  order: 4,
  nameKey: 'countryFi',
  currency: 'EUR',
  symbol: '€',
  rates: FI_RATES,
  calculator: { breakdownFromGross: fiBreakdownFromGross, grossFromNet: fiGrossFromNet, grossFromEmployerCost: fiGrossFromEmployerCost },
  taxBook: false,
  dependents: false,
  taxBookLabel: 'taxBook',
  quickAdjustments: [
    {
      key: 'municipality',
      label: 'settingFiMunicipalTax',
      default: 'average',
      options: [
        { value: 'average', labelKey: 'quickAverageMunicipality', changes: { municipalTax: 0.0757 } },
        { value: 'helsinki', labelKey: 'quickHelsinki', changes: { municipalTax: 0.0795 } },
        { value: 'espoo', labelKey: 'quickEspoo', changes: { municipalTax: 0.0648 } },
        { value: 'tampere', labelKey: 'quickTampere', changes: { municipalTax: 0.0926 } },
      ],
    },
  ],
  estimateNote: 'fiEstimateNote',
  breakdown: [
    { label: 'fiEmployeePension', value: 'employeePension' },
    { label: 'fiEmployeeUnemployment', value: 'employeeUnemployment' },
    { label: 'fiHealthContribution', value: 'healthContribution' },
    { label: 'fiStateTax', value: 'stateTax' },
    { label: 'fiMunicipalTax', value: 'municipalTax' },
    { label: 'fiEmployerContributions', value: 'employerContributions' },
    { label: 'fiDeductions', value: 'deductions' },
  ],
  settings: [
    { label: 'settingFiMunicipalTax', rate: 'municipalTax', percent: true },
    { label: 'settingFiEmployeePension', rate: 'employeePension', percent: true },
    { label: 'settingFiEmployeeUnemployment', rate: 'employeeUnemployment', percent: true },
    { label: 'settingFiEmployerContributions', rate: 'employerContributions', percent: true },
  ],
});
