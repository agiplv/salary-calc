const countryTranslationOverrides = {
  lv: {
    countryDe: 'Vācija', countryFr: 'Francija', countryEs: 'Spānija', countryPt: 'Portugāle', countryIt: 'Itālija', countryGr: 'Grieķija', countryNl: 'Nīderlande', countryBe: 'Beļģija',
    deEstimateNote: 'Aptuvens 2026. gada aprēķins vientuļai personai ar valsts apdrošināšanu. Baznīcas nodoklis un individuālie atvieglojumi nav iekļauti.',
    frEstimateNote: 'Aptuvens 2026. gada aprēķins Francijas kontinentālajai daļai. Ģimenes nodokļu daļas, atlaides un individuālās iemaksu atšķirības nav iekļautas.',
    esEstimateNote: 'Aptuvens 2026. gada aprēķins, izmantojot valsts nodokļu likmes. Reģionālās atšķirības, ģimenes apstākļi un papildu maksājumi nav iekļauti.',
    ptEstimateNote: 'Aptuvens 2026. gada aprēķins Portugāles kontinentālajai daļai vispārējā sociālās apdrošināšanas režīmā. Personīgie atvieglojumi nav iekļauti.',
    itEstimateNote: 'Aptuvens 2026. gada aprēķins privātā sektora darbiniekam. Vietējie nodokļi ir vidējie; personīgie atvieglojumi nav iekļauti.',
    grEstimateNote: 'Aptuvens 2026. gada aprēķins vispārējā apdrošināšanas režīmā. Personīgie un ģimenes nodokļu atvieglojumi nav iekļauti.',
    nlEstimateNote: 'Aptuvens 2026. gada aprēķins standarta Nīderlandes darbiniekam. Personīgie atvieglojumi, pabalsti un līguma specifiskās iemaksas nav iekļauti.',
    beEstimateNote: 'Aptuvens 2026. gada Beļģijas aprēķins, izmantojot valsts sociālās apdrošināšanas likmes un ienākuma nodokli. Pašvaldības nodoklis, pabalsti un personīgie atskaitījumi nav iekļauti.'
    ,quickAverageMunicipality: 'Vidējā pašvaldības likme'
    ,quickHelsinki: 'Helsinki'
    ,quickEspoo: 'Espo'
    ,quickTampere: 'Tampere'
    ,quickStockholm: 'Stokholma'
    ,quickGothenburg: 'Gēteborga'
    ,quickMalmo: 'Malme'
    ,quickZone1: 'Darba devēja iemaksu 1. zona'
    ,quickZone2: 'Darba devēja iemaksu 2. zona'
    ,quickZone3: 'Darba devēja iemaksu 3. zona'
    ,quickZone4: 'Darba devēja iemaksu 4. zona'
    ,quickZone5: 'Darba devēja iemaksu 5. zona'
    ,quickTaxResident: 'Nodokļu rezidents'
    ,quickTaxNonResident: 'Nerezidents'
    ,quickTaxClass1: 'Nodokļu klase I'
    ,quickTaxClass2: 'Nodokļu klase II'
    ,quickTaxClass3: 'Nodokļu klase III'
    ,quickTaxClass4: 'Nodokļu klase IV'
    ,quickTaxClass5: 'Nodokļu klase V'
    ,quickTaxClass6: 'Nodokļu klase VI'
    ,quickSingle: 'Vientuļš / bez apgādībā'
    ,quickCouple: 'Pāris / pa vienai daļai'
    ,quickMarried: 'Precējies / laulātais bez ienākumiem'
    ,quickOneChild: 'Ar vienu bērnu'
    ,quickTwoChildren: 'Ar diviem bērniem'
    ,quickNational: 'Valsts aprēķins'
    ,quickAndalusia: 'Andalūzija'
    ,quickMadrid: 'Madride'
    ,quickCatalonia: 'Katalonija'
    ,quickMainland: 'Kontinentālā daļa'
    ,quickMadeira: 'Madeira'
    ,quickAzores: 'Azoru salas'
    ,quickAverageRegional: 'Vidējais reģionālais / pašvaldības nodoklis'
    ,quickLombardy: 'Lombardija'
    ,quickLazio: 'Lacio'
    ,quickCampania: 'Kampānija'
    ,quickStandardEmployee: 'Standarta darbinieks'
    ,quick30PercentRuling: '30% režīms (atbilst prasībām)'
    ,quickEstonianMinimum: 'Standarta neapliekamais minimums'
    ,quickEstonianMinimumDisabled: 'Neapliekamais minimums netiek piemērots'
  },
  ru: {
    countryDe: 'Германия', countryFr: 'Франция', countryEs: 'Испания', countryPt: 'Португалия', countryIt: 'Италия', countryGr: 'Греция', countryNl: 'Нидерланды', countryBe: 'Бельгия',
    deEstimateNote: 'Примерная оценка на 2026 год для одинокого работника с государственным страхованием. Церковный налог и личные вычеты не учитываются.',
    frEstimateNote: 'Примерная оценка на 2026 год для материковой Франции. Семейные доли, налоговые льготы и индивидуальные различия взносов не учитываются.',
    esEstimateNote: 'Примерная оценка на 2026 год по национальным налоговым ставкам. Региональные различия, семейные обстоятельства и дополнительные выплаты не учитываются.',
    ptEstimateNote: 'Примерная оценка на 2026 год для материковой Португалии по общей системе соцстрахования. Личные вычеты не учитываются.',
    itEstimateNote: 'Примерная оценка на 2026 год для работника частного сектора. Местные налоги усреднены; личные вычеты не учитываются.',
    grEstimateNote: 'Примерная оценка на 2026 год по общей системе страхования. Личные и семейные налоговые льготы не учитываются.',
    nlEstimateNote: 'Примерная оценка на 2026 год для стандартного работника в Нидерландах. Личные налоговые льготы, пособия и индивидуальные взносы не учитываются.',
    beEstimateNote: 'Примерная оценка на 2026 год для Бельгии по общим ставкам социального страхования и подоходного налога. Муниципальный налог и индивидуальные вычеты не учитываются.'
    ,quickAverageMunicipality: 'Средняя муниципальная ставка'
    ,quickHelsinki: 'Хельсинки'
    ,quickEspoo: 'Эспоо'
    ,quickTampere: 'Тампере'
    ,quickStockholm: 'Стокгольм'
    ,quickGothenburg: 'Гётеборг'
    ,quickMalmo: 'Мальмё'
    ,quickZone1: 'Взносы работодателя — зона 1'
    ,quickZone2: 'Взносы работодателя — зона 2'
    ,quickZone3: 'Взносы работодателя — зона 3'
    ,quickZone4: 'Взносы работодателя — зона 4'
    ,quickZone5: 'Взносы работодателя — зона 5'
    ,quickTaxResident: 'Налоговый резидент'
    ,quickTaxNonResident: 'Нерезидент'
    ,quickTaxClass1: 'Налоговый класс I'
    ,quickTaxClass2: 'Налоговый класс II'
    ,quickTaxClass3: 'Налоговый класс III'
    ,quickTaxClass4: 'Налоговый класс IV'
    ,quickTaxClass5: 'Налоговый класс V'
    ,quickTaxClass6: 'Налоговый класс VI'
    ,quickSingle: 'Одинокий / без иждивенцев'
    ,quickCouple: 'Пара / по одной доле'
    ,quickMarried: 'В браке / супруг без дохода'
    ,quickOneChild: 'С одним ребёнком'
    ,quickTwoChildren: 'С двумя детьми'
    ,quickNational: 'Национальная оценка'
    ,quickAndalusia: 'Андалусия'
    ,quickMadrid: 'Мадрид'
    ,quickCatalonia: 'Каталония'
    ,quickMainland: 'Материковая часть'
    ,quickMadeira: 'Мадейра'
    ,quickAzores: 'Азорские острова'
    ,quickAverageRegional: 'Средний региональный / муниципальный налог'
    ,quickLombardy: 'Ломбардия'
    ,quickLazio: 'Лацио'
    ,quickCampania: 'Кампания'
    ,quickStandardEmployee: 'Стандартный работник'
    ,quick30PercentRuling: '30% ruling (при наличии права)'
    ,quickEstonianMinimum: 'Стандартный необлагаемый минимум'
    ,quickEstonianMinimumDisabled: 'Необлагаемый минимум не применяется'
  },
  fi: {
    countryDe: 'Saksa', countryFr: 'Ranska', countryEs: 'Espanja', countryPt: 'Portugali', countryIt: 'Italia', countryGr: 'Kreikka', countryNl: 'Alankomaat', countryBe: 'Belgia',
    deEstimateNote: 'Suuntaa-antava vuoden 2026 arvio yksin asuvalle lakisääteisesti vakuutetulle. Kirkollisveroa ja henkilökohtaisia vähennyksiä ei huomioida.',
    frEstimateNote: 'Suuntaa-antava vuoden 2026 arvio Manner-Ranskalle. Kotitalouden verotus, hyvitykset ja yksilölliset maksuerot eivät sisälly.',
    esEstimateNote: 'Suuntaa-antava vuoden 2026 arvio kansallisilla verotaulukoilla. Alueelliset erot, perhetilanne ja lisämaksut eivät sisälly.',
    ptEstimateNote: 'Suuntaa-antava vuoden 2026 arvio Manner-Portugalille yleisessä sosiaaliturvajärjestelmässä. Henkilökohtaiset vähennykset eivät sisälly.',
    itEstimateNote: 'Suuntaa-antava vuoden 2026 arvio yksityisen sektorin työntekijälle. Paikallisverot ovat keskiarvoja; henkilökohtaiset vähennykset eivät sisälly.',
    grEstimateNote: 'Suuntaa-antava vuoden 2026 arvio yleisessä vakuutusjärjestelmässä. Henkilökohtaiset ja perhekohtaiset veroedut eivät sisälly.',
    nlEstimateNote: 'Suuntaa-antava vuoden 2026 arvio tavalliselle Alankomaiden työntekijälle. Henkilökohtaisia veroetuja, tukia ja sopimuskohtaisia maksuja ei huomioida.',
    beEstimateNote: 'Suuntaa-antava vuoden 2026 arvio Belgian kansallisilla sosiaalivakuutus- ja tuloveroasteilla. Kunnallisveroja ja henkilökohtaisia vähennyksiä ei huomioida.'
  },
  sv: {
    countryDe: 'Tyskland', countryFr: 'Frankrike', countryEs: 'Spanien', countryPt: 'Portugal', countryIt: 'Italien', countryGr: 'Grekland', countryNl: 'Nederländerna', countryBe: 'Belgien',
    deEstimateNote: 'Ungefärlig uppskattning för 2026 för en ensamstående med offentlig försäkring. Kyrkoskatt och personliga avdrag ingår inte.',
    frEstimateNote: 'Ungefärlig uppskattning för 2026 för fastlandsfrankrike. Hushållsandelar, skattereduktioner och individuella avgiftsskillnader ingår inte.',
    esEstimateNote: 'Ungefärlig uppskattning för 2026 med nationella skattetabeller. Regionala skillnader, familjeförhållanden och extra utbetalningar ingår inte.',
    ptEstimateNote: 'Ungefärlig uppskattning för 2026 för Portugals fastland enligt det allmänna socialförsäkringssystemet. Personliga avdrag ingår inte.',
    itEstimateNote: 'Ungefärlig uppskattning för 2026 för en privatanställd. Lokala skatter är genomsnitt; personliga avdrag ingår inte.',
    grEstimateNote: 'Ungefärlig uppskattning för 2026 enligt det allmänna försäkringssystemet. Personliga skatteförmåner och familjeförmåner ingår inte.',
    nlEstimateNote: 'Ungefärlig uppskattning för 2026 för en vanlig nederländsk anställd. Individuella skatteavdrag, förmåner och avtalsbaserade avgifter ingår inte.',
    beEstimateNote: 'Ungefärlig uppskattning för 2026 med Belgiens nationella socialförsäkrings- och inkomstskattesatser. Kommunalskatt, förmåner och personliga avdrag ingår inte.'
  },
  no: {
    countryDe: 'Tyskland', countryFr: 'Frankrike', countryEs: 'Spania', countryPt: 'Portugal', countryIt: 'Italia', countryGr: 'Hellas', countryNl: 'Nederland', countryBe: 'Belgia',
    deEstimateNote: 'Omtrentlig 2026-beregning for en enslig med offentlig forsikring. Kirkeskatt og personlige fradrag er ikke inkludert.',
    frEstimateNote: 'Omtrentlig 2026-beregning for fastlands-Frankrike. Husholdningsandeler, skattefradrag og individuelle avgiftsforskjeller er ikke inkludert.',
    esEstimateNote: 'Omtrentlig 2026-beregning med nasjonale skattesatser. Regionale forskjeller, familiesituasjon og ekstra utbetalinger er ikke inkludert.',
    ptEstimateNote: 'Omtrentlig 2026-beregning for det portugisiske fastlandet i den generelle trygdeordningen. Personlige fradrag er ikke inkludert.',
    itEstimateNote: 'Omtrentlig 2026-beregning for en privatansatt. Lokale skatter er gjennomsnitt; personlige fradrag er ikke inkludert.',
    grEstimateNote: 'Omtrentlig 2026-beregning etter den generelle forsikringsordningen. Personlige skattefordeler og familiefradrag er ikke inkludert.',
    nlEstimateNote: 'Omtrentlig 2026-beregning for en vanlig nederlandsk arbeidstaker. Individuelle skattefradrag, ytelser og kontraktspesifikke bidrag er ikke inkludert.',
    beEstimateNote: 'Omtrentlig 2026-beregning med belgiske nasjonale satser for trygd og inntektsskatt. Kommuneskatt, ytelser og personlige fradrag er ikke inkludert.'
  },
  lt: {
    countryDe: 'Vokietija', countryFr: 'Prancūzija', countryEs: 'Ispanija', countryPt: 'Portugalija', countryIt: 'Italija', countryGr: 'Graikija', countryNl: 'Nyderlandai', countryBe: 'Belgija',
    deEstimateNote: 'Apytikslis 2026 m. įvertis vienišam darbuotojui, apdraustam valstybinėje sistemoje. Bažnyčios mokestis ir individualios lengvatos neįtrauktos.',
    frEstimateNote: 'Apytikslis 2026 m. įvertis žemyninei Prancūzijai. Šeimos mokesčių dalys, kreditai ir individualūs įmokų skirtumai neįtraukti.',
    esEstimateNote: 'Apytikslis 2026 m. įvertis pagal nacionalinius mokesčių tarifus. Regioniniai skirtumai, šeimos aplinkybės ir papildomi mokėjimai neįtraukti.',
    ptEstimateNote: 'Apytikslis 2026 m. įvertis žemyninei Portugalijai pagal bendrąjį socialinio draudimo režimą. Asmeninės lengvatos neįtrauktos.',
    itEstimateNote: 'Apytikslis 2026 m. įvertis privataus sektoriaus darbuotojui. Vietiniai mokesčiai vidutiniai; asmeninės lengvatos neįtrauktos.',
    grEstimateNote: 'Apytikslis 2026 m. įvertis pagal bendrąjį draudimo režimą. Asmeninės ir šeimos mokesčių lengvatos neįtrauktos.',
    nlEstimateNote: 'Apytikslis 2026 m. įvertis standartiniam Nyderlandų darbuotojui. Asmeniniai mokesčių kreditai, išmokos ir sutartiniai įmokų tarifai neįtraukti.',
    beEstimateNote: 'Apytikslis 2026 m. Belgijos įvertis pagal nacionalinius socialinio draudimo ir pajamų mokesčio tarifus. Savivaldybės mokestis, išmokos ir individualios lengvatos neįtraukti.'
  }
};

for (const language of Object.values(I18N)) {
  for (const [key, value] of Object.entries(I18N.en)) {
    if (typeof language[key] !== 'string' || !language[key].trim()) language[key] = value;
  }
}
for (const [language, overrides] of Object.entries(countryTranslationOverrides)) {
  Object.assign(I18N[language], overrides);
}

const existingLanguagePayrollAliases = {
  dePension: 'empSocial',
  deUnemployment: 'empUnemployment',
  deHealth: 'empSocial',
  deCare: 'empSocial',
  deIncomeTax: 'incomeTax',
  deEmployerContributions: 'employerSocial',
  frEmployeeSocial: 'empSocial',
  frIncomeTax: 'incomeTax',
  frEmployerSocial: 'employerSocial',
  frDeductions: 'allowance',
  esEmployeeSocial: 'empSocial',
  esIncomeTax: 'incomeTax',
  esEmployerSocial: 'employerSocial',
  esDeductions: 'nonTaxMin',
  ptEmployeeSocial: 'empSocial',
  ptIncomeTax: 'incomeTax',
  ptEmployerSocial: 'employerSocial',
  itEmployeeSocial: 'empSocial',
  itIncomeTax: 'incomeTax',
  itLocalTax: 'incomeTax',
  itEmployerSocial: 'employerSocial',
  grEmployeeSocial: 'empSocial',
  grIncomeTax: 'incomeTax',
  grEmployerSocial: 'employerSocial',
  grDeductions: 'allowance',
  nlEmployeeSocial: 'empSocial',
  nlIncomeTax: 'incomeTax',
  nlEmployerSocial: 'employerSocial',
  nlDeductions: 'allowance',
  beEmployeeSocial: 'empSocial',
  beIncomeTax: 'incomeTax',
  beEmployerSocial: 'employerSocial',
  beDeductions: 'nonTaxMin',
  settingDeIncomeTaxAllowance: 'settingEeNonTaxMinMax',
  settingDePensionRate: 'settingEeEmpUnemployment',
  settingDeHealthRate: 'settingEeEmpUnemployment',
  settingDeCareRate: 'settingEeEmpUnemployment',
  settingDeEmployerRate: 'settingEeEmployerSocialTax',
  settingFrEmployeeSocial: 'settingEeEmpUnemployment',
  settingFrEmployerSocial: 'settingEeEmployerSocialTax',
  settingFrAllowanceRate: 'settingEeNonTaxMinMax',
  settingFrAllowanceCap: 'settingEeNonTaxMinMax',
  settingEsEmployeeSocial: 'settingEeEmpUnemployment',
  settingEsEmployerSocial: 'settingEeEmployerSocialTax',
  settingEsContributionCap: 'settingEeNonTaxMinMax',
  settingEsPersonalAllowance: 'settingEeNonTaxMinMax',
  settingPtEmployeeSocial: 'settingEeEmpUnemployment',
  settingPtEmployerSocial: 'settingEeEmployerSocialTax',
  settingItEmployeeSocial: 'settingEeEmpUnemployment',
  settingItEmployerSocial: 'settingEeEmployerSocialTax',
  settingItLocalTax: 'settingEeIncomeTax',
  settingGrEmployeeSocial: 'settingEeEmpUnemployment',
  settingGrEmployerSocial: 'settingEeEmployerSocialTax',
  settingGrContributionCap: 'settingEeNonTaxMinMax',
  settingGrTaxCredit: 'settingEeNonTaxMinMax',
  settingNlEmployeeSocial: 'settingEeEmpUnemployment',
  settingNlEmployerSocial: 'settingEeEmployerSocialTax',
  settingNlIncomeTaxAllowance: 'settingEeNonTaxMinMax',
  settingNlTaxCredit: 'settingEeNonTaxMinMax',
  settingBeEmployeeSocial: 'settingEeEmpUnemployment',
  settingBeEmployerSocial: 'settingEeEmployerSocialTax',
  settingBePersonalAllowance: 'settingEeNonTaxMinMax'
};

for (const language of ['lv', 'ru', 'fi', 'sv', 'no', 'lt']) {
  for (const [key, sourceKey] of Object.entries(existingLanguagePayrollAliases)) {
    if (I18N[language][sourceKey]) I18N[language][key] = I18N[language][sourceKey];
  }
}
