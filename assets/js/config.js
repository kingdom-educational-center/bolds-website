/*
 * Bolds — saytdagi barcha oʻzgaruvchan biznes maʼlumotlar.
 * Boʻsh qoldirilgan kontakt saytda koʻrsatilmaydi.
 */
window.BOLDS_CONFIG = {
  // Arizalar yuboriladigan server manzili (POST JSON). null boʻlsa, foydalanuvchiga
  // Telegram / telefon orqali bogʻlanish taklif qilinadi.
  // DIQQAT: bu yerga hech qachon bot token yozmang — fayl hammaga ochiq.
  LEAD_ENDPOINT: "/leads/bolds",

  contacts: {
    phone: "+998 77 000 22 00",
    phone2: "",       // TODO: qoʻshimcha telefon
    telegram: "",     // TODO: https://t.me/... (kanal yoki menejer)
    telegramBot: "",  // TODO: https://t.me/... (arizalar boti)
    instagram: "",    // TODO: https://instagram.com/...
    email: "",        // TODO: elektron pochta
    address: { uz: "Toshkent, Chilonzor tumani, Furqat koʻchasi, 11A", ru: "г. Ташкент, Чиланзарский р-н, ул.\u00a0Фуркат, 11А", en: "11A Furqat street, Chilanzar district, Tashkent" },
    hours: { uz: "Du–Ju 09:00–17:00", ru: "Пн–Пт 09:00–17:00", en: "Mon–Fri 09:00–17:00" },
    mapUrl: "https://yandex.uz/maps/?pt=69.24510,41.30813&z=17&l=map",
    legalName: "",    // TODO: yuridik nom (MChJ ...)
  },

  // Hero ostidagi ishonch qatori. Tillar soni, xizmatlar soni, notarial tasdiq, NDA va ish vaqti avtomatik chiqadi.
  // Bu yerga qoʻshimcha, faqat haqiqiy raqamlar yoziladi.
  // Namuna: { value: "10", label: { uz: "yil tajriba", ru: "лет опыта", en: "years of experience" } }
  stats: [],

  // Fikrlar. Faqat haqiqiy va ruxsat olingan. Boʻsh boʻlsa, boʻlim yashiriladi.
  // Namuna: { text: { uz: "", ru: "", en: "" }, name: "", role: "" }
  reviews: [],

  // Mijoz tashkilotlar (faqat ruxsati bilan). Boʻsh boʻlsa, boʻlim yashiriladi.
  // Namuna: "Tashkilot nomi" yoki logotip bilan:
  // { name: "Tashkilot nomi", logo: "assets/img/clients/nom.svg", width: 160, height: 48 }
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

  // "Narxlar" jadvali. price: null — "Narxini soʻrash" tugmasi; raqam (soʻmda) — "… soʻmdan" koʻrsatiladi.
  // service — tugma bosilganda formada tanlanadigan xizmat. Hujjat nomlari: i18n.js, priceList.items.
  // TODO: haqiqiy narxlarni egasi tasdiqlagandan keyin yozing.
  priceList: [
    { id: "passport",    service: "written", price: null },
    { id: "diploma",     service: "written", price: null },
    { id: "civil",       service: "written", price: null },
    { id: "poa",         service: "notary",  price: null },
    { id: "certificate", service: "written", price: null },
    { id: "contract",    service: "specialized", price: null },
    { id: "financial",   service: "specialized", price: null },
  ],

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
