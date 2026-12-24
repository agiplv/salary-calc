# salary-calc

Translations are in `translations/<language>.js`; each language must provide
all keys from `translations/en.js`. Country-specific calculation rates,
thresholds, calculation functions, and display configuration are in
`countries/<country>.js`. Official source links and verified tax-year profiles
are in `tax-data.json`; add sources and any independently verified year-specific
rate overrides there. The site runs as static files, including from `file://`;
Node.js is only needed when changing country files or tax data.

To add a country, create `countries/<code>.js` and call `registerCountry`
as shown in the existing files. Define a unique code, name translation key,
currency and symbol, rates, the three calculator functions, breakdown fields
(translation key and result property), and editable settings (translation key,
rate property, and optional `percent: true`). Add the country's official
references and only the verified tax years to `tax-data.json`; a year profile's
`rates` object overrides matching country defaults. The calculation result must also
include `gross`, `net`, `taxableBase`, and `totalEmployerCost`. Optional
`taxBook`, `dependents`, `taxBookLabel`, and `estimateNote` control
country-specific adjustment controls and the estimate note. Tax-book controls
are shown only for countries whose calculators use them. Country-specific
quick profiles use relevant modeled payroll inputs, such as tax-free income,
municipal or regional rates, dependent-child allowances, church tax, pension
contributions, and employer contribution zones. Advanced editable rates remain
available in Tax Settings. These quick profiles are simplified estimates, not
official payroll determinations; check each country's estimate note.
Add any new translation keys to every language file.

Run `node scripts/build-countries.js` after adding or editing a country or tax data, and
include the regenerated `countries.generated.js` in the change. The page
discovers all registered countries from this bundle; `index.html` does not
need country-specific edits. Run `node --test` to check the bundle and
calculations.

Salary inputs can be entered as hourly, daily, monthly (default), or yearly
rates. Open the calculator's context pill to choose the country, input mode,
input period, and available tax year. The quick amount chips show example amounts in the selected currency,
converted from monthly to the selected input period; they apply to the current input mode.
Tax calculations are normalized to monthly amounts. The results tabs
display hourly, daily, monthly (default), or yearly estimates; swipe across the
results to change tabs. Swipe left or right on the salary amount, or on the
country selector in the context sheet, to move to the next or previous country.
The summary bar shows net and employee deductions as shares of gross salary
(100%), with employer contributions shown separately beyond gross.
Select the summary card to open the detailed breakdown, or its three-dot menu
to adjust the calculator's country-specific options. Country estimate notes
also open in sheets. Settings identifies the selected country above its tax
settings; change countries in the calculator's context pill.
The breakdown shows each amount as a share of gross salary, not as a statutory
tax rate. Allowances and taxable bases are intermediate figures, not additional
deductions; employer contributions are paid separately. Signs distinguish
deductions from gross (−), employer additions (+), and informational figures.
The flow diagram shows total employer cost splitting into net pay, individual
employee deductions, and individual employer contributions. The source shows
total employer cost as a percentage of gross; destination shares are measured
against total employer cost. Intermediate figures are excluded to avoid
double-counting. Where displayed tax components do not reconcile to net pay (as
with Sweden's pre-credit tax figures), the diagram groups employee deductions into
one reconciled flow. Switch between Flow and List for the diagram or signed
country-specific amounts. Large chart values use compact K/M notation; select a
flow node (or focus it with the keyboard) to see its full amount and gross/total
shares below the chart. Unrepresentable negative flows are not drawn.
Yearly amounts are monthly amounts times 12. Daily amounts are yearly amounts
divided by 260 weekdays (five days per week); public holidays are not deducted.
Hourly rates are yearly amounts divided by 2,080 working hours (260 weekdays
times eight hours).

The Compare tab can compare all available countries using the same numeric
amount, input mode, and period. The amount is interpreted in each country's
local currency; no exchange rates are applied. Countries rank by net pay as a
share of gross, so mixed-currency results are not ranked by raw currency
amounts. Comparisons use the current tax settings and the calculator's tax-book
and dependent selections where applicable. Use “Use calculator inputs” to copy
the current salary into a comparison.
Each country card opens its breakdown; its three-dot menu provides quick
adjustments and removal. At least one country must remain in the comparison.

Save calculations and comparisons on the device, then open them from Saved or
use their three-dot menu to open, rename, copy a summary, or delete them.
Saved items include their tax settings and adjustments; opening
one restores those settings in the calculator, replacing the current settings
for the saved countries. Copied summaries use those saved settings without
changing the current settings. Storage is local to the browser and may be
cleared with its site data. Results remain estimates, not official payroll calculations.

Choose a tax year in the calculator's context sheet when a source-backed year profile is
available. Official references are listed in Settings for every country.
Year profiles cite published inputs, not a complete determination of every
country-specific payroll rule; all results remain estimates. Countries without
a verified profile keep their existing estimate model and clearly indicate
that a tax year is unverified. Comparisons include only countries that have a
profile for the selected year. At present, 2027 profiles are available for
Latvia and Denmark.
There are currently 38 source-backed 2026 profiles. Tax-year profiles are not
verified for Andorra, Albania, Austria, Bulgaria, Spain, Montenegro, Serbia,
Vatican City, or Kosovo; those calculators still show their official source
links and label their year as unverified.

Latvia's estimate uses monthly withholding, 10.5% employee and 23.59% employer
social insurance, progressive 25.5%/33% income-tax rates, an annual €105,300
income-tax threshold and social-contribution cap, €250 monthly dependent relief,
and a €0.36 monthly employer risk duty. Its basic allowance is €550 monthly in
2026 and €570 in 2027. Annual contribution reconciliation, solidarity-tax
settlement, and individual circumstances may change the final amount. Official
sources include the [State Revenue Service social-insurance rates](https://www.vid.gov.lv/lv/valsts-socialas-apdrosinasanas-obligato-iemaksu-likmes),
[income-tax rates](https://www.vid.gov.lv/lv/iedzivotaju-ienakuma-nodokla-likmes),
[the 2027 basic-allowance amendment](https://likumi.lv/ta/id/357026),
[the social-contribution cap](https://www.vid.gov.lv/lv/solidaritates-nodoklis),
[dependent relief](https://www.vid.gov.lv/lv/par-apgadiba-esosam-personam),
and [2027 employer risk duty](https://likumi.lv/ta/id/370836).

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

Germany, France, Spain, Portugal, Italy, and Greece also provide approximate
2026 employee estimates. Selected contribution rates and allowances are
editable in Settings; progressive income-tax bands are built into each model.
The estimates use simplified national or average rates and omit individual
credits, many regional differences, contract-specific rates, and other personal
factors; they are not official payroll calculations. Germany's tax bands,
France's tax scale, and Italy's IRPEF bands are based on published 2026
parameters; Spain, Portugal, and Greece use representative national estimates.
The interface is available in German, French, Spanish, Portuguese, Italian, and
Greek in addition to the existing languages. Netherlands and Belgium provide
simplified 2026 estimates, and the interface includes a Dutch translation.
The Dutch estimate assumes a full year below state pension age, applies the
2026 combined income-tax and national-insurance bands and general and labour
credits, and treats the salary as the only income. The optional expat facility
is modeled as a tax-free portion of the entered gross salary, subject to the
salary floor and annual cap. Pension premiums, other income, other personal
credits, and contract-specific costs are excluded; employer contributions use
an editable approximation.

Sources: [VMI 2026 income-tax changes](https://www.vmi.lt/evmi/gyventoju-pajamu-mokescio-pakeitimai-nuo-2026-m.),
[VMI NPD amounts](https://www.vmi.lt/evmi/documents/20142/391008/NPD%20dyd%C5%BEiai.pdf/8ddb3f8e-4628-1e17-9711-40d377742105),
and [Sodra 2026 contribution rates](https://www.sodra.lt/imoku-tarifai/imoku-tarifai-taikomi-uz-samdomus-darbuotojus),
[Vero Finland social-insurance rates](https://www.vero.fi/en/businesses-and-corporations/taxes-and-charges/being-an-employer/social-insurance-contributions/),
[Finland 2026 state-tax scale](https://nettopalkka.fi/en/state-income-tax-scale/),
and [Norway 2026 tax changes](https://www.regjeringen.no/id3144251/).
Additional references: [German 2026 tax changes](https://www.bundesfinanzministerium.de/Content/DE/Standardartikel/Themen/Steuern/das-aendert-sich-2026.html),
[French 2026 income-tax brackets](https://entreprendre.service-public.gouv.fr/actualites/A18045?lang=en),
[Spanish 2026 payroll tables](https://calcbloc.com/spain/tax-tables/2026),
[Portuguese 2026 tax and contribution rates](https://www.hvrbusinessconsulting.com/en/resources/portugal-tax-figures),
[Italian IRPEF rates](https://www.agenziaentrate.gov.it/portale/web/english/personal-income-tax-rates-and-calculation),
and [Greek income-tax guidance](https://minfin.gov.gr/en/tax-policy/tax-guide/income-taxation/).
Quick-profile references: [Estonian 2026 basic exemption](https://emta.static.live.vportal.ee/en/private-client/taxes-and-payment/tax-incentives/calculation-basic-exemption),
[Lithuanian second-pillar contribution](https://www.sodra.lt/wp-content/uploads/2026/01/EN_Informacija_apie_galimybe_dalyvauti_antroje_pensiju_pakopoje_01-16.pdf),
[Swedish 2026 municipal rates](https://www.scb.se/en/finding-statistics/statistics-by-subject-area/public-finances/local-government-finances/local-taxes/pong/statistical-news/local-taxes-2026/),
[Swedish church fees](https://www.skatteverket.se/privat/skatter/arbeteochinkomst/askattsedelochskattetabeller/avgifttillandratrossamfund/avgifterochstorlekpasamfunden.4.233f91f71260075abe8800071843.html),
[Norwegian employer contribution zones](https://www.skatteetaten.no/satser/arbeidsgiveravgift/),
[Dutch 2026 expat-facility limits](https://www.belastingdienst.nl/wps/wcm/connect/bldcontenten/belastingdienst/business/payroll_taxes/you_are_not_established_in_the_netherlands_are_you_required_to_withhold_payroll_taxes/when_you_are_going_to_withhold_payroll_taxes/calculating_payroll_taxes/rates/rates-2026/table-12-other-amounts-2026),
[French family-quotient cap](https://bofip.impots.gouv.fr/bofip/2494-PGP.html/identifiant=BOI-IR-LIQ-20-20-20-20260407),
[Spanish dependent-child minimums](https://sede.agenciatributaria.gob.es/Sede/en_gb/ciudadanos-familias-personas-discapacidad/minimo-personal-familiar/cuantias-minimos.html),
and [Greek tax-credit amounts by dependent children](https://minfin.gov.gr/en/tax-policy/tax-guide/income-taxation/).
