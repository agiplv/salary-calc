const SE_RATES = {
  kommunalskatt: 0.3238,     // average 2026 municipal tax rate
  stateTaxRate: 0.20,        // state income tax rate (statlig inkomstskatt)
  stateTaxThreshold: 49875,  // monthly gross threshold for state tax (SEK) = 598,500 / 12
  pensionFeeRate: 0.07,      // general pension fee (allmän pensionsavgift), fully credited against income tax
  pensionFeeGrossCap: 47625, // monthly gross cap for pension fee (SEK) = 7.5 × IBB / 12 (2025)
  grundavdrag: 2917,         // monthly basic deduction (SEK), simplified annual ~35,000 / 12
  employerContributions: 0.3142, // arbetsgivaravgift
  churchFeeRate: 0,
};

function seBreakdownFromGross(gross) {
  const pensionFee = Math.min(gross, SE_RATES.pensionFeeGrossCap) * SE_RATES.pensionFeeRate;
  const grundavdrag = Math.min(SE_RATES.grundavdrag, gross);
  const taxableBase = Math.max(0, gross - grundavdrag);
  const kommunalskatt = taxableBase * SE_RATES.kommunalskatt;
  const churchFee = taxableBase * SE_RATES.churchFeeRate;
  const stateTaxBase = Math.max(0, gross - SE_RATES.stateTaxThreshold);
  const stateTax = stateTaxBase * SE_RATES.stateTaxRate;
  // Pension fee is fully credited against income tax
  const incomeTax = Math.max(0, kommunalskatt + stateTax - pensionFee) + churchFee;
  const net = gross - pensionFee - incomeTax;
  const employerContributions = gross * SE_RATES.employerContributions;
  const totalEmployerCost = gross + employerContributions;
  return { gross, net, pensionFee, kommunalskatt, stateTax, churchFee, grundavdrag, taxableBase, employerContributions, totalEmployerCost };
}

function seGrossFromNet(targetNet) {
  if (targetNet <= 0) return 0;
  // Upper bound: net can never exceed gross * (1 - min_tax_rate), so 3× + buffer is safe.
  // 64 iterations gives ~1e-19 relative precision, well beyond 2-decimal-place display needs.
  let lo = 0, hi = targetNet * 3 + 10000;
  for (let i = 0; i < 64; i++) {
    const mid = (lo + hi) / 2;
    if (seBreakdownFromGross(mid).net < targetNet) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

function seGrossFromEmployerCost(employerCost) {
  if (employerCost <= 0) return 0;
  return employerCost / (1 + SE_RATES.employerContributions);
}

registerCountry({
  code: 'se',
  order: 2,
  nameKey: 'countrySe',
  currency: 'SEK',
  symbol: 'kr',
  rates: SE_RATES,
  calculator: { breakdownFromGross: seBreakdownFromGross, grossFromNet: seGrossFromNet, grossFromEmployerCost: seGrossFromEmployerCost },
  taxBook: false,
  dependents: false,
  taxBookLabel: 'taxBook',
  quickAdjustments: [
    {
      key: 'municipality',
      label: 'settingSeKommunalskatt',
      default: 'average',
      options: [
        { value: 'average', labelKey: 'quickAverageMunicipality', changes: { kommunalskatt: 0.3238 } },
        { value: 'stockholm', labelKey: 'quickStockholm', changes: { kommunalskatt: 0.3055 } },
        { value: 'gothenburg', labelKey: 'quickGothenburg', changes: { kommunalskatt: 0.3260 } },
        { value: 'malmo', labelKey: 'quickMalmo', changes: { kommunalskatt: 0.3242 } },
      ],
    },
    {
      key: 'churchMembership',
      label: 'quickSeChurchMembership',
      default: 'notMember',
      options: [
        { value: 'notMember', labelKey: 'quickNotChurchMember', changes: { churchFeeRate: 0 } },
        { value: 'member', labelKey: 'quickChurchMemberAverage', changes: { churchFeeRate: 0.0105 } },
      ],
    },
  ],
  breakdown: [
    { label: 'sePensionFee', value: 'pensionFee' },
    { label: 'seKommunalskatt', value: 'kommunalskatt' },
    { label: 'seStateTax', value: 'stateTax' },
    { label: 'seChurchFee', value: 'churchFee' },
    { label: 'seEmployerContributions', value: 'employerContributions' },
    { label: 'seGrundavdrag', value: 'grundavdrag' },
  ],
  settings: [
    { label: 'settingSeKommunalskatt', rate: 'kommunalskatt', percent: true },
    { label: 'settingSeStateTaxRate', rate: 'stateTaxRate', percent: true },
    { label: 'settingSeStateTaxThreshold', rate: 'stateTaxThreshold' },
    { label: 'settingSeGrundavdrag', rate: 'grundavdrag' },
    { label: 'settingSePensionFeeRate', rate: 'pensionFeeRate', percent: true },
    { label: 'settingSePensionFeeGrossCap', rate: 'pensionFeeGrossCap' },
    { label: 'settingSeEmployerContributions', rate: 'employerContributions', percent: true },
  ],
});
