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
