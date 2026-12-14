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
