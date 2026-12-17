import type { GuideLang, GuideSlug } from "@/content/korea-guides";

/**
 * Copy for the interactive "explainer" shown under the hero of each guide page
 * (VIN anatomy, plate + timeline, claim + severity ladder, mileage chart, decision gate).
 * Numbers, plates and VINs are illustrative; the pages say so in their captions.
 */

export type GuideHead = { kicker: string; title: string; sub: string; caption?: string };

export const VIN_SAMPLE = "KMHD35LH5GU123456";
/** 1-based, inclusive character ranges of the sample VIN. */
export const VIN_RANGES: ReadonlyArray<[number, number]> = [
  [1, 3],
  [4, 8],
  [9, 9],
  [10, 10],
  [11, 11],
  [12, 17],
];

export type GuideVisualCopy = {
  head: Record<GuideSlug, GuideHead>;
  vin: {
    chars: string;
    why: string;
    segs: { t: string; b: string; w: string }[];
  };
  history: {
    plateH: string;
    plateTabs: { id: "private" | "rental" | "commercial"; label: string; letter: string; note: string }[];
    parts: { k: string; t: string; b: string }[];
    lineH: string;
    events: { when: string; t: string; d: string; tone?: "warn" | "red" | "end" }[];
  };
  accident: {
    cardH: string;
    cardKr: string;
    fields: { date: string; parts: string; own: string; other: string };
    values: { date: string; parts: string; own: string; ownUsd: string; other: string; tag: string };
    legend: { t: string; d: string }[];
    ladderH: string;
    levels: { t: string; e: string; p: string }[];
  };
  mileage: {
    units: string;
    km: string;
    mi: string;
    readings: { source: string; year: number }[];
    pace: string;
    back: string;
    rule: string;
    tableSource: string;
    tableYear: string;
    chartLabel: string;
  };
  imp: {
    gate: string;
    steps: { t: string; d: string }[];
  };
};

const en: GuideVisualCopy = {
  head: {
    "korean-vin-check": {
      kicker: "Anatomy of a Korean VIN",
      title: "Seventeen characters, six jobs",
      sub: "Tap a block to see what it says about the car, and what to question when it does not add up.",
      caption: "Example VIN for illustration. It is not a real car.",
    },
    "korea-car-history": {
      kicker: "Life of a Korean car",
      title: "Read the plate, then the timeline",
      sub: "A Korean plate carries the car’s job in a single letter. Every change of letter, owner or insurer lands in the file in date order.",
      caption: "Plate and timeline are illustrative, not a real car.",
    },
    "korean-accident-history": {
      kicker: "Anatomy of a claim",
      title: "One claim row, five levels of damage",
      sub: "Korean insurers log each claim with the panels touched and the won paid. Learn to read the row, then rank it.",
      caption: "Claim shown for illustration. Amounts converted at roughly ₩1,370 to the dollar.",
    },
    "korean-mileage-check": {
      kicker: "Mileage, cross-checked",
      title: "Odometers lie. Dates do not.",
      sub: "Korean inspections, insurance claims and service visits each write down the odometer. Line them up and a rollback shows itself.",
      caption: "Readings are illustrative. A real report lists every source we find.",
    },
  },
  vin: {
    chars: "Characters",
    why: "Why it matters",
    segs: [
      {
        t: "Maker and country",
        b: "The first letter is the country: K is Korea. KMH is a Hyundai, KMT a Genesis, KNA and KND are Kia.",
        w: "A Hyundai advert whose VIN starts with something else needs an explanation.",
      },
      {
        t: "Model, body, engine",
        b: "The maker’s own code for trim, body style and engine. It separates a 1.6 petrol from a 2.0 LPi under the same badge.",
        w: "If the trim in the advert is not the trim in the code, ask why.",
      },
      {
        t: "Check digit",
        b: "Position nine is a sum over the other characters. US VINs must pass it; Korean-market cars often do not, so a failed check is a hint, not a verdict.",
        w: "If it fails, read the VIN off the car again before you pay for anything.",
      },
      {
        t: "Model year",
        b: "G means 2016. Letters run A to Y, skip I, O, Q, U, Z and 0, and start over every thirty years.",
        w: "A 2016 letter on a car sold as a 2019 is the cheapest red flag you will ever find.",
      },
      {
        t: "Assembly plant",
        b: "The meaning is the maker’s own. For Hyundai, U is Ulsan, the largest car plant in the world.",
        w: "Useful for spotting a car sold as Korean-built that was not.",
      },
      {
        t: "Serial number",
        b: "Six digits that belong to this car alone. Every Korean insurance and registration record is stored against them.",
        w: "Two cars with one serial means a cloned VIN. Always match it to the metal.",
      },
    ],
  },
  history: {
    plateH: "Decode a plate",
    plateTabs: [
      { id: "private", label: "Private", letter: "가", note: "Letters such as 가, 나, 거, 서, 고 and 조 are ordinary private cars." },
      { id: "rental", label: "Rental", letter: "허", note: "하, 허 and 호 are rental plates. Many different drivers have had the wheel, so look harder at the cabin and the odometer." },
      { id: "commercial", label: "Taxi and business", letter: "바", note: "바, 사, 아 and 자 are taxis and other commercial use, 배 is delivery. These cars cover huge distances." },
    ],
    parts: [
      { k: "123", t: "Vehicle class", b: "01–69 cars, 70–79 vans, 80–97 trucks, 98–99 special vehicles." },
      { k: "가", t: "Use", b: "Changes when a car moves from private to rental or business use. That is a plate swap, and the file records it." },
      { k: "4567", t: "Serial", b: "Four digits. On their own they say little: plates get re-issued and replaced, so the VIN is what we search with." },
    ],
    lineH: "The same car, in date order",
    events: [
      { when: "Mar 2018", t: "First registration", d: "Private plate, first owner." },
      { when: "Sep 2019", t: "Owner change", d: "Second owner after 18 months." },
      { when: "Jan 2020", t: "Plate changed to rental", d: "Letter 허: now a rental fleet car.", tone: "warn" },
      { when: "Jul 2021", t: "Insurance claim", d: "Rear bumper repaint, own-car damage.", tone: "red" },
      { when: "Feb 2025", t: "Export deregistration", d: "Left Korea. The file stops here.", tone: "end" },
    ],
  },
  accident: {
    cardH: "Insurance claim",
    cardKr: "보험 사고 이력",
    fields: { date: "Date of loss", parts: "Panels touched", own: "Own-car damage", other: "Damage to other cars" },
    values: {
      date: "14 Mar 2021",
      parts: "Front bumper, hood, left headlamp",
      own: "₩3,420,000",
      ownUsd: "≈ $2,500",
      other: "₩0",
      tag: "Paint and panel work, no structure",
    },
    legend: [
      { t: "The date", d: "Compare it with owner changes. A claim just before a sale is worth a question." },
      { t: "The panels", d: "Bumper and hood are bolt-on parts. Pillars and rails are the car’s skeleton." },
      { t: "The won", d: "The bill is not the damage, but a big number on a cheap car says a lot." },
      { t: "Two lines", d: "Own-car damage and damage to others are separate. A car that hit someone is not the story of a car that was hit." },
    ],
    ladderH: "How serious? Five levels",
    levels: [
      { t: "Cosmetic", e: "Paint, bumper cover, mirror", p: "Barely moves the price" },
      { t: "Panel swap", e: "Door, fender or hood replaced", p: "Ask for photos of the repair" },
      { t: "Structural", e: "Pillar, rail, floor or roof touched", p: "Negotiate hard or walk away" },
      { t: "Airbag fired", e: "At least one airbag deployed", p: "Check the system was replaced" },
      { t: "Total loss or flood", e: "Written off, or water damage", p: "Rarely worth the risk" },
    ],
  },
  mileage: {
    units: "Units",
    km: "km",
    mi: "mi",
    readings: [
      { source: "Registered", year: 2016 },
      { source: "Inspection", year: 2017 },
      { source: "Service", year: 2018 },
      { source: "Insurance claim", year: 2019 },
      { source: "Advert", year: 2025 },
    ],
    pace: "Pace until the claim",
    back: "The odometer went backwards",
    rule: "Any reading lower than an earlier one is a rollback, whatever the dashboard shows today.",
    tableSource: "Source",
    tableYear: "Year",
    chartLabel: "Odometer readings by year. The line rises to the insurance claim, then drops in the advert.",
  },
  imp: {
    gate: "The gate",
    steps: [
      { t: "Copy the VIN", d: "From the advert’s spec block or, better, from the car." },
      { t: "Read the Korean file", d: "Claims, plates, owners and odometer readings in one report." },
      { t: "Decide", d: "Structural claim, rental past or a rollback? Walk away or renegotiate." },
      { t: "Pay the deposit", d: "Only now does money leave your account." },
    ],
  },
};

const ru: GuideVisualCopy = {
  head: {
    "korean-vin-check": {
      kicker: "Устройство корейского VIN",
      title: "Семнадцать знаков, шесть задач",
      sub: "Нажимайте на блоки: что каждый из них говорит об автомобиле и о чём спрашивать продавца, если что-то не сходится.",
      caption: "VIN приведён для примера и не принадлежит реальной машине.",
    },
    "korea-car-history": {
      kicker: "Жизнь корейского автомобиля",
      title: "Сначала номер, потом хронология",
      sub: "Корейский номер одной буквой показывает, как использовалась машина. Каждая смена буквы, владельца или страховщика попадает в историю по датам.",
      caption: "Номер и хронология показаны для примера и не относятся к реальной машине.",
    },
    "korean-accident-history": {
      kicker: "Разбор страхового случая",
      title: "Одна строка о случае и пять уровней ущерба",
      sub: "Корейские страховые фиксируют каждый случай: какие детали затронуты и сколько вон выплачено. Научитесь читать строку, а затем оценивать её серьёзность.",
      caption: "Случай приведён для примера. Суммы пересчитаны по курсу около 1 370 вон за доллар.",
    },
    "korean-mileage-check": {
      kicker: "Пробег, сверенный по источникам",
      title: "Одометры врут, даты — нет",
      sub: "Корейский техосмотр, страховые случаи и сервисные визиты фиксируют показания одометра. Выстройте их в ряд, и скрутка проявится сама.",
      caption: "Показания приведены для примера. В настоящем отчёте перечислены все найденные источники.",
    },
  },
  vin: {
    chars: "Знаки",
    why: "Зачем это знать",
    segs: [
      {
        t: "Производитель и страна",
        b: "Первая буква — страна: K значит Корея. KMH — Hyundai, KMT — Genesis, KNA и KND — Kia.",
        w: "Если в объявлении Hyundai, а VIN начинается иначе, продавец должен объяснить почему.",
      },
      {
        t: "Модель, кузов, двигатель",
        b: "Внутренний код производителя: комплектация, тип кузова, двигатель. Он отличает бензиновую 1.6 от газовой 2.0 LPi под одним шильдиком.",
        w: "Если комплектация в объявлении не совпадает с кодом, спросите, почему.",
      },
      {
        t: "Контрольная цифра",
        b: "Девятый знак — контрольная сумма по остальным. VIN для США обязан её проходить, у корейских машин она часто не сходится, так что это намёк, а не приговор.",
        w: "Не сошлась — перечитайте VIN прямо на автомобиле, прежде чем что-либо оплачивать.",
      },
      {
        t: "Модельный год",
        b: "G — это 2016 год. Буквы идут от A до Y, пропуская I, O, Q, U, Z и цифру 0, и повторяются каждые тридцать лет.",
        w: "Буква 2016 года на машине, проданной как 2019-я, — самый дешёвый тревожный сигнал из всех возможных.",
      },
      {
        t: "Завод-изготовитель",
        b: "Значение у каждого производителя своё. У Hyundai U — Ульсан, крупнейший в мире автомобильный завод.",
        w: "Помогает заметить машину, которую выдают за корейскую сборку, а это не так.",
      },
      {
        t: "Серийный номер",
        b: "Шесть цифр, принадлежащих только этому автомобилю. Под ними хранятся все корейские страховые и регистрационные записи.",
        w: "Два автомобиля с одним номером — клонированный VIN. Всегда сверяйте его с металлом на самой машине.",
      },
    ],
  },
  history: {
    plateH: "Как читать номер",
    plateTabs: [
      { id: "private", label: "Частный", letter: "가", note: "Буквы вроде 가, 나, 거, 서, 고 и 조 — обычные личные автомобили." },
      { id: "rental", label: "Прокат", letter: "허", note: "하, 허 и 호 — прокатные номера. За рулём побывало много людей, поэтому салон и одометр стоит проверить особенно внимательно." },
      { id: "commercial", label: "Такси и бизнес", letter: "바", note: "바, 사, 아 и 자 — такси и другой коммерческий транспорт, 배 — доставка. Такие машины проезжают огромные расстояния." },
    ],
    parts: [
      { k: "123", t: "Класс машины", b: "01–69 легковые, 70–79 микроавтобусы и вэны, 80–97 грузовые, 98–99 спецтехника." },
      { k: "가", t: "Назначение", b: "Меняется, когда машина переходит из частной в прокат или в бизнес. Это замена номера, и она остаётся в истории." },
      { k: "4567", t: "Порядковый номер", b: "Четыре цифры. Сами по себе почти ничего не говорят: номера выдают заново и заменяют, поэтому ищем мы по VIN." },
    ],
    lineH: "Тот же автомобиль по датам",
    events: [
      { when: "март 2018", t: "Первая регистрация", d: "Частный номер, первый владелец." },
      { when: "сент. 2019", t: "Смена владельца", d: "Второй владелец через 18 месяцев." },
      { when: "янв. 2020", t: "Номер сменён на прокатный", d: "Буква 허: теперь машина прокатного парка.", tone: "warn" },
      { when: "июль 2021", t: "Страховой случай", d: "Покраска заднего бампера, ущерб своей машине.", tone: "red" },
      { when: "февр. 2025", t: "Снятие с учёта на экспорт", d: "Машина покинула Корею, запись на этом заканчивается.", tone: "end" },
    ],
  },
  accident: {
    cardH: "Страховой случай",
    cardKr: "보험 사고 이력",
    fields: { date: "Дата происшествия", parts: "Затронутые детали", own: "Ущерб своей машине", other: "Ущерб чужим машинам" },
    values: {
      date: "14.03.2021",
      parts: "Передний бампер, капот, левая фара",
      own: "₩3 420 000",
      ownUsd: "≈ $2 500",
      other: "₩0",
      tag: "Покраска и кузовные детали, силовая часть цела",
    },
    legend: [
      { t: "Дата", d: "Сверьте её со сменой владельцев. Случай прямо перед продажей — повод задать вопрос." },
      { t: "Детали", d: "Бампер и капот — съёмные. Стойки и лонжероны — скелет автомобиля." },
      { t: "Вон", d: "Счёт не равен ущербу, но крупная сумма на недорогой машине говорит о многом." },
      { t: "Две строки", d: "Ущерб своей машине и чужим — отдельные записи. Машина, которая сама въехала в другую, и машина, в которую въехали, — разные истории." },
    ],
    ladderH: "Насколько серьёзно: пять уровней",
    levels: [
      { t: "Косметика", e: "Покраска, накладка бампера, зеркало", p: "Почти не влияет на цену" },
      { t: "Замена деталей", e: "Дверь, крыло или капот заменены", p: "Попросите фото ремонта" },
      { t: "Силовая структура", e: "Затронуты стойка, лонжерон, пол или крыша", p: "Торгуйтесь жёстко или откажитесь" },
      { t: "Сработали подушки", e: "Раскрылась хотя бы одна подушка", p: "Убедитесь, что систему заменили" },
      { t: "Полная гибель или вода", e: "Списана или была затоплена", p: "Редко стоит риска" },
    ],
  },
  mileage: {
    units: "Единицы",
    km: "км",
    mi: "миль",
    readings: [
      { source: "Регистрация", year: 2016 },
      { source: "Техосмотр", year: 2017 },
      { source: "Сервис", year: 2018 },
      { source: "Страховой случай", year: 2019 },
      { source: "Объявление", year: 2025 },
    ],
    pace: "Темп до страхового случая",
    back: "Одометр пошёл назад",
    rule: "Любое показание ниже предыдущего — это скрутка, что бы ни показывала панель сегодня.",
    tableSource: "Источник",
    tableYear: "Год",
    chartLabel: "Показания одометра по годам. Линия растёт до страхового случая, а в объявлении падает.",
  },
  imp: {
    gate: "Шлагбаум",
    steps: [
      { t: "Скопируйте VIN", d: "Из характеристик в объявлении или, лучше, с самой машины." },
      { t: "Прочтите корейскую историю", d: "Страховые случаи, номера, владельцы и пробег в одном отчёте." },
      { t: "Решите", d: "Силовой ремонт, прокатное прошлое или скрутка? Откажитесь или пересмотрите цену." },
      { t: "Внесите задаток", d: "И только теперь деньги уходят с вашего счёта." },
    ],
  },
};

const ar: GuideVisualCopy = {
  head: {
    "korean-vin-check": {
      kicker: "تشريح رقم VIN الكوري",
      title: "سبعة عشر رمزًا وست وظائف",
      sub: "اضغط على أي مقطع لتعرف ماذا يقول عن السيارة، وما الذي تسأل عنه إذا لم تتطابق المعلومات.",
      caption: "رقم VIN للتوضيح فقط وليس لسيارة حقيقية.",
    },
    "korea-car-history": {
      kicker: "حياة سيارة كورية",
      title: "اقرأ اللوحة ثم الخط الزمني",
      sub: "تحمل اللوحة الكورية وظيفة السيارة في حرف واحد. وكل تغيّر في الحرف أو المالك أو شركة التأمين يُسجَّل في الملف بحسب التاريخ.",
      caption: "اللوحة والخط الزمني للتوضيح فقط ولا يخصّان سيارة حقيقية.",
    },
    "korean-accident-history": {
      kicker: "تشريح مطالبة تأمينية",
      title: "سطر مطالبة واحد وخمسة مستويات من الضرر",
      sub: "تسجّل شركات التأمين الكورية كل مطالبة مع الأجزاء المتضررة والمبلغ المدفوع بالوون. تعلّم قراءة السطر ثم صنّف خطورته.",
      caption: "المطالبة للتوضيح فقط، والمبالغ محوّلة بسعر نحو 1,370 وون للدولار.",
    },
    "korean-mileage-check": {
      kicker: "العدّاد مُدقَّقًا من عدة مصادر",
      title: "العدّادات تكذب والتواريخ لا تكذب",
      sub: "الفحص الدوري ومطالبات التأمين وزيارات الصيانة في كوريا تدوّن كلها قراءة العدّاد. رتّبها زمنيًا فيظهر التلاعب بنفسه.",
      caption: "القراءات للتوضيح فقط، والتقرير الحقيقي يعرض كل مصدر نجده.",
    },
  },
  vin: {
    chars: "الرموز",
    why: "لماذا يهم",
    segs: [
      {
        t: "الشركة والبلد",
        b: "الحرف الأول يدل على البلد: K تعني كوريا. KMH هيونداي، وKMT جينيسيس، وKNA وKND كيا.",
        w: "إذا كان الإعلان لسيارة هيونداي ويبدأ الـVIN بغير ذلك، فعلى البائع أن يشرح السبب.",
      },
      {
        t: "الطراز والهيكل والمحرّك",
        b: "رمز تضعه الشركة للفئة وشكل الهيكل والمحرّك. به تميّز بين 1.6 بنزين و2.0 LPi تحت الشعار نفسه.",
        w: "إذا اختلفت الفئة في الإعلان عن الفئة في الرمز، فاسأل عن السبب.",
      },
      {
        t: "رقم التحقق",
        b: "الخانة التاسعة ناتجة عن عملية حسابية على بقية الرموز. يجب أن تجتازها أرقام VIN الأمريكية، أما السيارات المخصصة للسوق الكوري فكثيرًا ما لا تجتازها، فالفشل تلميح وليس حكمًا.",
        w: "إن فشل التحقق فأعد قراءة الـVIN من السيارة نفسها قبل أن تدفع أي مبلغ.",
      },
      {
        t: "سنة الطراز",
        b: "الحرف G يعني 2016. تمتد الحروف من A إلى Y وتتخطى I وO وQ وU وZ والصفر، ثم تتكرر كل ثلاثين سنة.",
        w: "حرف 2016 على سيارة تُباع على أنها 2019 هو أرخص إنذار ستجده.",
      },
      {
        t: "مصنع التجميع",
        b: "معنى الحرف تحدده كل شركة بنفسها. عند هيونداي U هو أولسان، أكبر مصنع سيارات في العالم.",
        w: "يفيد في كشف سيارة تُباع على أنها مصنوعة في كوريا وهي ليست كذلك.",
      },
      {
        t: "الرقم التسلسلي",
        b: "ستة أرقام تخص هذه السيارة وحدها. تُحفظ عليها كل السجلات الكورية للتأمين والتسجيل.",
        w: "سيارتان بالرقم التسلسلي نفسه تعني VIN مستنسخًا. طابقه دائمًا مع الرقم المنقوش على السيارة.",
      },
    ],
  },
  history: {
    plateH: "كيف تقرأ اللوحة",
    plateTabs: [
      { id: "private", label: "خاصة", letter: "가", note: "حروف مثل 가 و나 و거 و서 و고 و조 تعني سيارات خاصة عادية." },
      { id: "rental", label: "تأجير", letter: "허", note: "الأحرف 하 و허 و호 للوحات التأجير. جلس خلف المقود سائقون كثيرون، فدقّق في المقصورة وفي العدّاد." },
      { id: "commercial", label: "تاكسي وأعمال", letter: "바", note: "الأحرف 바 و사 و아 و자 للتاكسي والاستخدام التجاري، و배 للتوصيل. هذه السيارات تقطع مسافات هائلة." },
    ],
    parts: [
      { k: "123", t: "فئة المركبة", b: "01–69 سيارات ركاب، 70–79 حافلات صغيرة، 80–97 شاحنات، 98–99 مركبات خاصة." },
      { k: "가", t: "الاستخدام", b: "يتغيّر عندما تنتقل السيارة من الاستخدام الخاص إلى التأجير أو العمل. وهذا استبدال للوحة يُسجَّل في الملف." },
      { k: "4567", t: "الرقم المتسلسل", b: "أربعة أرقام. وحدها لا تقول الكثير: تُعاد اللوحات وتُستبدل، لذلك نبحث برقم VIN." },
    ],
    lineH: "السيارة نفسها بترتيب التاريخ",
    events: [
      { when: "مارس 2018", t: "التسجيل الأول", d: "لوحة خاصة والمالك الأول." },
      { when: "سبتمبر 2019", t: "تغيّر المالك", d: "المالك الثاني بعد 18 شهرًا." },
      { when: "يناير 2020", t: "تحويل اللوحة إلى تأجير", d: "الحرف 허: صارت من أسطول التأجير.", tone: "warn" },
      { when: "يوليو 2021", t: "مطالبة تأمينية", d: "إعادة طلاء المصد الخلفي، ضرر على السيارة نفسها.", tone: "red" },
      { when: "فبراير 2025", t: "شطب التسجيل للتصدير", d: "غادرت كوريا وينتهي الملف هنا.", tone: "end" },
    ],
  },
  accident: {
    cardH: "مطالبة تأمينية",
    cardKr: "보험 사고 이력",
    fields: { date: "تاريخ الحادث", parts: "الأجزاء المتضررة", own: "ضرر السيارة نفسها", other: "ضرر سيارات الغير" },
    values: {
      date: "14 مارس 2021",
      parts: "المصد الأمامي والغطاء والمصباح الأيسر",
      own: "₩3,420,000",
      ownUsd: "≈ 2,500 دولار",
      other: "₩0",
      tag: "طلاء وأجزاء خارجية دون مساس بالهيكل",
    },
    legend: [
      { t: "التاريخ", d: "قارنه بتواريخ تغيّر المالك. مطالبة قبل البيع مباشرة تستحق سؤالًا." },
      { t: "الأجزاء", d: "المصد والغطاء قطع تُفكّ وتُركَّب. أما الأعمدة والعوارض فهي هيكل السيارة." },
      { t: "الوون", d: "الفاتورة ليست الضرر نفسه، لكن مبلغًا كبيرًا على سيارة رخيصة يقول الكثير." },
      { t: "سطران", d: "ضرر سيارتك والضرر الذي لحق بغيرك سطران منفصلان. سيارة صدمت غيرها ليست كسيارة صُدمت." },
    ],
    ladderH: "ما مدى الخطورة؟ خمسة مستويات",
    levels: [
      { t: "تجميلي", e: "طلاء أو غطاء مصد أو مرآة", p: "لا يكاد يؤثر في السعر" },
      { t: "استبدال أجزاء", e: "استبدال باب أو رفرف أو غطاء المحرّك", p: "اطلب صور الإصلاح" },
      { t: "الهيكل الأساسي", e: "تضرر عمود أو عارضة أو أرضية أو سقف", p: "فاوض بشدة أو انسحب" },
      { t: "انتفاخ الوسائد", e: "انتفخت وسادة هوائية واحدة على الأقل", p: "تأكد من استبدال المنظومة" },
      { t: "خسارة كلية أو غرق", e: "شُطبت أو تعرّضت للمياه", p: "نادرًا ما تستحق المخاطرة" },
    ],
  },
  mileage: {
    units: "الوحدات",
    km: "كم",
    mi: "ميل",
    readings: [
      { source: "التسجيل", year: 2016 },
      { source: "فحص دوري", year: 2017 },
      { source: "صيانة", year: 2018 },
      { source: "مطالبة تأمينية", year: 2019 },
      { source: "الإعلان", year: 2025 },
    ],
    pace: "المعدل حتى المطالبة",
    back: "العدّاد رجع إلى الوراء",
    rule: "أي قراءة أقل من قراءة سابقة تعني تلاعبًا بالعدّاد، مهما أظهرت لوحة العدّاد اليوم.",
    tableSource: "المصدر",
    tableYear: "السنة",
    chartLabel: "قراءات العدّاد بحسب السنة. يرتفع الخط حتى المطالبة التأمينية ثم ينخفض في الإعلان.",
  },
  imp: {
    gate: "البوابة",
    steps: [
      { t: "انسخ رقم VIN", d: "من مواصفات الإعلان أو الأفضل من السيارة نفسها." },
      { t: "اقرأ الملف الكوري", d: "المطالبات واللوحات والملّاك وقراءات العدّاد في تقرير واحد." },
      { t: "قرّر", d: "ضرر هيكلي أو ماضٍ في التأجير أو تلاعب بالعدّاد؟ انسحب أو أعد التفاوض." },
      { t: "ادفع العربون", d: "الآن فقط يخرج المال من حسابك." },
    ],
  },
};

export type GuideFlags = { h: string; items: [string, string, string, string] };

const FLAGS: Record<GuideLang, Record<GuideSlug, GuideFlags>> = {
  en: {
    "korean-vin-check": {
      h: "Four VIN red flags",
      items: [
        "The VIN in the advert differs from the one on the car",
        "A model-year letter older than the year in the advert",
        "The seller will not send a photo of the door-jamb sticker",
        "The same VIN appears in two different adverts",
      ],
    },
    "korea-car-history": {
      h: "Four history red flags",
      items: [
        "Three or more owners in under two years",
        "A rental (하, 허, 호) or taxi letter on a car sold as “private”",
        "A plate change shortly before export",
        "A long gap in the file, then a sudden sale",
      ],
    },
    "korean-accident-history": {
      h: "Four claim red flags",
      items: [
        "A pillar, rail or floor named in the repair",
        "An airbag replaced with no matching panel work",
        "Several small claims inside one year",
        "A claim filed a few weeks before the sale",
      ],
    },
    "korean-mileage-check": {
      h: "Four odometer red flags",
      items: [
        "A reading lower than an earlier one",
        "Yearly distance that suddenly drops to almost nothing",
        "A rental or taxi past with a low final number",
        "An advert in miles for a car that never left Korea",
      ],
    },
  },
  ru: {
    "korean-vin-check": {
      h: "Четыре тревожных признака в VIN",
      items: [
        "VIN в объявлении не совпадает с VIN на машине",
        "Буква года старше, чем год в объявлении",
        "Продавец не присылает фото таблички на стойке двери",
        "Тот же VIN встречается в двух разных объявлениях",
      ],
    },
    "korea-car-history": {
      h: "Четыре тревожных признака в истории",
      items: [
        "Три и более владельца меньше чем за два года",
        "Прокатная (하, 허, 호) или такси-буква у машины, проданной как «частная»",
        "Смена номера незадолго до экспорта",
        "Долгий пробел в записях, а затем внезапная продажа",
      ],
    },
    "korean-accident-history": {
      h: "Четыре тревожных признака в страховых случаях",
      items: [
        "В ремонте названы стойка, лонжерон или пол",
        "Замена подушки без соответствующих кузовных работ",
        "Несколько мелких случаев за один год",
        "Случай за несколько недель до продажи",
      ],
    },
    "korean-mileage-check": {
      h: "Четыре тревожных признака в пробеге",
      items: [
        "Показание ниже предыдущего",
        "Годовой пробег внезапно падает почти до нуля",
        "Прокат или такси в прошлом и подозрительно малый итог",
        "Пробег в милях у машины, которая не покидала Корею",
      ],
    },
  },
  ar: {
    "korean-vin-check": {
      h: "أربع علامات تحذير في رقم VIN",
      items: [
        "الـVIN في الإعلان يختلف عن الموجود على السيارة",
        "حرف سنة الطراز أقدم من السنة المذكورة في الإعلان",
        "البائع يرفض إرسال صورة الملصق عند باب السائق",
        "الـVIN نفسه يظهر في إعلانين مختلفين",
      ],
    },
    "korea-car-history": {
      h: "أربع علامات تحذير في التاريخ",
      items: [
        "ثلاثة ملّاك أو أكثر في أقل من سنتين",
        "حرف تأجير (하 أو 허 أو 호) أو تاكسي على سيارة تُباع على أنها «خاصة»",
        "تغيير اللوحة قبل التصدير بوقت قصير",
        "فجوة طويلة في السجل ثم بيع مفاجئ",
      ],
    },
    "korean-accident-history": {
      h: "أربع علامات تحذير في المطالبات",
      items: [
        "ذِكر عمود أو عارضة أو أرضية في الإصلاح",
        "استبدال وسادة هوائية دون إصلاحات خارجية تناسبه",
        "عدة مطالبات صغيرة في سنة واحدة",
        "مطالبة قُدّمت قبل البيع بأسابيع",
      ],
    },
    "korean-mileage-check": {
      h: "أربع علامات تحذير في العدّاد",
      items: [
        "قراءة أقل من قراءة سابقة",
        "هبوط مفاجئ في المسافة السنوية إلى ما يقارب الصفر",
        "ماضٍ في التأجير أو التاكسي مع رقم نهائي منخفض",
        "إعلان بالأميال لسيارة لم تغادر كوريا",
      ],
    },
  },
};

export function guideFlags(lang: GuideLang, slug: GuideSlug): GuideFlags {
  return FLAGS[lang][slug];
}

const COPY: Record<GuideLang, GuideVisualCopy> = { en, ru, ar };

export function guideVisualCopy(lang: GuideLang): GuideVisualCopy {
  return COPY[lang];
}

/** Hangul watermark shown behind each guide hero (decorative). */
export const GUIDE_GLYPH: Record<GuideSlug, string> = {
  "korean-vin-check": "차대번호",
  "korea-car-history": "이력",
  "korean-accident-history": "사고",
  "korean-mileage-check": "주행거리",
};

/** Odometer readings in kilometres, in the same order as `mileage.readings`. */
export const MILEAGE_KM = [0, 38000, 91000, 142000, 98000] as const;
/** Fractional x position (calendar year) for each reading. */
export const MILEAGE_AT = [2016.2, 2017.9, 2018.8, 2019.7, 2025.2] as const;
