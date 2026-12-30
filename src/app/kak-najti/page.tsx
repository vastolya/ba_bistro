import { FindMap } from "@/components/FindMap";
import { GoalLink } from "@/components/GoalLink";
import { JsonLd } from "@/components/JsonLd";
import { MountainScene } from "@/components/MountainScene";
import { YandexMap } from "@/components/YandexMap";
import { breadcrumbJsonLd, contactPageJsonLd, ogImage, pageMetadata } from "@/lib/seo";
import { shortAddress, site, yandexPlaceUrl, yandexRouteUrl } from "@/content/site";
import "./najti.css";

const title = "Как добраться до ресторана БА в Манжероке — адрес на карте, телефон";
const description =
  `Контакты ресторана БА — ${site.address.region}, село Озёрное, курорт Манжерок, здание 19, строение 1, телефон: ${site.phone.display}.`;

export const metadata = pageMetadata({
  title,
  description,
  path: "/kak-najti",
  image: ogImage("kak-najti", "Как найти ресторан БА в Манжероке"),
});

// Путь — с листовки ресторана. На экране его рассказывает гора (MountainScene), этот список — для скринридеров.
const steps = [
  "Оставь машину на парковке P1, дальше пешком через вход на курорт",
  "Поднимись на подъёмнике «Чуйский тракт» до верхней станции",
  "Съезжай по синей трассе «Кедровая» — на лыжах или сноуборде, пешком не дойти",
  "Ты у Ба: вход у нижней станции подъёмника «Восход»",
];

/**
 * Задача страницы — чтобы ресторан нашли. Слева сведения по порядку вопросов гостя: где, куда входить, когда открыто,
 * кому звонить — и кнопка маршрута; справа карта, как доехать до курорта. Ниже во всю ширину — гора: что делать дальше.
 */
export default function HowToFindPage() {
  return (
    <main className="find">
      <div className="find-top">
        <div className="find-info">
          <h1 className="find-title">
            Ба на горе!<span className="sr-only"> Как найти ресторан Ба в Манжероке</span>
          </h1>

          <dl className="find-facts">
            <dt className="label">где</dt>
            <dd>
              <address className="not-italic">{shortAddress.replace(/(здание|строение) /g, "$1\u00a0")}</address>
              <GoalLink goal="map_open" href={yandexPlaceUrl} target="_blank" rel="noopener" className="whitespace-nowrap underline underline-offset-4">
                Ба на Яндекс Картах
              </GoalLink>
            </dd>
            <dt className="label">вход</dt>
            <dd>
              у нижней станции подъёмника «Восход»
              <span className="find-note">добраться можно только на лыжах или сноуборде</span>
            </dd>
            <dt className="label">когда</dt>
            <dd>
              {site.hours.map((h) => (
                <span key={h.label} className="block">{`${h.label}, ${h.opens} – ${h.closes}`}</span>
              ))}
            </dd>
            <dt className="label">звони</dt>
            <dd>
              <GoalLink goal="phone_click" href={`tel:${site.phone.tel}`} className="whitespace-nowrap underline underline-offset-4">
                {site.phone.display}
              </GoalLink>
            </dd>
          </dl>

          <div className="find-actions">
            {/* Маршрут — до курорта: на машине едут до парковки P1, дальше путь показывает гора ниже. */}
            <GoalLink goal="route_click" href={yandexRouteUrl} target="_blank" rel="noopener" className="pill-button pill-button-dark">
              Построить маршрут
            </GoalLink>
            <FindMap />
          </div>
        </div>
        <YandexMap title="Ресторан БА на Яндекс Карте" className="find-map" />
      </div>

      <section aria-labelledby="path-title" className="find-path">
        <h2 id="path-title" className="sr-only">От парковки до Ба</h2>
        <MountainScene />
        <ol className="sr-only">
          {steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </section>
      <JsonLd data={contactPageJsonLd({ name: title, description, path: "/kak-najti" })} />
      <JsonLd data={breadcrumbJsonLd([{ name: "Как найти", path: "/kak-najti" }])} />
    </main>
  );
}
