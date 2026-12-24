export type HomepageSamplePin = {
  tone: "r" | "b" | "a";
  x: string;
  y: string;
  no: number;
  label: string;
};

export type HomepageSamplePhoto = {
  key: string;
  sm: string;
  full: string;
  pins: HomepageSamplePin[];
  main?: boolean;
};

export type HomepageSampleCar = {
  id: string;
  makeModel: string;
  trim: string;
  year: number;
  vin: string;
  plate: string;
  prevPlate: string;
  fuelKey: string;
  bodyKey: string;
  colorKey: string;
  engineCc: number;
  engineHp: number;
  engineFuel: "diesel" | "petrol";
  transmission: "automatic" | "cvt" | "dct";
  transmissionSpeeds?: number;
  photos: HomepageSamplePhoto[];
  odoPhoto?: string;
};

type Translate = (key: string) => string;

const fill = (template: string, vars: Record<string, string>) =>
  Object.entries(vars).reduce((acc, [key, value]) => acc.replaceAll(`{${key}}`, value), template);

function sampleLocale(language: string): string {
  if (language === "ru") return "ru-RU";
  return "en-US";
}

export function formatHomepageSampleNumber(n: number, language: string): string {
  return new Intl.NumberFormat(sampleLocale(language)).format(n);
}

export function formatHomepageSampleKm(n: number, language: string, t: Translate): string {
  return fill(t("kv_hs_km"), { n: formatHomepageSampleNumber(n, language) });
}

export function homepageSampleEngine(car: HomepageSampleCar, language: string, t: Translate): string {
  return fill(t("kv_hs_engine"), {
    cc: formatHomepageSampleNumber(car.engineCc, language),
    fuel: t(car.engineFuel === "diesel" ? "kv_hs_fuel_diesel" : "kv_hs_fuel_petrol"),
    hp: formatHomepageSampleNumber(car.engineHp, language),
  });
}

export function homepageSampleEngineShort(car: HomepageSampleCar, language: string, t: Translate): string {
  return fill(t("kv_hs_engine_short"), { cc: formatHomepageSampleNumber(car.engineCc, language) });
}

export function homepageSampleTransmission(car: HomepageSampleCar, t: Translate): string {
  if (car.transmission === "cvt") return t("kv_hs_trans_cvt");
  const key = car.transmission === "dct" ? "kv_hs_trans_dct" : "kv_hs_trans_auto";
  return fill(t(key), { n: String(car.transmissionSpeeds ?? "") });
}

export function homepageSampleAlt(car: HomepageSampleCar, t: Translate): string {
  return t(`kv_hs_alt_${car.id.replaceAll("-", "_")}`);
}

const LAST_KEY = "kvc-home-sample-car";

const AUDI_PHOTOS: HomepageSamplePhoto[] = [
  {
    key: "p1",
    sm: "/kvd/cars/audi-a6-sm.webp",
    full: "/kvd/cars/audi-a6.webp",
    main: true,
    pins: [
      { tone: "r", x: "20%", y: "80%", no: 1, label: "kv_sr_pin1" },
      { tone: "b", x: "36%", y: "36%", no: 2, label: "kv_sr_pin2" },
      { tone: "a", x: "92%", y: "36%", no: 4, label: "kv_sr_pin4" },
    ],
  },
  {
    key: "p2",
    sm: "/kvd/cars/audi-a6-front-sm.webp",
    full: "/kvd/cars/audi-a6-front.webp",
    pins: [
      { tone: "r", x: "50%", y: "84%", no: 1, label: "kv_sr_pin1" },
      { tone: "b", x: "50%", y: "40%", no: 2, label: "kv_sr_pin2" },
    ],
  },
  {
    key: "p3",
    sm: "/kvd/cars/audi-a6-rear-sm.webp",
    full: "/kvd/cars/audi-a6-rear.webp",
    pins: [{ tone: "b", x: "50%", y: "76%", no: 5, label: "kv_sr_pin5" }],
  },
  { key: "p4", sm: "/kvd/cars/audi-a6-trunk-sm.webp", full: "/kvd/cars/audi-a6-trunk.webp", pins: [] },
  { key: "p5", sm: "/kvd/cars/audi-a6-odo-sm.webp", full: "/kvd/cars/audi-a6-odo.webp", pins: [] },
  { key: "p6", sm: "/kvd/cars/audi-a6-interior-sm.webp", full: "/kvd/cars/audi-a6-interior.webp", pins: [] },
];

function singlePhoto(sm: string, full: string): HomepageSamplePhoto[] {
  return [{ key: "p1", sm, full, main: true, pins: [] }];
}

export const HOMEPAGE_SAMPLE_CARS: HomepageSampleCar[] = [
  {
    id: "audi-a6",
    makeModel: "Audi A6",
    trim: "Audi A6 40 TDI",
    year: 2020,
    vin: "WAUZZZF2XLN012845",
    plate: "34나 7812",
    prevPlate: "12가 3456",
    fuelKey: "fuel_diesel",
    bodyKey: "body_sedan",
    colorKey: "color_white",
    engineCc: 1968,
    engineHp: 204,
    engineFuel: "diesel",
    transmission: "automatic",
    transmissionSpeeds: 7,
    photos: AUDI_PHOTOS,
    odoPhoto: "/kvd/cars/audi-a6-odo-sm.webp",
  },
  {
    id: "bmw-5",
    makeModel: "BMW 520d",
    trim: "BMW 520d Luxury",
    year: 2019,
    vin: "WBAJA7C50KB248190",
    plate: "21로 4581",
    prevPlate: "08가 2290",
    fuelKey: "fuel_diesel",
    bodyKey: "body_sedan",
    colorKey: "color_blue",
    engineCc: 1995,
    engineHp: 190,
    engineFuel: "diesel",
    transmission: "automatic",
    transmissionSpeeds: 8,
    photos: singlePhoto("/kvd/cars/bmw-5-sm.webp", "/kvd/cars/bmw-5.webp"),
  },
  {
    id: "kia-sportage",
    makeModel: "Kia Sportage",
    trim: "Kia Sportage 2.0 CRDi",
    year: 2016,
    vin: "KNAPN81BBG7128043",
    plate: "47구 1903",
    prevPlate: "15나 6621",
    fuelKey: "fuel_diesel",
    bodyKey: "body_suv",
    colorKey: "color_white",
    engineCc: 1995,
    engineHp: 184,
    engineFuel: "diesel",
    transmission: "automatic",
    transmissionSpeeds: 6,
    photos: singlePhoto("/kvd/cars/kia-sportage-sm.webp", "/kvd/cars/kia-sportage.webp"),
  },
  {
    id: "mb-glc",
    makeModel: "Mercedes-Benz GLC",
    trim: "Mercedes-Benz GLC 300 Coupe",
    year: 2018,
    vin: "WDC0G8JB5KF318472",
    plate: "19허 7044",
    prevPlate: "33도 1186",
    fuelKey: "fuel_petrol",
    bodyKey: "body_suv",
    colorKey: "color_gray",
    engineCc: 1991,
    engineHp: 258,
    engineFuel: "petrol",
    transmission: "automatic",
    transmissionSpeeds: 9,
    photos: singlePhoto("/kvd/cars/mb-glc-sm.webp", "/kvd/cars/mb-glc.webp"),
  },
  {
    id: "renault-qm6",
    makeModel: "Renault QM6",
    trim: "Renault QM6 2.0 dCi",
    year: 2018,
    vin: "KNME5C2H1KP406218",
    plate: "62다 3375",
    prevPlate: "11서 9042",
    fuelKey: "fuel_diesel",
    bodyKey: "body_suv",
    colorKey: "color_blue",
    engineCc: 1995,
    engineHp: 177,
    engineFuel: "diesel",
    transmission: "cvt",
    photos: singlePhoto("/kvd/cars/renault-qm6-sm.webp", "/kvd/cars/renault-qm6.webp"),
  },
  {
    id: "hyundai-grandeur",
    makeModel: "Hyundai Grandeur",
    trim: "Hyundai Grandeur 2.4",
    year: 2018,
    vin: "KMHF341DBJA582174",
    plate: "28부 6510",
    prevPlate: "06오 7734",
    fuelKey: "fuel_petrol",
    bodyKey: "body_sedan",
    colorKey: "color_black",
    engineCc: 2359,
    engineHp: 190,
    engineFuel: "petrol",
    transmission: "automatic",
    transmissionSpeeds: 6,
    photos: singlePhoto("/demo-cars/hyundai-grandeur.jpg", "/demo-cars/hyundai-grandeur.jpg"),
  },
  {
    id: "kia-k8",
    makeModel: "Kia K8",
    trim: "Kia K8 2.5",
    year: 2022,
    vin: "KNAG6412BN5129460",
    plate: "53저 2088",
    prevPlate: "17거 4419",
    fuelKey: "fuel_petrol",
    bodyKey: "body_sedan",
    colorKey: "color_white",
    engineCc: 2497,
    engineHp: 198,
    engineFuel: "petrol",
    transmission: "automatic",
    transmissionSpeeds: 8,
    photos: singlePhoto("/demo-cars/kia-k8.jpg", "/demo-cars/kia-k8.jpg"),
  },
  {
    id: "hyundai-tucson",
    makeModel: "Hyundai Tucson",
    trim: "Hyundai Tucson 1.6 T-GDi",
    year: 2019,
    vin: "KMHJ381ABKU739251",
    plate: "41소 8826",
    prevPlate: "24무 1507",
    fuelKey: "fuel_petrol",
    bodyKey: "body_suv",
    colorKey: "color_white",
    engineCc: 1591,
    engineHp: 177,
    engineFuel: "petrol",
    transmission: "dct",
    transmissionSpeeds: 7,
    photos: singlePhoto("/demo-cars/hyundai-tucson.jpg", "/demo-cars/hyundai-tucson.jpg"),
  },
];

export const DEFAULT_HOMEPAGE_SAMPLE_CAR = HOMEPAGE_SAMPLE_CARS[0]!;

export function pickHomepageSampleCar(
  previousId?: string | null,
  random: () => number = Math.random,
): HomepageSampleCar {
  const pool = previousId
    ? HOMEPAGE_SAMPLE_CARS.filter((car) => car.id !== previousId)
    : HOMEPAGE_SAMPLE_CARS;
  const list = pool.length > 0 ? pool : HOMEPAGE_SAMPLE_CARS;
  return list[Math.floor(random() * list.length)] ?? DEFAULT_HOMEPAGE_SAMPLE_CAR;
}

export function makeHomepageReportNo(now = new Date(), random: () => number = Math.random): string {
  const yy = String(now.getFullYear()).slice(2);
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  const seq = String(1000 + Math.floor(random() * 9000));
  return `KVC-${yy}${mm}${dd}-${seq}`;
}

let chosenCar: HomepageSampleCar | null = null;
let chosenReportNo: string | null = null;

/** One car and report number for the current homepage visit. */
export function resolveHomepageSample(): { car: HomepageSampleCar; reportNo: string } {
  if (typeof window === "undefined") {
    return { car: DEFAULT_HOMEPAGE_SAMPLE_CAR, reportNo: "KVC-250418-7731" };
  }
  if (!chosenCar) {
    let previous: string | null = null;
    try {
      previous = sessionStorage.getItem(LAST_KEY);
    } catch {
      previous = null;
    }
    chosenCar = pickHomepageSampleCar(previous);
    chosenReportNo = makeHomepageReportNo();
    try {
      sessionStorage.setItem(LAST_KEY, chosenCar.id);
    } catch {
      /* private mode */
    }
  }
  return { car: chosenCar, reportNo: chosenReportNo ?? makeHomepageReportNo() };
}

export function homepageSampleAsset(path: string, base = ""): string {
  return `${base}${path}`;
}
