export const GUIDE_SLUGS = [
  "korean-vin-check",
  "korea-car-history",
  "korean-accident-history",
  "korean-mileage-check",
] as const;

export type GuideSlug = (typeof GUIDE_SLUGS)[number];
export type GuideLang = "en" | "ru" | "ar";

export type GuideDoc = {
  kicker: string;
  h1: string;
  lede: string;
  sections: { h: string; p: string[] }[];
  notes: { k: string; v: string }[];
  faqs: { q: string; a: string }[];
};

const en = {
  "korean-vin-check": {
    kicker: "VIN from Korea",
    h1: "Korean VIN check: the <g>insurer’s file</g>, not the advert.",
    lede: "The 17-character VIN on a Hyundai, Kia or Genesis ties the car to Korean insurance claims, plate changes and odometer readings. The listing on Encar does not.",
    sections: [
      {
        h: "What you actually get",
        p: [
          "A seller can wash the car, swap the photos and write “no accidents” in the description. The insurance file is a different document. It lists claim dates, which panels were painted or replaced, and the amount the insurer paid, usually still in won.",
          "You also see how many times the plate and the owner changed. A car that moved through three names in eighteen months is not the same purchase as a one-owner car with a quiet file.",
        ],
      },
      {
        h: "Where the VIN sits",
        p: [
          "Read it off the car if you can: the plate at the base of the windscreen, or the sticker on the driver’s door jamb. On an Encar or K Car listing, copy it from the spec block, not from the title the dealer typed.",
          "Korean domestic VINs for Hyundai and Kia usually start with KMH or KNA. A VIN that starts with something else may still be a Korean-market car, but do not assume the file will be as full.",
        ],
      },
    ],
    notes: [
      { k: "Best on", v: "Hyundai, Kia, Genesis" },
      { k: "Not the same as", v: "A US Carfax" },
      { k: "Price", v: "$13.99 a report" },
    ],
    faqs: [
      {
        q: "Does a Korean VIN check include cars already shipped overseas?",
        a: "Yes, if the car was insured in Korea before it left. The local history in the destination country starts later and will not show the Korean claims.",
      },
      {
        q: "Will every VIN return a full file?",
        a: "No. Private sales, very new cars and some grey imports have a thin record. If we cannot produce a report, the check is refunded.",
      },
    ],
  },
  "korea-car-history": {
    kicker: "Registration file",
    h1: "Korea car history: <g>owners, plates and use</g>, then the crashes.",
    lede: "Buyers ask for “the history” and mean the dents. In Korea the useful file is wider: who owned it, which plate it wore, and whether it was a rental.",
    sections: [
      {
        h: "Owners and plates",
        p: [
          "Each change of keeper and each new registration number is dated. A private car that kept one plate is a calmer story than a car that was a daily rental and then flipped twice before export.",
          "Commercial and government use shows up as a use flag, not as a vibe in the photos. Taxis and rentals rack up kilometres and small impacts that a private owner would have repaired differently.",
        ],
      },
      {
        h: "What a history report will not invent",
        p: [
          "If the source has no flood mark, the report does not add one. If a claim has no labour split, we do not guess the panel. Empty fields stay empty.",
          "That is the point of reading the Korean file before you trust a translated advert from an exporter.",
        ],
      },
    ],
    notes: [
      { k: "Look for", v: "Plate changes" },
      { k: "Use flags", v: "Rental, taxi, business" },
      { k: "Stop signs", v: "Total loss, flood, theft" },
    ],
    faqs: [
      {
        q: "Is this the same document as a performance inspection?",
        a: "No. A performance check (성능점검) is a yard inspection for the sale. The history file is the insurer and registration record from before that day.",
      },
      {
        q: "Are amounts in dollars?",
        a: "Repair amounts from Korea stay in won, with a dollar estimate beside them. The price of this report is $13.99.",
      },
    ],
  },
  "korean-accident-history": {
    kicker: "Insurance claims",
    h1: "Korean accident history: every <g>insurance claim</g>, itemised.",
    lede: "“Accident-free” on a listing means the seller said so. The insurance history lists each claim: when it was filed, what was repaired, and what was paid.",
    sections: [
      {
        h: "How a claim is written",
        p: [
          "A typical line has a date, a damage sketch or part names, and a paid amount in won. Paint on one door is not the same event as a replaced rail and two airbags. The report keeps that difference.",
          "Several small claims can matter more than one large one if they show the car lived in traffic as a rental. One large claim with a total-loss or flood mark is a reason to stop.",
        ],
      },
      {
        h: "What we do not paper over",
        p: [
          "Unreported car-park dents never hit an insurer, so they will not be in this file. A fresh respray with no claim is a thing you still have to see in person.",
          "If the provider returns no accident rows, the report says that. It does not convert silence into “clean title”.",
        ],
      },
    ],
    notes: [
      { k: "Unit", v: "Won, as recorded" },
      { k: "Watch", v: "Structural parts" },
      { k: "Walk away", v: "Total loss or flood" },
    ],
    faqs: [
      {
        q: "Are repair costs converted to dollars?",
        a: "The original figure stays in won. A dollar equivalent is shown so you can compare it with the asking price.",
      },
      {
        q: "Does one claim mean I should not buy?",
        a: "Not by itself. A bumper repaint is common. A claim that replaced structural parts, or a total-loss flag, is a different car.",
      },
    ],
  },
  "korean-mileage-check": {
    kicker: "Odometer",
    h1: "Korean mileage check: <g>readings compared</g>, not the dashboard.",
    lede: "The number on the cluster can be rewritten. Readings stored against insurance events cannot, unless someone also rewrote the past. A later reading that is lower than an earlier one is the flag.",
    sections: [
      {
        h: "Where the kilometres come from",
        p: [
          "Each time a claim or an inspection recorded the odometer, that figure can sit on the file with a date. Two points are enough to see a rollback. A flat line over years, on a car that was a rental, is also worth a question.",
          "Korean cars record kilometres, not miles. Do not compare a US advert in miles with a Korean reading until you convert it.",
        ],
      },
      {
        h: "What a rollback looks like",
        p: [
          "Example: 142,000 km on a 2019 claim and 98,000 km on the Encar advert today. That gap is the finding. The report shows both numbers rather than a slogan.",
        ],
      },
    ],
    notes: [
      { k: "Unit in Korea", v: "Kilometres" },
      { k: "Flag", v: "A lower later reading" },
      { k: "Also check", v: "Rental use" },
    ],
    faqs: [
      {
        q: "If there is only one reading, is the mileage safe?",
        a: "You only know that one point. A single reading cannot prove the cluster was never touched. It can still show the car was already high-kilometre years ago.",
      },
      {
        q: "Do you check the cluster photo on Encar?",
        a: "No. We check recorded readings on the history file. Match them yourself against the photo.",
      },
    ],
  },
} satisfies Record<GuideSlug, GuideDoc>;

const ru: Record<GuideSlug, GuideDoc> = {
  "korean-vin-check": {
    kicker: "VIN из Кореи",
    h1: "Проверка корейского VIN: <g>досье страховщика</g>, а не объявление.",
    lede: "17-значный VIN на Hyundai, Kia или Genesis привязывает машину к страховым выплатам, смене госномеров и показаниям одометра. Карточка на Encar такого не даёт.",
    sections: [
      {
        h: "Что вы получаете",
        p: [
          "Продавец может помыть машину, заменить фотографии и написать в описании «без ДТП». Страховое досье — совсем другой документ: в нём указаны даты страховых случаев, какие детали красили или меняли, и сумма выплаты, как правило в вонах.",
          "Там же видно, сколько раз менялись госномер и владелец. Машина с тремя хозяевами за полтора года и машина с одним владельцем и спокойной историей — это две разные покупки.",
        ],
      },
      {
        h: "Где брать VIN",
        p: [
          "Лучше всего списать его с самой машины: с таблички у основания лобового стекла или с наклейки на стойке водительской двери. В объявлении на Encar или K Car берите VIN из блока характеристик, а не из заголовка, который набрал дилер.",
          "У Hyundai и Kia для внутреннего рынка Кореи VIN обычно начинается с KMH или KNA. Если он начинается иначе, это всё равно может быть корейская машина, но не рассчитывайте, что досье окажется таким же полным.",
        ],
      },
    ],
    notes: [
      { k: "Подходит для", v: "Hyundai, Kia, Genesis" },
      { k: "Отличается от", v: "Американского Carfax" },
      { k: "Цена", v: "$13.99 за отчёт" },
    ],
    faqs: [
      {
        q: "Можно ли проверить машину, которую уже вывезли из Кореи?",
        a: "Да, если до вывоза машина была застрахована в Корее. История в стране назначения начинается позже и корейских страховых случаев не показывает.",
      },
      {
        q: "Для любого VIN отчёт получается полным?",
        a: "Нет. По частным продажам, совсем новым машинам и некоторым серым импортам записей мало. Если отчёт собрать не удаётся, мы вернём деньги за проверку.",
      },
    ],
  },
  "korea-car-history": {
    kicker: "Регистрация",
    h1: "История авто из Кореи: <g>владельцы, госномера и использование</g>.",
    lede: "Покупатели просят «историю» и имеют в виду вмятины. В Корее полезнее смотреть шире: кто владел машиной, с какими госномерами она ездила и не была ли она прокатной.",
    sections: [
      {
        h: "Владельцы и номера",
        p: [
          "Каждая смена владельца и каждый новый госномер записаны с датой. Частная машина, которая всю жизнь проходила с одним номером, внушает больше доверия, чем бывший прокатный автомобиль, который перед экспортом дважды перепродали.",
          "Коммерческое и государственное использование отражено отдельной отметкой, а не угадывается по фотографиям. Такси и прокатные машины быстро набирают пробег и мелкие повреждения, которые частный владелец устранял бы иначе.",
        ],
      },
      {
        h: "Чего отчёт не выдумает",
        p: [
          "Если в источнике нет отметки о затоплении, отчёт её не добавит. Если в записи о выплате нет разбивки работ, мы не будем гадать, какая деталь пострадала. Пустые поля остаются пустыми.",
          "Поэтому корейскую запись стоит прочитать раньше, чем переведённое объявление экспортёра.",
        ],
      },
    ],
    notes: [
      { k: "Обратить внимание", v: "Смена госномеров" },
      { k: "Тип использования", v: "Прокат, такси, юрлицо" },
      { k: "Стоп-сигналы", v: "Полная гибель, затопление, угон" },
    ],
    faqs: [
      {
        q: "Это то же самое, что диагностика перед продажей?",
        a: "Нет. Проверка 성능점검 — это осмотр на площадке перед продажей. История включает страховые и регистрационные записи за все годы до этого дня.",
      },
      {
        q: "Суммы указаны в долларах?",
        a: "Стоимость ремонта из Кореи остаётся в вонах, рядом приводится оценка в долларах. Сам отчёт стоит $13.99.",
      },
    ],
  },
  "korean-accident-history": {
    kicker: "Страховые выплаты",
    h1: "История ДТП в Корее: каждый <g>страховой случай</g> по пунктам.",
    lede: "«Без аварий» в объявлении означает лишь то, что так написал продавец. Страховая история перечисляет каждый случай: когда он произошёл, что ремонтировали и сколько выплатил страховщик.",
    sections: [
      {
        h: "Как записан страховой случай",
        p: [
          "Типичная запись содержит дату, схему повреждений или названия деталей и сумму выплаты в вонах. Покраска одной двери и замена лонжерона вместе с двумя подушками безопасности — разные события. Отчёт сохраняет эту разницу.",
          "Несколько мелких случаев порой говорят больше, чем один крупный, если машина работала в прокате и жила в плотном городском потоке. Крупная выплата с отметкой о полной гибели или затоплении — повод отказаться от покупки.",
        ],
      },
      {
        h: "О чём мы не умалчиваем",
        p: [
          "Вмятины с парковки, о которых не сообщали страховой, в досье не попадут. Свежую покраску без страхового случая всё равно придётся осматривать вживую.",
          "Если записей об авариях нет, отчёт так и сообщает. Отсутствие данных мы не выдаём за «чистую историю».",
        ],
      },
    ],
    notes: [
      { k: "Валюта", v: "Воны, как в записи" },
      { k: "Обратить внимание", v: "Силовые элементы кузова" },
      { k: "Отказаться", v: "Полная гибель или затопление" },
    ],
    faqs: [
      {
        q: "Стоимость ремонта переводят в доллары?",
        a: "Исходная сумма остаётся в вонах. Рядом указан эквивалент в долларах, чтобы вы могли сравнить её с ценой в объявлении.",
      },
      {
        q: "Если страховой случай один, машину лучше не покупать?",
        a: "Не обязательно. Перекрашенный бампер — обычное дело. Замена силовых элементов или отметка о полной гибели — это уже совсем другая машина.",
      },
    ],
  },
  "korean-mileage-check": {
    kicker: "Одометр",
    h1: "Проверка пробега в Корее: <g>сверка записей</g>, а не приборная панель.",
    lede: "Цифру на приборной панели можно перебить. Показания, привязанные к страховым случаям, перебить нельзя, если только кто-то не переписал и прошлое. Тревожный сигнал — когда более поздний пробег меньше раннего.",
    sections: [
      {
        h: "Откуда берутся километры",
        p: [
          "Каждый раз, когда страховой случай или осмотр фиксировали показания одометра, эта цифра попадает в досье вместе с датой. Двух точек достаточно, чтобы заметить скрутку. Если на прокатной машине пробег годами не меняется, это тоже повод задать вопрос.",
          "В Корее пробег записывают в километрах, а не в милях. Не сравнивайте американское объявление в милях с корейскими данными, пока не переведёте одно в другое.",
        ],
      },
      {
        h: "Как выглядит скрутка",
        p: [
          "Пример: 142 000 км при страховом случае 2019 года и 98 000 км в сегодняшнем объявлении на Encar. Эта разница и есть главный вывод. Отчёт показывает оба числа, без громких слов.",
        ],
      },
    ],
    notes: [
      { k: "Единицы в Корее", v: "Километры" },
      { k: "Тревожный сигнал", v: "Более поздний пробег ниже" },
      { k: "Также проверьте", v: "Использование в прокате" },
    ],
    faqs: [
      {
        q: "Если запись одна, пробегу можно доверять?",
        a: "Вы знаете только одну точку. Одно показание не доказывает, что панель не трогали. Зато оно может показать, что годы назад пробег уже был большим.",
      },
      {
        q: "Вы проверяете фото приборной панели на Encar?",
        a: "Нет. Мы работаем с показаниями, записанными в истории. Сравнить их с фотографией нужно самостоятельно.",
      },
    ],
  },
};

const ar: Record<GuideSlug, GuideDoc> = {
  "korean-vin-check": {
    kicker: "رقم VIN من كوريا",
    h1: "فحص VIN الكوري: <g>ملف شركة التأمين</g> لا الإعلان.",
    lede: "رقم VIN من 17 خانة على هيونداي أو كيا أو جينيسيس يربط السيارة بمطالبات التأمين وتغيير اللوحات وقراءات العداد. أما إعلان موقع إنكار فلا يفعل ذلك.",
    sections: [
      {
        h: "ما الذي تحصل عليه فعلًا",
        p: [
          "يستطيع البائع أن يغسل السيارة ويبدّل الصور ويكتب «بدون حوادث» في الوصف. أما ملف التأمين فوثيقة مختلفة: يذكر تواريخ المطالبات، والأجزاء التي طُليت أو استُبدلت، والمبلغ الذي دفعته الشركة، وغالبًا ما يكون بالوون.",
          "وترى كذلك كم مرة تغيّرت اللوحة والمالك. سيارة مرّت على ثلاثة ملاك في ثمانية عشر شهرًا ليست كسيارة بمالك واحد وملف هادئ.",
        ],
      },
      {
        h: "أين تجد الرقم",
        p: [
          "اقرأ الرقم من السيارة نفسها إن أمكن: من اللوحة المعدنية أسفل الزجاج الأمامي، أو من الملصق على إطار باب السائق. وفي إعلان إنكار أو كي كار انسخه من جدول المواصفات، لا من العنوان الذي كتبه التاجر.",
          "أرقام VIN لسيارات هيونداي وكيا المخصصة للسوق الكورية تبدأ عادة بـ KMH أو KNA. وإذا بدأ الرقم بغير ذلك فقد تكون السيارة كورية أيضًا، لكن لا تتوقع أن يكون ملفها بالامتلاء نفسه.",
        ],
      },
    ],
    notes: [
      { k: "الأنسب لـ", v: "هيونداي، كيا، جينيسيس" },
      { k: "ليس مثل", v: "كارفاكس الأمريكي" },
      { k: "السعر", v: "$13.99 للتقرير" },
    ],
    faqs: [
      {
        q: "هل يشمل الفحص سيارة شُحنت إلى الخارج؟",
        a: "نعم، إذا كانت مؤمّنة في كوريا قبل مغادرتها. أما السجل المحلي في بلد الوصول فيبدأ لاحقًا ولا يُظهر المطالبات الكورية.",
      },
      {
        q: "هل يُرجع كل رقم ملفًا كاملًا؟",
        a: "لا. المبيعات بين الأفراد والسيارات الحديثة جدًا وبعض السيارات المستوردة عبر قنوات موازية سجلها محدود. وإذا تعذّر إصدار التقرير فإننا نردّ المبلغ.",
      },
    ],
  },
  "korea-car-history": {
    kicker: "ملف التسجيل",
    h1: "تاريخ السيارة في كوريا: <g>الملاك واللوحات والاستخدام</g>.",
    lede: "يطلب المشتري «تاريخ السيارة» وهو يقصد الصدمات. أما الملف المفيد في كوريا فأوسع من ذلك: من ملكها، وأي لوحة حملت، وهل كانت سيارة تأجير.",
    sections: [
      {
        h: "الملاك واللوحات",
        p: [
          "كل تغيير للمالك وكل رقم تسجيل جديد مسجّل بتاريخه. سيارة خاصة بقيت بلوحة واحدة قصتها أهدأ من سيارة كانت للتأجير اليومي ثم بيعت مرتين قبل التصدير.",
          "يظهر الاستخدام التجاري والحكومي كعلامة في الملف، لا كانطباع تأخذه من الصور. فسيارات الأجرة والتأجير تقطع مسافات طويلة وتتعرض لصدمات صغيرة كان المالك الخاص سيصلحها بطريقة مختلفة.",
        ],
      },
      {
        h: "ما لن يختلقه التقرير",
        p: [
          "إذا لم يذكر المصدر غرقًا، لا نضيفه. إذا لم تُفصَّل أجور الإصلاح، لا نخمن القطعة. الحقول الفارغة تبقى فارغة.",
          "ولهذا يستحق الملف الكوري أن تقرأه قبل أن تثق بإعلان مترجم يرسله المصدّر.",
        ],
      },
    ],
    notes: [
      { k: "راقب", v: "تغيير اللوحات" },
      { k: "الاستخدام", v: "تأجير، أجرة، نشاط تجاري" },
      { k: "توقف", v: "خسارة كلية، غرق، سرقة" },
    ],
    faqs: [
      {
        q: "هل هذا هو نفسه فحص الأداء؟",
        a: "لا. فحص الأداء معاينة تُجرى في الساحة من أجل البيع. أما سجل التاريخ فهو سجل التأمين والتسجيل السابق لذلك اليوم.",
      },
      {
        q: "هل المبالغ بالدولار؟",
        a: "تبقى مبالغ الإصلاح القادمة من كوريا بالوون، وبجانبها تقدير بالدولار. سعر هذا التقرير $13.99.",
      },
    ],
  },
  "korean-accident-history": {
    kicker: "مطالبات التأمين",
    h1: "تاريخ الحوادث الكوري: كل <g>مطالبة تأمين</g> بالتفصيل.",
    lede: "عبارة «بدون حوادث» في الإعلان تعني فقط أن البائع قالها. أما سجل التأمين فيذكر كل مطالبة: متى قُدّمت، وما الذي أُصلح، وكم دُفع.",
    sections: [
      {
        h: "كيف تُكتب المطالبة",
        p: [
          "يتضمن السطر المعتاد تاريخًا ورسمًا للضرر أو أسماء القطع ومبلغًا مدفوعًا بالوون. طلاء باب واحد ليس كاستبدال عارضة هيكلية ووسادتين هوائيتين، والتقرير يحافظ على هذا الفرق.",
          "قد تكون عدة مطالبات صغيرة أهم من مطالبة واحدة كبيرة إذا دلّت على أن السيارة عاشت في الزحام كسيارة تأجير. أما مطالبة كبيرة مع علامة خسارة كلية أو غرق فسبب كافٍ للتوقف.",
        ],
      },
      {
        h: "ما لا نتستر عليه",
        p: [
          "خدش موقف لم يُبلَّغ للتأمين لن يكون في الملف. إعادة دهان جديدة بلا مطالبة ما زلت تراها بعينك.",
          "إذا لم يُرجع المزوّد أي سجل حوادث، يذكر التقرير ذلك صراحة، ولا يحوّل غياب البيانات إلى «سجل نظيف».",
        ],
      },
    ],
    notes: [
      { k: "الوحدة", v: "وون كما سُجّل" },
      { k: "راقب", v: "القطع الهيكلية" },
      { k: "ابتعد", v: "خسارة كلية أو غرق" },
    ],
    faqs: [
      {
        q: "هل تُحوَّل كلفة الإصلاح إلى دولار؟",
        a: "يبقى الرقم الأصلي بالوون، ويُعرض بجانبه ما يعادله بالدولار لتقارنه بالسعر المطلوب.",
      },
      {
        q: "هل تعني مطالبة واحدة أنه يجب ألا أشتري؟",
        a: "ليس بالضرورة. إعادة طلاء المصد أمر شائع. أما استبدال أجزاء هيكلية أو وجود علامة خسارة كلية فيعني أن السيارة مختلفة تمامًا.",
      },
    ],
  },
  "korean-mileage-check": {
    kicker: "العدّاد",
    h1: "فحص العداد الكوري: <g>مقارنة القراءات</g> لا لوحة العدادات.",
    lede: "الرقم المعروض على لوحة العدادات يمكن إعادة كتابته. أما القراءات المحفوظة مع وقائع التأمين فلا تتغير إلا إذا غيّر أحدهم الماضي أيضًا. والعلامة الدالة هي أن تكون قراءة لاحقة أقل من قراءة أقدم.",
    sections: [
      {
        h: "من أين تأتي الكيلومترات",
        p: [
          "كلما سجّلت مطالبة أو معاينة قراءة العداد، قد تُحفظ القراءة في الملف مع تاريخها. وتكفي نقطتان لكشف التراجع. كما أن خطًّا ثابتًا لسنوات في سيارة كانت للتأجير يستحق سؤالًا.",
          "تسجّل كوريا المسافة بالكيلومتر لا بالميل، فلا تقارن إعلانًا أمريكيًا بالأميال بقراءة كورية قبل أن تحوّل الوحدة.",
        ],
      },
      {
        h: "كيف يبدو التلاعب",
        p: [
          "مثال: 142000 كم في مطالبة عام 2019 و98000 كم في إعلان إنكار اليوم. هذه الفجوة هي النتيجة، والتقرير يعرض الرقمين معًا بدل أن يكتفي بشعار.",
        ],
      },
    ],
    notes: [
      { k: "في كوريا", v: "كيلومتر" },
      { k: "العلامة", v: "قراءة لاحقة أقل" },
      { k: "راجع أيضًا", v: "استخدام التأجير" },
    ],
    faqs: [
      {
        q: "إذا وُجدت قراءة واحدة فقط، فهل العداد سليم؟",
        a: "أنت تعرف نقطة واحدة فقط، وقراءة واحدة لا تثبت أن لوحة العدادات لم يُعبث بها. لكنها قد تُظهر أن السيارة كانت قد قطعت مسافة كبيرة قبل سنوات.",
      },
      {
        q: "هل تفحصون صورة لوحة العدادات في إعلان إنكار؟",
        a: "لا. نحن نفحص القراءات المسجلة في ملف التاريخ، وعليك أنت أن تقارنها بالصورة.",
      },
    ],
  },
};



export const KOREA_GUIDES: Record<GuideLang, Record<GuideSlug, GuideDoc>> = {
  en,
  ru,
  ar,
};

export const GUIDE_SEO: Record<GuideSlug, Record<GuideLang, { title: string; description: string }>> = {
  "korean-vin-check": {
    en: {
      title: "Korean VIN Check — Insurance File for Cars from Korea",
      description: "Check a Korean VIN before you buy. Insurance claims, plate changes, mileage readings and rental use for Hyundai, Kia and Genesis — not the Encar advert.",
    },
    ru: {
      title: "Проверка корейского VIN: страховая история авто",
      description: "Проверьте VIN машины из Кореи до покупки: страховые случаи, смена госномеров, пробег и прокат для Hyundai, Kia и Genesis. Это не карточка Encar.",
    },
    ar: {
      title: "فحص VIN كوري — ملف التأمين لا الإعلان",
      description: "افحص رقم VIN لسيارة من كوريا قبل الشراء: مطالبات التأمين وتغيير اللوحات وقراءات العداد والتأجير لهيونداي وكيا وجينيسيس، لا ما يقوله إعلان إنكار.",
    },
  },
  "korea-car-history": {
    en: {
      title: "Korea Car History by VIN — Owners, Plates, Rental Use",
      description: "Korea car history from registration and insurance: who owned the car, which plates it wore, whether it was a rental, then the claims.",
    },
    ru: {
      title: "История авто из Кореи по VIN: владельцы и госномера",
      description: "Кто владел машиной из Кореи, какие госномера на ней стояли, использовалась ли она в прокате. Страховые случаи идут следом.",
    },
    ar: {
      title: "تاريخ السيارة الكورية برقم VIN — الملاك واللوحات والتأجير",
      description: "تاريخ السيارة من كوريا برقم VIN من سجلات التسجيل والتأمين: من ملكها، وأي لوحات حملت، وهل كانت للتأجير، ثم مطالبات التأمين والحوادث.",
    },
  },
  "korean-accident-history": {
    en: {
      title: "Korean Accident History by VIN — Claims, Not a Badge",
      description: "Korean accident history lists each insurance claim: date, parts and won paid. A listing that says accident-free is only the seller’s sentence.",
    },
    ru: {
      title: "История ДТП в Корее по VIN: каждый страховой случай",
      description: "Отчёт об авариях в Корее перечисляет каждый страховой случай: дату, детали и сумму в вонах. «Без ДТП» в объявлении — лишь слова продавца.",
    },
    ar: {
      title: "تاريخ الحوادث الكوري — قائمة مطالبات لا شارة",
      description: "يعرض تاريخ الحوادث في كوريا كل مطالبة تأمين: التاريخ والأجزاء المتضررة والمبلغ المدفوع بالوون. عبارة «بدون حوادث» في الإعلان كلام البائع فقط.",
    },
  },
  "korean-mileage-check": {
    en: {
      title: "Korean Mileage Check — Compare Odometer Readings",
      description: "A Korean mileage check lines up dated odometer readings from the insurance file. A later reading lower than an earlier one is the rollback flag.",
    },
    ru: {
      title: "Проверка пробега авто из Кореи по записям одометра",
      description: "Проверка пробега сопоставляет датированные показания одометра из страховой истории. Более поздний пробег ниже раннего — признак скрутки.",
    },
    ar: {
      title: "فحص العداد الكوري — قارن القراءات المؤرخة",
      description: "يضع فحص العداد الكوري قراءات العداد المؤرخة من ملف التأمين جنبًا إلى جنب. وإذا كانت قراءة لاحقة أقل من قراءة أقدم فهذه علامة على التلاعب.",
    },
  },
};

const GUIDE_LABEL: Record<GuideLang, Record<GuideSlug, string>> = {
  en: {
    "korean-vin-check": "Korean VIN check",
    "korea-car-history": "Korea car history",
    "korean-accident-history": "Accident history",
    "korean-mileage-check": "Mileage check",
  },
  ru: {
    "korean-vin-check": "Проверка корейского VIN",
    "korea-car-history": "История авто из Кореи",
    "korean-accident-history": "История ДТП",
    "korean-mileage-check": "Проверка пробега",
  },
  ar: {
    "korean-vin-check": "فحص VIN كوري",
    "korea-car-history": "تاريخ السيارة الكورية",
    "korean-accident-history": "تاريخ الحوادث",
    "korean-mileage-check": "فحص العداد",
  },
};

export function guideLang(language: string): GuideLang {
  if (language === "ru" || language === "ar") return language;
  return "en";
}

export function guideDoc(language: string, slug: GuideSlug): GuideDoc {
  return KOREA_GUIDES[guideLang(language)][slug];
}

export function guideLabel(language: string, slug: GuideSlug): string {
  return GUIDE_LABEL[guideLang(language)][slug];
}

export function isGuideSlug(value: string): value is GuideSlug {
  return (GUIDE_SLUGS as readonly string[]).includes(value);
}
