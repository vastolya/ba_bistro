/**
 * Единый источник данных о ресторане (NAP: название, адрес, телефон).
 * Эти значения попадают в вёрстку, Schema.org и метатеги — меняем только здесь,
 * чтобы сайт совпадал с карточками в Яндекс Картах, 2ГИС и Google.
 *
 * Телефон, вход и путь от парковки — с листовки ресторана (18.12.2026). Часы и карточка на Яндекс Картах — от заказчика (30.12.2026).
 */
export const site = {
  name: "БА",
  legalName: "ООО «ОБЛАКА»", // реквизиты — из договора (раздел 10)
  inn: "0400031490",
  ogrn: "1260400001872",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://ba.cafe",
  slogan: "Ба, мне три!",
  positioning:
    "Новый премиум-формат с котлетками Вагю: ресторан и кафе у подъёмника «Восход» на курорте Манжерок в селе Озёрное. Котлетки Вагю и лосось терияки на гриле, атмосфера каникул у бабушки.",
  cuisine: ["Русская", "Гриль"],
  priceRange: "₽₽",
  phone: {
    display: "+7 (495) 130-07-60",
    tel: "+74951300760",
  },
  email: "ba@wrf.su",
  /** Обращения по персональным данным и отзыв согласия — из политики заказчика. */
  privacyEmail: "privacy@wrf.su",
  telegram: "https://t.me/ba_manjerok",
  max: "https://max.ru/", // TODO(заказчик): ссылка на профиль или чат в MAX
  address: {
    // Адрес подтверждён заказчиком 15.12.2026.
    street: "микрорайон Курорт Манжерок, здание 19, строение 1",
    locality: "село Озёрное",
    settlement: "Манжерокское сельское поселение",
    region: "Республика Алтай",
    district: "Майминский район",
    postalCode: "649113", // TODO: сверить
    country: "RU",
  },
  /** Сам ресторан, на горе у подъёмника «Восход», — из его карточки на Яндекс Картах. */
  geo: { lat: 51.79964, lon: 85.827352 },
  /** Курорт «Манжерок» внизу: сюда строим маршрут на машине, до самой Ба дороги нет. */
  resortGeo: { lat: 51.8167, lon: 85.8081 },
  /** Номер карточки ресторана на Яндекс Картах. */
  yandexOrgId: "167473979321",
  hours: [
    { days: ["Mo", "Tu", "We", "Th"], label: "Пн – Чт", opens: "11:00", closes: "17:00" },
    { days: ["Fr", "Sa", "Su"], label: "Пт – Вс", opens: "11:00", closes: "22:00" },
  ],
  social: [] as string[], // TODO(заказчик): ссылки на ВК, Telegram-канал — пойдут в sameAs
} as const;

/** Коротко, для глаз гостя: регион и район и так понятны. Полный — в fullAddress (Schema.org, «Как найти»). */
export const shortAddress = `${site.address.locality}, ${site.address.street.replace("микрорайон Курорт Манжерок", "курорт «Манжерок»")}`;
export const fullAddress = `${site.address.region}, ${site.address.district}, ${site.address.settlement}, ${site.address.locality}, ${site.address.street}`;

export const yandexRouteUrl = `https://yandex.ru/maps/?rtext=~${site.resortGeo.lat},${site.resortGeo.lon}&rtt=auto`;
/** Карточка ресторана на Яндекс Картах. */
export const yandexPlaceUrl = `https://yandex.ru/maps/org/ba/${site.yandexOrgId}/`;

/** Меню — PDF-файл, его обновляет заказчик сам, заменой public/menu.pdf. */
export const menuPdf = "/menu.pdf";

/**
 * События скрыты до готовности раздела (решение заказчика, 27.12.2026). false убирает пункт меню, блок на главной
 * и адреса из sitemap, а /sobytiya и страницы событий временно ведут на главную (next.config.ts).
 * Вернуть всё — поставить true и пересобрать.
 */
export const eventsEnabled: boolean = false;

/** Шапка, мобильное меню и подвал: еда, дорога, события, группы (корпоративы, банкеты — «Партнёрам») и карьера. */
export const nav = [
  { href: menuPdf, label: "Меню" },
  { href: "/kak-najti", label: "Как найти" },
  ...(eventsEnabled ? [{ href: "/sobytiya", label: "События" }] : []),
  { href: "/partneram", label: "Партнёрам" },
  { href: "/rabota", label: "Карьера" },
];

/** Пользовательское соглашение — документ заказчика (ссылка из ТЗ страницы «Карьера»). */
export const userAgreementUrl = "https://docs.google.com/document/d/1tERB9_FUssmbxxmZRvEC8w9T7llWEJnx/edit?usp=sharing";
