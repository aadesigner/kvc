/**
 * Copy for the "How it works" page: the four-stage journey, its visuals and the
 * "good to know" notes. Hero text and FAQ still come from the shared i18n files.
 */
export type HiwLang = "en" | "ru" | "ar";

export type HiwCopy = {
  chip: string;
  sample: string;
  routeTitle: string;
  stages: { k: string; t: string; d: string }[];
  find: {
    h: string;
    p: string;
    rows: { t: string; d: string }[];
  };
  scan: {
    h: string;
    p: string;
    head: string;
    rows: { t: string; ok: string }[];
  };
  pay: {
    h: string;
    p: string;
    head: string;
    line: string;
    methods: string[];
    secure: string;
    refund: string;
    link: string;
  };
  read: {
    h: string;
    p: string;
    car: string;
    rows: { k: string; v: string; tone?: "red" | "amber" | "green" }[];
    pdf: string;
    saved: string;
  };
  know: { h: string; items: { t: string; d: string }[] };
  cta: { h: string; p: string; primary: string; secondary: string };
};

const en: HiwCopy = {
  chip: "Start to finish",
  sample: "Sample",
  routeTitle: "Your route",
  stages: [
    { k: "01", t: "Find the VIN", d: "Windscreen, door pillar or papers" },
    { k: "02", t: "We look it up", d: "Korean records, matched by VIN" },
    { k: "03", t: "Pay once", d: "Secure checkout, refund if no data" },
    { k: "04", t: "Read the report", d: "On the page and as a PDF" },
  ],
  find: {
    h: "Find the VIN",
    p: "Every car has one 17-character VIN. It is printed in three places, and the seller can read it to you in seconds.",
    rows: [
      { t: "Base of the windscreen", d: "Driver’s side, low corner, visible from outside." },
      { t: "Driver’s door pillar", d: "On the sticker inside the door frame." },
      { t: "Registration papers", d: "Or the sale listing, in the field marked VIN." },
    ],
  },
  scan: {
    h: "We look it up",
    p: "Type or paste the VIN on the home page. We search Korean records for that exact car, whatever the brand, and match every entry by VIN.",
    head: "Searching Korean records",
    rows: [
      { t: "Insurance claims", ok: "Found" },
      { t: "Plate and owner changes", ok: "Found" },
      { t: "Odometer readings", ok: "Found" },
      { t: "Rental and total-loss flags", ok: "Checked" },
    ],
  },
  pay: {
    h: "Pay once, securely",
    p: "One payment buys one report. There is no subscription, and unused reports stay in your account. If no history data is found for your VIN, you get a full refund.",
    head: "Order summary",
    line: "Korea VIN history report",
    methods: ["Visa", "Mastercard", "PayPal"],
    secure: "Secure checkout",
    refund: "Full refund if no data is found",
    link: "See pricing",
  },
  read: {
    h: "Read the report",
    p: "It opens on the page and as a PDF, and it is saved to your account. Most reports are ready within seconds. If one takes longer, we email you when it is ready.",
    car: "Audi A6 · 2020",
    rows: [
      { k: "Odometer", v: "−36,810 km", tone: "red" },
      { k: "Insured accidents", v: "4", tone: "red" },
      { k: "Owners", v: "2" },
      { k: "Rental use", v: "18 months", tone: "amber" },
      { k: "Flood, theft, total loss", v: "Clear", tone: "green" },
    ],
    pdf: "PDF copy",
    saved: "Saved to your account",
  },
  know: {
    h: "Good to know",
    items: [
      { t: "Any Korean-registered car", d: "Hyundai, Kia and Genesis, and imports such as BMW, Mercedes-Benz, Audi, Toyota or Tesla." },
      { t: "Records, not a test drive", d: "The report shows what was recorded. A mechanic tells you what the car is like today. Use both." },
      { t: "Reports never expire", d: "Buy a pack for your shortlist and spend each report on any VIN, whenever you are ready." },
    ],
  },
  cta: {
    h: "Ready when you are.",
    p: "Have the VIN to hand? The whole thing takes a few minutes, and it can save you from a flood car, a rental fleet car or a rolled-back odometer.",
    primary: "Check a VIN",
    secondary: "See a sample report",
  },
};

const ru: HiwCopy = {
  chip: "От начала до конца",
  sample: "Пример",
  routeTitle: "Ваш маршрут",
  stages: [
    { k: "01", t: "Найдите VIN", d: "Лобовое стекло, стойка двери или документы" },
    { k: "02", t: "Ищем по базам", d: "Корейские записи по этому VIN" },
    { k: "03", t: "Один платёж", d: "Безопасная оплата, возврат без данных" },
    { k: "04", t: "Откройте отчёт", d: "На странице и в PDF" },
  ],
  find: {
    h: "Найдите VIN",
    p: "У каждой машины один 17-значный VIN. Он указан в трёх местах, и продавец может прочитать его вам за несколько секунд.",
    rows: [
      { t: "Основание лобового стекла", d: "Со стороны водителя, в нижнем углу, виден снаружи." },
      { t: "Стойка водительской двери", d: "На наклейке внутри дверного проёма." },
      { t: "Регистрационные документы", d: "Или объявление о продаже, в поле VIN." },
    ],
  },
  scan: {
    h: "Ищем по базам",
    p: "Введите или вставьте VIN на главной странице. Мы ищем корейские записи именно по этой машине, какой бы ни была марка, и сопоставляем каждую запись по VIN.",
    head: "Поиск по корейским записям",
    rows: [
      { t: "Страховые выплаты", ok: "Найдено" },
      { t: "Смена госномеров и владельцев", ok: "Найдено" },
      { t: "Показания одометра", ok: "Найдено" },
      { t: "Прокат и тотальный ущерб", ok: "Проверено" },
    ],
  },
  pay: {
    h: "Один платёж, безопасно",
    p: "Один платёж даёт один отчёт. Подписки нет, а неиспользованные отчёты остаются в вашем аккаунте. Если по вашему VIN нет данных об истории, мы вернём деньги полностью.",
    head: "Ваш заказ",
    line: "Отчёт об истории авто из Кореи",
    methods: ["Visa", "Mastercard", "PayPal"],
    secure: "Безопасная оплата",
    refund: "Полный возврат, если данных нет",
    link: "Смотреть цены",
  },
  read: {
    h: "Откройте отчёт",
    p: "Он открывается на странице и в PDF и сохраняется в вашем аккаунте. Большинство отчётов готовы за несколько секунд. Если отчёт готовится дольше, мы напишем вам на почту.",
    car: "Audi A6 · 2020",
    rows: [
      { k: "Одометр", v: "−36 810 км", tone: "red" },
      { k: "Страховые случаи", v: "4", tone: "red" },
      { k: "Владельцы", v: "2" },
      { k: "Использование в прокате", v: "18 мес.", tone: "amber" },
      { k: "Затопление, угон, тотал", v: "Чисто", tone: "green" },
    ],
    pdf: "Копия в PDF",
    saved: "Сохранено в вашем аккаунте",
  },
  know: {
    h: "Что важно знать",
    items: [
      { t: "Любая машина, зарегистрированная в Корее", d: "Hyundai, Kia и Genesis, а также импорт: BMW, Mercedes-Benz, Audi, Toyota или Tesla." },
      { t: "Записи, а не тест-драйв", d: "Отчёт показывает то, что было зарегистрировано. Каким автомобиль стал сегодня, скажет механик. Используйте оба источника." },
      { t: "Отчёты не сгорают", d: "Купите пакет для своего шорт-листа и тратьте каждый отчёт на любой VIN, когда вам удобно." },
    ],
  },
  cta: {
    h: "Начните, когда будете готовы.",
    p: "VIN под рукой? Вся проверка занимает несколько минут и может уберечь вас от затопленной машины, бывшей прокатной или от скрученного пробега.",
    primary: "Проверить VIN",
    secondary: "Посмотреть пример отчёта",
  },
};

const ar: HiwCopy = {
  chip: "من البداية إلى النهاية",
  sample: "نموذج",
  routeTitle: "مسارك",
  stages: [
    { k: "01", t: "اعثر على VIN", d: "الزجاج الأمامي أو عمود الباب أو الأوراق" },
    { k: "02", t: "نبحث لك", d: "سجلات كورية مطابقة لرقم VIN" },
    { k: "03", t: "ادفع مرة واحدة", d: "دفع آمن واسترداد إن لم توجد بيانات" },
    { k: "04", t: "اقرأ التقرير", d: "على الصفحة وبصيغة PDF" },
  ],
  find: {
    h: "اعثر على رقم VIN",
    p: "لكل سيارة رقم VIN واحد من 17 خانة. وهو مطبوع في ثلاثة أماكن، ويستطيع البائع قراءته لك في ثوانٍ.",
    rows: [
      { t: "أسفل الزجاج الأمامي", d: "من جهة السائق، في الزاوية السفلية، ويُرى من الخارج." },
      { t: "عمود باب السائق", d: "على الملصق داخل إطار الباب." },
      { t: "أوراق التسجيل", d: "أو إعلان البيع، في الخانة المسماة VIN." },
    ],
  },
  scan: {
    h: "نبحث لك",
    p: "اكتب رقم VIN أو الصقه في الصفحة الرئيسية. نبحث في السجلات الكورية عن هذه السيارة تحديدًا أيًّا كانت علامتها، ونطابق كل سجل برقم VIN.",
    head: "البحث في السجلات الكورية",
    rows: [
      { t: "مطالبات التأمين", ok: "وُجدت" },
      { t: "تغيير اللوحات والملاك", ok: "وُجد" },
      { t: "قراءات العداد", ok: "وُجدت" },
      { t: "التأجير والخسارة الكلية", ok: "تم الفحص" },
    ],
  },
  pay: {
    h: "ادفع مرة واحدة وبأمان",
    p: "دفعة واحدة تمنحك تقريرًا واحدًا. لا يوجد اشتراك، وتبقى التقارير غير المستخدمة في حسابك. وإن لم نجد بيانات تاريخ لرقم VIN الخاص بك فستسترد المبلغ كاملًا.",
    head: "ملخص الطلب",
    line: "تقرير تاريخ سيارة من كوريا",
    methods: ["Visa", "Mastercard", "PayPal"],
    secure: "دفع آمن",
    refund: "استرداد كامل إن لم توجد بيانات",
    link: "عرض الأسعار",
  },
  read: {
    h: "اقرأ التقرير",
    p: "يُفتح على الصفحة وبصيغة PDF، ويُحفظ في حسابك. معظم التقارير جاهزة خلال ثوانٍ. وإن استغرق تقريرك وقتًا أطول فسنراسلك عند جاهزيته.",
    car: "Audi A6 · 2020",
    rows: [
      { k: "العداد", v: "−36,810 كم", tone: "red" },
      { k: "حوادث مؤمَّنة", v: "4", tone: "red" },
      { k: "الملاك", v: "2" },
      { k: "الاستخدام كتأجير", v: "18 شهرًا", tone: "amber" },
      { k: "غرق أو سرقة أو خسارة كلية", v: "سليمة", tone: "green" },
    ],
    pdf: "نسخة PDF",
    saved: "محفوظ في حسابك",
  },
  know: {
    h: "أمور مفيدة قبل البدء",
    items: [
      { t: "أي سيارة مسجلة في كوريا", d: "هيونداي وكيا وجينيسيس، وكذلك المستوردة مثل BMW ومرسيدس-بنز وأودي وتويوتا وتسلا." },
      { t: "سجلات لا تجربة قيادة", d: "يعرض التقرير ما تم تسجيله. أما حالة السيارة اليوم فيحددها الميكانيكي. استعن بالاثنين معًا." },
      { t: "التقارير لا تنتهي صلاحيتها", d: "اشترِ باقة لقائمتك المختصرة وأنفق كل تقرير على أي رقم VIN متى شئت." },
    ],
  },
  cta: {
    h: "جاهزون متى كنتَ جاهزًا.",
    p: "هل رقم VIN بين يديك؟ العملية كلها تستغرق دقائق، وقد تجنّبك سيارة غارقة أو سيارة أسطول تأجير أو عدادًا تم إرجاعه.",
    primary: "افحص رقم VIN",
    secondary: "شاهد تقريرًا نموذجيًا",
  },
};

const COPY: Record<HiwLang, HiwCopy> = { en, ru, ar };

export function hiwCopy(language: string): HiwCopy {
  return language === "ru" || language === "ar" ? COPY[language] : COPY.en;
}
