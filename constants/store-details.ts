// Mock store profiles for /store/[slug]. Replace with the store API
// once it exists. A store's branches are the map stores sharing its slug.

import { listings } from "@/constants/marketplace";
import { mapStores, type MapStore } from "@/constants/nearby-stores";

type Text = { en: string; ar: string };

export type StoreReview = {
  id: string;
  author: Text;
  /** ISO date */
  date: string;
  rating: number;
  bought: Text;
  body: Text;
  reply?: Text;
};

export type StoreDetails = {
  /** "unavailable": paused or suspended; the page shows similar listings */
  status: "active" | "unavailable";
  nameAr: string;
  /** Gold karats the store prices, as the prices API names them */
  karats: string[];
  /** The store's usual making charge, in percent over the live gold price */
  making: number;
  cover: string;
  tier?: string;
  founded: number;
  /** ISO date the store joined Dallal Hoolee */
  joined: string;
  /** Hour (0–23) every branch opens; they close at their own closesAt */
  opensAt: number;
  responseRate: number;
  itemsSold: number;
  followers: number;
  /** Percent of reviews per star, 5 star first */
  distribution: [number, number, number, number, number];
  subScores: { accuracy: number; speed: number; fairness: number };
  policies: { returns: Text; certificates: Text; delivery: Text };
  about: Text;
  specializations: Text[];
  brands: string[];
  photos: string[];
  licence: { masked: string; issuer: Text };
};

const reviews: StoreReview[] = [
  {
    id: "r1",
    author: { en: "Khalid A.", ar: "خالد أ." },
    date: "2026-10-28",
    rating: 5,
    bought: { en: "22K bracelet", ar: "سوار عيار 22" },
    body: {
      en: "Price on the listing matched the counter exactly, and the weight was the same on their scale and mine. Easy visit.",
      ar: "السعر في الإعلان طابق سعر المحل تماماً، والوزن كان نفسه على ميزانهم وميزاني. زيارة سهلة.",
    },
    reply: {
      en: "Thank you Khalid, we hope your wife enjoys it.",
      ar: "شكراً خالد، نتمنى أن ينال إعجاب زوجتك.",
    },
  },
  {
    id: "r2",
    author: { en: "Maryam S.", ar: "مريم س." },
    date: "2026-10-21",
    rating: 5,
    bought: { en: "Bridal set", ar: "طقم عروس" },
    body: {
      en: "They answered on chat within minutes and held the set for me until the weekend. The certificate was ready when I arrived.",
      ar: "ردّوا في المحادثة خلال دقائق وحجزوا الطقم لي حتى نهاية الأسبوع. الشهادة كانت جاهزة عند وصولي.",
    },
  },
  {
    id: "r3",
    author: { en: "Omar R.", ar: "عمر ر." },
    date: "2026-10-14",
    rating: 4,
    bought: { en: "10 g gold bar", ar: "سبيكة ذهب 10 غرام" },
    body: {
      en: "Fair premium over spot and a quick process. The shop was busy so I waited about 15 minutes.",
      ar: "علاوة معقولة فوق السعر الفوري وإجراءات سريعة. المحل كان مزدحماً فانتظرت نحو 15 دقيقة.",
    },
  },
  {
    id: "r4",
    author: { en: "Noura F.", ar: "نورة ف." },
    date: "2026-10-02",
    rating: 5,
    bought: { en: "Diamond ring", ar: "خاتم ألماس" },
    body: {
      en: "Honest about the stone grade and did not push me to upgrade. I would buy here again.",
      ar: "كانوا صادقين في درجة الحجر ولم يضغطوا عليّ لشراء الأغلى. سأشتري منهم مجدداً.",
    },
    reply: { en: "We appreciate it, Noura.", ar: "نقدّر ذلك يا نورة." },
  },
  {
    id: "r5",
    author: { en: "Hassan M.", ar: "حسن م." },
    date: "2026-09-25",
    rating: 3,
    bought: { en: "21K chain", ar: "سلسلة عيار 21" },
    body: {
      en: "Good quality, but the making charge was higher than I expected from the chat. They explained why and I still bought it.",
      ar: "جودة جيدة، لكن المصنعية كانت أعلى مما توقعت من المحادثة. شرحوا السبب واشتريتها على أي حال.",
    },
  },
  {
    id: "r6",
    author: { en: "Fahad Q.", ar: "فهد ق." },
    date: "2026-08-22",
    rating: 5,
    bought: { en: "Watch", ar: "ساعة" },
    body: {
      en: "Papers and box as described. They let me have it checked by my own watchmaker first.",
      ar: "الأوراق والعلبة كما في الوصف. سمحوا لي بفحصها عند ساعاتيّ الخاص أولاً.",
    },
  },
  {
    id: "r7",
    author: { en: "Sami L.", ar: "سامي ل." },
    date: "2026-08-01",
    rating: 4,
    bought: { en: "Necklace", ar: "قلادة" },
    body: {
      en: "Good selection and prices clearly shown. Parking nearby is difficult.",
      ar: "تشكيلة جيدة والأسعار واضحة. المواقف القريبة صعبة.",
    },
  },
  {
    id: "r8",
    author: { en: "Dana W.", ar: "دانة و." },
    date: "2026-07-19",
    rating: 5,
    bought: { en: "Bangles", ar: "أساور" },
    body: {
      en: "Third purchase here. The invoice always lists weight, karat and making charge separately.",
      ar: "ثالث عملية شراء هنا. الفاتورة دائماً تذكر الوزن والعيار والمصنعية بشكل منفصل.",
    },
  },
];

const defaults: StoreDetails = {
  status: "active",
  nameAr: "",
  karats: ["24", "22", "21", "18"],
  making: 8,
  cover: "/listing-ring.webp",
  founded: 2012,
  joined: "2024-09-01",
  opensAt: 10,
  responseRate: 92,
  itemsSold: 260,
  followers: 1840,
  distribution: [86, 10, 3, 1, 0],
  subScores: { accuracy: 4.8, speed: 4.7, fairness: 4.6 },
  policies: {
    returns: {
      en: "7-day exchange on unworn pieces with the original invoice.",
      ar: "استبدال خلال 7 أيام للقطع غير المستعملة مع الفاتورة الأصلية.",
    },
    certificates: {
      en: "Every piece comes with an invoice listing weight, karat and making charge.",
      ar: "كل قطعة مع فاتورة تذكر الوزن والعيار والمصنعية.",
    },
    delivery: {
      en: "Delivers anywhere within the UAE.",
      ar: "التوصيل إلى أي مكان داخل الإمارات.",
    },
  },
  about: {
    en: "Gold and diamond jewellery, weighed and priced in front of you.",
    ar: "مجوهرات ذهب وألماس، نزنها ونسعّرها أمامك.",
  },
  specializations: [
    { en: "Gold jewellery", ar: "مجوهرات ذهب" },
    { en: "Bridal sets", ar: "أطقم عرائس" },
  ],
  brands: [],
  // The first is shown large, beside two rows of two
  photos: [
    "/listing-bracelet.webp",
    "/listing-necklace.webp",
    "/listing-earrings.webp",
    "/listing-set-6.webp",
    "/listing-set-1.webp",
  ],
  licence: {
    masked: "C••••42",
    issuer: {
      en: "Dubai Department of Economy and Tourism",
      ar: "دائرة الاقتصاد والسياحة في دبي",
    },
  },
};

const details: Record<string, Partial<StoreDetails>> = {
  "horological-house": {
    nameAr: "دار الساعات",
    making: 10,
    tier: "Diamond VIP",
    founded: 2015,
    responseRate: 94,
    itemsSold: 410,
    followers: 3070,
    distribution: [91, 8, 1, 0, 0],
    subScores: { accuracy: 5, speed: 4.8, fairness: 4.7 },
    policies: {
      returns: {
        en: "7-day return if the watch fails authentication by a third party.",
        ar: "إرجاع خلال 7 أيام إذا لم تجتز الساعة فحص التوثيق لدى طرف ثالث.",
      },
      certificates: {
        en: "Papers, box and a 12-month store warranty.",
        ar: "الأوراق والعلبة وضمان المتجر لمدة 12 شهراً.",
      },
      delivery: defaults.policies.delivery,
    },
    about: {
      en: "Pre-owned and new luxury watches, authenticated by our in-house watchmaker. Every watch has a 12-month warranty.",
      ar: "ساعات فاخرة جديدة ومستعملة، يوثّقها ساعاتيّنا في المتجر. كل ساعة بضمان 12 شهراً.",
    },
    specializations: [
      { en: "Luxury watches", ar: "ساعات فاخرة" },
      { en: "Vintage", ar: "كلاسيكية" },
      { en: "Servicing", ar: "صيانة" },
    ],
    brands: ["Rolex", "Patek Philippe", "Audemars Piguet", "Omega"],
  },
  "al-faris-jewellers": {
    nameAr: "مجوهرات الفارس",
    founded: 1998,
    responseRate: 97,
    itemsSold: 1240,
    followers: 5210,
    distribution: [88, 9, 2, 1, 0],
  },
  "premium-timepieces": {
    nameAr: "بريميوم للساعات",
    founded: 2017,
    brands: ["Rolex", "Cartier", "Omega"],
  },
  // Shows the "currently unavailable" state
  "pearl-gem-gallery": {
    status: "unavailable",
    nameAr: "معرض اللؤلؤ والأحجار",
    founded: 2019,
  },
  "gulf-bullion": { nameAr: "الخليج للسبائك", founded: 2010 },
};

export function getStoreProfile(slug: string) {
  const branches: MapStore[] = mapStores.filter((s) => s.slug === slug);
  if (branches.length === 0) return null;

  return {
    // Name, logo, rating and rates are the same on every branch
    store: branches[0],
    branches,
    details: { ...defaults, ...details[slug] },
    listings: listings.filter((l) => l.store === slug),
    reviews,
  };
}

// Other stores' listings in the store's categories (most viewed first), for
// an unavailable store's page; the listings API will provide these
export function getSimilarListings(slug: string, limit = 4) {
  const categories = new Set(
    listings.filter((l) => l.store === slug).map((l) => l.category),
  );
  return listings
    .filter((l) => l.store !== slug && !l.reserved)
    .sort(
      (a, b) =>
        Number(categories.has(b.category)) - Number(categories.has(a.category)) ||
        b.views - a.views,
    )
    .slice(0, limit);
}

export type StoreProfile = NonNullable<ReturnType<typeof getStoreProfile>>;
