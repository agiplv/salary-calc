const SE_RATES = {
  kommunalskatt: 0.32,       // average municipal tax rate
  stateTaxRate: 0.20,        // state income tax rate (statlig inkomstskatt)
  stateTaxThreshold: 49875,  // monthly gross threshold for state tax (SEK) = 598,500 / 12
  pensionFeeRate: 0.07,      // general pension fee (allmän pensionsavgift), fully credited against income tax
  pensionFeeGrossCap: 47625, // monthly gross cap for pension fee (SEK) = 7.5 × IBB / 12 (2025)
  grundavdrag: 2917,         // monthly basic deduction (SEK), simplified annual ~35,000 / 12
  employerContributions: 0.3142, // arbetsgivaravgift
};
