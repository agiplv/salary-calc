const countryTranslationOverrides = {
  lv: {
    countryDe: 'Vācija', countryFr: 'Francija', countryEs: 'Spānija', countryPt: 'Portugāle', countryIt: 'Itālija', countryGr: 'Grieķija', countryNl: 'Nīderlande', countryBe: 'Beļģija',
    deEstimateNote: 'Aptuvens 2026. gada aprēķins vientuļai personai ar valsts apdrošināšanu. Baznīcas nodokļa un aprūpes apdrošināšanas ģimenes statusa opcijas ir vienkāršotas; pilna nodokļu klases un individuālie atvieglojumi nav modelēti.',
    frEstimateNote: 'Aptuvens 2026. gada aprēķins Francijas kontinentālajai daļai. Ģimenes profils pieņem, ka norādītā alga ir vienīgie mājsaimniecības ienākumi; laulātā atsevišķie ienākumi un individuālās nodokļu atlaides netiek modelētas.',
    esEstimateNote: 'Aptuvens 2026. gada aprēķins, izmantojot valsts nodokļu likmes. Reģionālās atšķirības, ģimenes apstākļi un papildu maksājumi nav iekļauti.',
    ptEstimateNote: 'Aptuvens 2026. gada aprēķins darbiniekam vispārējā sociālās apdrošināšanas režīmā. Nerezidenta opcija piemēro vienkāršotu 25% ienākuma nodokļa likmi; personīgie atvieglojumi un reģionālās atšķirības nav modelētas.',
    itEstimateNote: 'Aptuvens 2026. gada aprēķins privātā sektora darbiniekam. Vietējie nodokļi ir vidējie; personīgie atvieglojumi nav iekļauti.',
    grEstimateNote: 'Aptuvens 2026. gada aprēķins vispārējā apdrošināšanas režīmā. Personīgie un ģimenes nodokļu atvieglojumi nav iekļauti.',
    nlEstimateNote: 'Aptuvens 2026. gada Nīderlandes aprēķins. 30% režīma opcija ir paredzēta tikai atbilstošiem darbiniekiem un ietver algas minimumu un gada ierobežojumu; individuālie atvieglojumi nav modelēti.',
    beEstimateNote: 'Aptuvens 2026. gada Beļģijas aprēķins, izmantojot valsts sociālās apdrošināšanas likmes un ienākuma nodokli. Pašvaldības nodoklis, pabalsti un personīgie atskaitījumi nav iekļauti.',
    quickEeBasicExemption: 'Piemērot ikmēneša pamata neapliekamo minimumu',
    quickLtPensionPillar: 'Lietuvas otrā pensiju līmeņa uzkrājums',
    quickPensionPillarOff: 'Neveikt iemaksas',
    quickPensionPillarOn: 'Iemaksāt 3% no bruto algas',
    quickSeChurchMembership: 'Dalība Zviedrijas baznīcā',
    quickNotChurchMember: 'Nav dalībnieks',
    quickChurchMemberAverage: 'Dalībnieks (2026. gada vidējā likme)',
    quickDeChurchTax: 'Baznīcas nodoklis (darba vietas pavalsts)',
    quickNoChurchTax: 'Bez baznīcas nodokļa',
    quickChurchTax8: '8% no ienākuma nodokļa',
    quickChurchTax9: '9% no ienākuma nodokļa',
    quickDeCareInsurance: 'Ilgtermiņa aprūpes apdrošināšana',
    quickHasChild: 'Ir bērns',
    quickChildlessOver23: 'Bez bērniem, no 23 gadu vecuma',
    quickFrTaxHousehold: 'Francijas nodokļu mājsaimniecība (vienas algas aplēse)',
    quickSingleNoChildren: 'Vientuļš, bez bērniem',
    quickCoupleNoChildren: 'Precēts pāris, bez bērniem',
    quickCoupleOneChild: 'Pārim ir viens bērns',
    quickCoupleTwoChildren: 'Pārim ir divi bērni',
    quickEsDependentChildren: 'Apgādājamie bērni, kas atbilst nosacījumiem',
    quickNoDependentChildren: 'Nav apgādājamu bērnu',
    quickOneDependentChild: '1 apgādājams bērns',
    quickTwoDependentChildren: '2 apgādājami bērni',
    quickThreeOrMoreDependentChildren: '3 vai vairāk apgādājamu bērnu',
    quickPtTaxResidence: 'Portugāles nodokļu statuss',
    quickResidentProgressive: 'Rezidents (progresīvās likmes)',
    quickNonResidentFlat: 'Nerezidents (vienota 25% likme)',
    quickItRegion: 'Reģionālā ienākuma nodokļa aplēse',
    quickNationalRate: 'Valsts pamatlikme',
    quickGrDependentChildren: 'Apgādājamie bērni nodokļa atlaidei',
    quickThreeDependentChildren: '3 apgādājami bērni',
    quickFourDependentChildren: '4 apgādājami bērni',
    quickFivePlusDependentChildren: '5 vai vairāk apgādājamu bērnu',
    quickBeDependentChildren: 'Apgādājamie bērni',
    quickCareOneChild: '1 bērns līdz 25 gadu vecumam',
    quickCareTwoChildren: '2 bērni līdz 25 gadu vecumam',
    quickCareThreeChildren: '3 bērni līdz 25 gadu vecumam',
    quickCareFourChildren: '4 bērni līdz 25 gadu vecumam',
    quickCareFivePlusChildren: '5 vai vairāk bērnu līdz 25 gadu vecumam',
    quickNlExpatRegime: 'Nīderlandes ekspatriantu nodokļu režīms',
    quickNotEligibleRuling: 'Nav tiesību uz 30% režīmu',
    quick30PercentRulingUnder30: '30% režīms (atbilstoša maģistra grāds, līdz 30 gadiem)',
    quickFourPlusDependentChildren: '4 vai vairāk apgādājamu bērnu',
    ltPensionPillar: 'Iemaksa otrajā pensiju līmenī',
    seChurchFee: 'Zviedrijas baznīcas nodeva (vidējā)',
    deChurchTax: 'Baznīcas nodoklis',
    itRegionalTax: 'Reģionālais ienākuma nodoklis (aplēse)',
    beDependentChildrenAllowance: 'Neapliekamā summa par apgādājamiem bērniem'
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
    ,quickZone4a: 'Darba devēja iemaksu 4a zona'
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
    ,quickEstonianPensionAgeMinimum: 'Pamata neapliekamais minimums pensijas vecumā (776 €/mēn.)'
    ,quickEstonianMinimumDisabled: 'Neapliekamais minimums netiek piemērots'
  },
  ru: {
    countryDe: 'Германия', countryFr: 'Франция', countryEs: 'Испания', countryPt: 'Португалия', countryIt: 'Италия', countryGr: 'Греция', countryNl: 'Нидерланды', countryBe: 'Бельгия',
    deEstimateNote: 'Примерная оценка на 2026 год для одинокого работника с государственным страхованием. Церковный налог и семейный статус для страхования по уходу можно выбрать; полный расчёт налогового класса и личные вычеты не моделируются.',
    frEstimateNote: 'Примерная оценка на 2026 год для материковой Франции. Семейный профиль предполагает, что указанная зарплата — единственный доход семьи; отдельный доход супруга и индивидуальные льготы не моделируются.',
    esEstimateNote: 'Примерная оценка на 2026 год по национальным налоговым ставкам. Региональные различия, семейные обстоятельства и дополнительные выплаты не учитываются.',
    ptEstimateNote: 'Примерная оценка на 2026 год для работника по общей системе соцстрахования. Для нерезидента применяется упрощённая единая ставка подоходного налога 25%; личные вычеты и региональные различия не моделируются.',
    itEstimateNote: 'Примерная оценка на 2026 год для работника частного сектора. Местные налоги усреднены; личные вычеты не учитываются.',
    grEstimateNote: 'Примерная оценка на 2026 год по общей системе страхования. Личные и семейные налоговые льготы не учитываются.',
    nlEstimateNote: 'Примерная оценка на 2026 год для Нидерландов. Опция 30% ruling рассчитана только на имеющих право работников и учитывает порог зарплаты и годовой лимит; личные льготы не моделируются.',
    beEstimateNote: 'Примерная оценка на 2026 год для Бельгии по общим ставкам социального страхования и подоходного налога. Муниципальный налог и индивидуальные вычеты не учитываются.',
    quickEeBasicExemption: 'Применять ежемесячный необлагаемый минимум',
    quickLtPensionPillar: 'Накопления во второй пенсионной ступени Литвы',
    quickPensionPillarOff: 'Не делать взносы',
    quickPensionPillarOn: 'Отчислять 3% от зарплаты брутто',
    quickSeChurchMembership: 'Членство в Церкви Швеции',
    quickNotChurchMember: 'Не состою',
    quickChurchMemberAverage: 'Состою (средняя ставка 2026 года)',
    quickDeChurchTax: 'Церковный налог (земля по месту работы)',
    quickNoChurchTax: 'Без церковного налога',
    quickChurchTax8: '8% от подоходного налога',
    quickChurchTax9: '9% от подоходного налога',
    quickDeCareInsurance: 'Страхование по уходу',
    quickHasChild: 'Есть ребёнок',
    quickChildlessOver23: 'Без детей, возраст 23 года и старше',
    quickFrTaxHousehold: 'Налоговая семья Франции (оценка по одной зарплате)',
    quickSingleNoChildren: 'Одинокий, без детей',
    quickCoupleNoChildren: 'Супруги / партнёры, без детей',
    quickCoupleOneChild: 'Пара с одним ребёнком',
    quickCoupleTwoChildren: 'Пара с двумя детьми',
    quickEsDependentChildren: 'Дети на иждивении, отвечающие условиям',
    quickNoDependentChildren: 'Нет детей на иждивении',
    quickOneDependentChild: '1 ребёнок на иждивении',
    quickTwoDependentChildren: '2 ребёнка на иждивении',
    quickThreeOrMoreDependentChildren: '3 и более детей на иждивении',
    quickPtTaxResidence: 'Налоговый статус в Португалии',
    quickResidentProgressive: 'Резидент (прогрессивные ставки)',
    quickNonResidentFlat: 'Нерезидент (единая ставка 25%)',
    quickItRegion: 'Оценка регионального подоходного налога',
    quickNationalRate: 'Базовая национальная ставка',
    quickGrDependentChildren: 'Дети на иждивении для налоговой скидки',
    quickThreeDependentChildren: '3 ребёнка на иждивении',
    quickFourDependentChildren: '4 ребёнка на иждивении',
    quickFivePlusDependentChildren: '5 и более детей на иждивении',
    quickBeDependentChildren: 'Дети на иждивении',
    ltPensionPillar: 'Взнос во вторую пенсионную ступень',
    seChurchFee: 'Взнос в Церковь Швеции (средний)',
    deChurchTax: 'Церковный налог',
    itRegionalTax: 'Региональный подоходный налог (оценка)',
    beDependentChildrenAllowance: 'Необлагаемая сумма на детей на иждивении',
    quickCareOneChild: '1 ребёнок младше 25 лет',
    quickCareTwoChildren: '2 ребёнка младше 25 лет',
    quickCareThreeChildren: '3 ребёнка младше 25 лет',
    quickCareFourChildren: '4 ребёнка младше 25 лет',
    quickCareFivePlusChildren: '5 и более детей младше 25 лет',
    quickNlExpatRegime: 'Налоговый режим экспатов в Нидерландах',
    quickNotEligibleRuling: 'Нет права на 30% ruling',
    quick30PercentRulingUnder30: '30% ruling (подходящая степень магистра, до 30 лет)',
    quickFourPlusDependentChildren: '4 и более детей на иждивении'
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
    ,quickZone4a: 'Взносы работодателя — зона 4a'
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
    ,quickEstonianPensionAgeMinimum: 'Необлагаемый минимум пенсионного возраста (776 €/мес.)'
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
