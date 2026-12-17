const LV_RATES = {
  employeeVsaoi: 0.105,
  employerVsaoi: 0.2359,
  iin: 0.255,
  nonTaxMin: 550,
  depAllowance: 250,
  riskDuty: 0.36,
  nonResident: 0,
};

function lvNetCoeff() {
  return (1 - LV_RATES.employeeVsaoi) * (1 - LV_RATES.iin);
}

function lvNetWithoutIinCoeff() {
  return 1 - LV_RATES.employeeVsaoi;
}

function lvAllowanceTotal() {
  if (!taxBookToggle.checked) return 0;
  if (LV_RATES.nonResident) return 0;
  return LV_RATES.nonTaxMin + getDependents() * LV_RATES.depAllowance;
}

function lvBreakdownFromGross(gross) {
  const employeeSocial = gross * LV_RATES.employeeVsaoi;
  const allowance = lvAllowanceTotal();
  const taxableBase = Math.max(0, gross - employeeSocial - allowance);
  const iin = taxableBase * LV_RATES.iin;
  const net = gross - employeeSocial - iin;
  const employerSocial = gross * LV_RATES.employerVsaoi;
  const totalEmployerCost = gross + employerSocial + LV_RATES.riskDuty;

  return { gross, net, employeeSocial, iin, employerSocial, riskDuty: LV_RATES.riskDuty, allowance, taxableBase, totalEmployerCost };
}

function lvGrossFromNet(targetNet) {
  if (targetNet <= 0) return 0;
  const allowance = lvAllowanceTotal();
  const withoutIinCoeff = lvNetWithoutIinCoeff();
  const netCoeff = lvNetCoeff();
  let gross;
  if (targetNet <= allowance) {
    gross = withoutIinCoeff > 0 ? targetNet / withoutIinCoeff : 0;
  } else {
    gross = netCoeff > 0 ? (targetNet - LV_RATES.iin * allowance) / netCoeff : 0;
    const boundaryGross = withoutIinCoeff > 0 ? allowance / withoutIinCoeff : 0;
    if (gross < boundaryGross) gross = boundaryGross;
  }
  if (!Number.isFinite(gross) || gross < 0) return 0;
  return gross;
}

function lvGrossFromEmployerCost(employerCost) {
  if (employerCost < LV_RATES.riskDuty) return 0;
  const gross = (employerCost - LV_RATES.riskDuty) / (1 + LV_RATES.employerVsaoi);
  return gross > 0 ? gross : 0;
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
  quickAdjustments: [
    {
      key: 'taxResidence',
      label: 'settingLvIin',
      default: 'resident',
      options: [
        { value: 'resident', labelKey: 'quickTaxResident', changes: { nonResident: 0 } },
        { value: 'nonResident', labelKey: 'quickTaxNonResident', changes: { nonResident: 1 } },
      ],
    },
  ],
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
    { label: 'settingLvIin', rate: 'iin', percent: true },
    { label: 'settingLvNonTaxMin', rate: 'nonTaxMin' },
    { label: 'settingLvDepAllowance', rate: 'depAllowance' },
    { label: 'settingLvRiskDuty', rate: 'riskDuty' },
  ],
});
