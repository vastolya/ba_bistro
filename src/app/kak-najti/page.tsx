import { PageHero } from "@/components/PageHero";
import { GoalLink } from "@/components/GoalLink";
import { LazyYandexMap } from "@/components/LazyYandexMap";
import { pageMetadata } from "@/lib/seo";
import { fullAddress, site, yandexMapUrl, yandexRouteUrl } from "@/content/site";

export const metadata = pageMetadata({
  title: "Как добраться до ресторана БА в Манжероке — адрес и парковка",
  description:
    "Адрес, вход от подъёмника, парковка и маршрут из Горно-Алтайска, Барнаула и Новосибирска. Часы работы и телефон.",
  path: "/kak-najti",
});

// TODO(заказчик): время в пути и ориентиры — сверить с реальным маршрутом.
const routes = [
  { from: "Из Горно-Алтайска", time: "≈ 30 минут", text: "По Чуйскому тракту на юг до села Озёрное, поворот к курорту «Манжерок»." },
  { from: "Из Барнаула", time: "≈ 4 часа", text: "По трассе Р-256 (Чуйский тракт) через Бийск и Майму до Озёрного." },
  { from: "Из Новосибирска", time: "≈ 7 часов", text: "По Р-256 через Барнаул и Бийск. Удобно заехать на обед по дороге на Алтай." },
];

export default function HowToFindPage() {
  return (
    <main>
      <PageHero
        crumbs={[{ name: "Как найти", path: "/kak-najti" }]}
        kicker="Ба ждёт, дорогу покажем"
        title="Как найти БА"
        lead={
          <p>
            Мы на курорте «Манжерок», у нижней станции подъёмника, в селе Озёрное. От парковки курорта — пара минут пешком.
          </p>
        }
        illustration="walking-grandma"
      />

      <section aria-labelledby="contacts-title" className="px-4 pb-16 sm:px-8 md:pb-24">
        <div className="mx-auto grid max-w-[85rem] gap-8 lg:grid-cols-[1fr_1.4fr]">
          <div className="flex flex-col gap-6">
            <h2 id="contacts-title" className="sr-only">Адрес и контакты</h2>
            <dl className="grid gap-5">
              <div>
                <dt className="label">Адрес</dt>
                <dd className="mt-1 text-h4">
                  <address className="not-italic">{fullAddress}</address>
                </dd>
              </div>
              <div>
                <dt className="label">Часы работы</dt>
                {site.hours.map((h) => (
                  <dd key={h.label} className="mt-1 text-h4">
                    {h.label}: {h.opens} – {h.closes}
                  </dd>
                ))}
              </div>
              <div>
                <dt className="label">Телефон</dt>
                <dd className="mt-1 text-h4">
                  <GoalLink goal="phone_click" href={`tel:${site.phone.tel}`} className="underline underline-offset-4">
                    {site.phone.display}
                  </GoalLink>
                </dd>
              </div>
            </dl>
            <div className="flex flex-wrap items-center gap-5">
              <GoalLink goal="route_click" href={yandexRouteUrl} target="_blank" rel="noopener" className="hand-button">
                Построить маршрут
              </GoalLink>
              <GoalLink goal="route_click" href={yandexMapUrl} target="_blank" rel="noopener" className="hand-button-outline">
                Открыть в Яндекс Картах
              </GoalLink>
            </div>
          </div>
          <LazyYandexMap lat={site.geo.lat} lon={site.geo.lon} title="Ресторан БА на Яндекс Карте" />
        </div>
      </section>

      <section aria-labelledby="routes-title" className="bg-cream-3 px-4 py-16 sm:px-8 md:py-24">
        <div className="mx-auto max-w-[85rem]">
          <h2 id="routes-title" className="title-section">Как доехать до Манжерока</h2>
          <ul className="mt-8 grid gap-5 md:grid-cols-3">
            {routes.map((r) => (
              <li key={r.from} className="rounded-3xl bg-paper p-6">
                <h3 className="title-card">{r.from}</h3>
                <p className="title-kicker mt-1">{r.time}</p>
                <p className="mt-3 text-small">{r.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="parking-title" className="px-4 py-16 sm:px-8 md:py-24">
        <div className="mx-auto grid max-w-[85rem] gap-8 md:grid-cols-2">
          <div>
            <h2 id="parking-title" className="title-section">Парковка</h2>
            {/* TODO(заказчик): условия парковки */}
            <p className="mt-4 max-w-xl">
              Оставьте машину на парковке курорта у нижней станции. Зимой берите тёплую обувь: от парковки идти по снегу.
            </p>
          </div>
          <div>
            <h2 className="title-section">Ориентир</h2>
            {/* TODO(заказчик): фото фасада и точный ориентир входа */}
            <p className="mt-4 max-w-xl">
              Ищите вывеску «БА» и бабушку с тарелкой на фасаде. Рядом — блинная под навесом.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
