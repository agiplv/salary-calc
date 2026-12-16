# salary-calc

Translations are in `translations/<language>.js`; each language must provide
all keys from `translations/en.js`. Country-specific calculation rates,
thresholds, calculation functions, and display configuration are in
`countries/<country>.js`. The site runs as static files, including from
`file://`; Node.js is only needed when changing country files.

To add a country, create `countries/<code>.js` and call `registerCountry`
as shown in the existing files. Define a unique code, name translation key,
currency and symbol, rates, the three calculator functions, breakdown fields
(translation key and result property), and editable settings (translation key,
rate property, and optional `percent: true`). The calculation result must also
include `gross`, `net`, `taxableBase`, and `totalEmployerCost`. Optional
`taxBook`, `dependents`, `taxBookLabel`, and `estimateNote` control the
existing adjustment controls and estimate note. Add any new translation keys
to every language file.

Run `node scripts/build-countries.js` after adding or editing a country, and
include the regenerated `countries.generated.js` in the change. The page
discovers all registered countries from this bundle; `index.html` does not
need country-specific edits. Run `node --test` to check the bundle and
calculations.

Salary inputs can be entered as hourly, daily, monthly (default), or yearly
rates. Tax calculations are normalized to monthly amounts. The results tabs
display hourly, daily, monthly (default), or yearly estimates; swipe across the
results to change tabs.
Yearly amounts are monthly amounts times 12. Daily amounts are yearly amounts
divided by 260 weekdays (five days per week); public holidays are not deducted.
Hourly rates are yearly amounts divided by 2,080 working hours (260 weekdays
times eight hours).

Lithuania's defaults reflect 2026 payroll parameters: 19.5% employee social
insurance, 1.77% employer contributions, 20%/25%/32% income-tax bands, and the
monthly NPD formula. Annual income-tax and social-insurance limits are converted
to monthly equivalents; the VSD portions are capped while PSD and employer-fund
contributions are not. Actual annual tax settlement can differ. The employer
rate assumes a permanent contract in the first occupational-accident risk group,
and does not include optional second-pillar pension contributions.

Finland and Norway use approximate 2026 employee estimates. Finland assumes the
average municipal tax rate and average employer contributions; its state tax
bands are progressive, while municipality tax, employee pension/unemployment
rates, and employer contributions can be changed in Settings. Norway assumes
employer contribution zone I and uses the 2026 ordinary-income tax, social
insurance, and bracket-tax rates; the three main rates are editable. These
estimates omit individual tax-card adjustments, tax credits, church tax, and
other personal or regional factors, so they are not a substitute for an
official tax calculation.

Sources: [VMI 2026 income-tax changes](https://www.vmi.lt/evmi/gyventoju-pajamu-mokescio-pakeitimai-nuo-2026-m.),
[VMI NPD amounts](https://www.vmi.lt/evmi/documents/20142/391008/NPD%20dyd%C5%BEiai.pdf/8ddb3f8e-4628-1e17-9711-40d377742105),
and [Sodra 2026 contribution rates](https://www.sodra.lt/imoku-tarifai/imoku-tarifai-taikomi-uz-samdomus-darbuotojus),
[Vero Finland social-insurance rates](https://www.vero.fi/en/businesses-and-corporations/taxes-and-charges/being-an-employer/social-insurance-contributions/),
[Finland 2026 state-tax scale](https://nettopalkka.fi/en/state-income-tax-scale/),
and [Norway 2026 tax changes](https://www.regjeringen.no/id3144251/).