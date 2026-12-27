/*
 * Bolds — saytdagi barcha oʻzgaruvchan biznes maʼlumotlar.
 * Boʻsh qoldirilgan kontakt saytda koʻrsatilmaydi.
 */
window.BOLDS_CONFIG = {
  // Arizalar yuboriladigan server manzili (POST JSON). null boʻlsa, foydalanuvchiga
  // Telegram / telefon orqali bogʻlanish taklif qilinadi.
  // DIQQAT: bu yerga hech qachon bot token yozmang — fayl hammaga ochiq.
  LEAD_ENDPOINT: null,

  contacts: {
    phone: "",        // TODO: asosiy telefon, masalan "+998 XX XXX XX XX"
    phone2: "",       // TODO: qoʻshimcha telefon
    telegram: "",     // TODO: https://t.me/... (kanal yoki menejer)
    telegramBot: "",  // TODO: https://t.me/... (arizalar boti)
    instagram: "",    // TODO: https://instagram.com/...
    email: "",        // TODO: elektron pochta
    address: { uz: "", ru: "", en: "" }, // TODO: ofis manzili (3 tilda)
    hours: { uz: "", ru: "", en: "" },   // TODO: ish vaqti (3 tilda)
    mapUrl: "",       // TODO: xarita havolasi
    legalName: "",    // TODO: yuridik nom (MChJ ...)
  },

  // Hero ostidagi raqamlar. Faqat haqiqiy maʼlumot yozing. Boʻsh boʻlsa, qator yashiriladi.
  // Namuna: { value: "10", label: { uz: "yil tajriba", ru: "лет опыта", en: "years of experience" } }
  stats: [],

  // Fikrlar. Faqat haqiqiy va ruxsat olingan. Boʻsh boʻlsa, koʻrsatilmaydi.
  // Namuna: { text: { uz: "", ru: "", en: "" }, name: "", role: "" }
  testimonials: [],

  // Mijoz tashkilotlar nomlari (faqat ruxsati bilan). Namuna: "Tashkilot nomi"
  clients: [],

  // group — narx guruhi (pricing.perPage kaliti).
  languages: [
    { code: "uz", group: "base",    name: { uz: "Oʻzbek",   ru: "Узбекский",   en: "Uzbek" } },
    { code: "ru", group: "base",    name: { uz: "Rus",      ru: "Русский",     en: "Russian" } },
    { code: "en", group: "english", name: { uz: "Ingliz",   ru: "Английский",  en: "English" } },
    { code: "de", group: "europe",  name: { uz: "Nemis",    ru: "Немецкий",    en: "German" } },
    { code: "fr", group: "europe",  name: { uz: "Fransuz",  ru: "Французский", en: "French" } },
    { code: "es", group: "europe",  name: { uz: "Ispan",    ru: "Испанский",   en: "Spanish" } },
    { code: "it", group: "europe",  name: { uz: "Italyan",  ru: "Итальянский", en: "Italian" } },
    { code: "tr", group: "europe",  name: { uz: "Turk",     ru: "Турецкий",    en: "Turkish" } },
    { code: "ar", group: "east",    name: { uz: "Arab",     ru: "Арабский",    en: "Arabic" } },
    { code: "zh", group: "east",    name: { uz: "Xitoy",    ru: "Китайский",   en: "Chinese" } },
    { code: "ko", group: "east",    name: { uz: "Koreys",   ru: "Корейский",   en: "Korean" } },
    { code: "ja", group: "east",    name: { uz: "Yapon",    ru: "Японский",    en: "Japanese" } },
    { code: "kk", group: "central", name: { uz: "Qozoq",    ru: "Казахский",   en: "Kazakh" } },
    { code: "ky", group: "central", name: { uz: "Qirgʻiz",  ru: "Киргизский",  en: "Kyrgyz" } },
    { code: "tg", group: "central", name: { uz: "Tojik",    ru: "Таджикский",  en: "Tajik" } },
    { code: "fa", group: "east",    name: { uz: "Fors",     ru: "Персидский",  en: "Persian" } },
  ],

  // Xizmatlar (matnlar i18n.js ichida, id boʻyicha).
  services: ["written", "notary", "apostille", "specialized", "interpreting", "localization"],

  // Kalkulyator. enabled: false boʻlsa, narx oʻrniga "soʻrov boʻyicha" chiqadi.
  pricing: {
    enabled: false,
    // TODO: haqiqiy narxlar — quyidagi barcha raqamlar vaqtinchalik namuna (UZS).
    // Bir sahifa narxi. Juftlikda ikki tilning qimmatroq guruhi olinadi.
    perPage: { base: 40000, english: 60000, central: 60000, europe: 80000, east: 120000 },
    // Hujjat turi koeffitsiyenti. null — sahifalab hisoblanmaydi (faqat soʻrov boʻyicha).
    types: { personal: 1, general: 1, legal: 1.3, financial: 1.3, technical: 1.4, localization: null, interpreting: null },
    urgency: { standard: 1, urgent: 1.5, express: 2 },
    notaryFee: 100000, // TODO: haqiqiy narx (bitta hujjat uchun)
  },
};
