/* eslint-disable @next/next/no-img-element -- овал от руки и логотипы партнёров — SVG */
import { Illustration } from "@/components/Illustration";
import { JsonLd } from "@/components/JsonLd";
import { PartnerForm } from "@/components/PartnerForm";
import { partnerOffers, partners } from "@/content/partners";
import { breadcrumbJsonLd, ogImage, pageMetadata } from "@/lib/seo";
import "./partneram.css";

export const metadata = pageMetadata({
  title: "Партнёрам ресторана БА в Манжероке — совместные проекты, банкеты, мероприятия",
  description:
    "Совместные проекты с рестораном БА на курорте Манжерок: корпоративы, банкеты, туристические группы и поставки. Заполните форму — ответим в течение рабочего дня.",
  path: "/partneram",
  image: ogImage("partneram", "Партнёрам ресторана БА"),
});

/**
 * Механика — как у gorynych.com/#partners: короткий призыв, ссылка «Заполните форму» открывает окно с формой,
 * ниже — партнёры логотипами. Вид — наш: рукописный заголовок с овалом, рисунок, форма от руки.
 */
export default function PartnersPage() {
  return (
    <main className="partner">
      <div className="partner-body">
        <header className="partner-intro">
          <p className="partner-kicker">Партнёрам</p>
          <h1 className="partner-title">
            Если у&nbsp;вас есть идеи по{" "}
            <span>
              совместным
              <img src="/images/welcome-circle.svg" alt="" width={2461} height={421} />
            </span>{" "}
            проектам
          </h1>
          <PartnerForm />
        </header>
        <Illustration name="character-on-chair" priority className="partner-hero-drawing" />

        <ul className="partner-offers">
          {partnerOffers.map((o) => (
            <li key={o.title}>
              <h2>{o.title}</h2>
              <p>{o.text}</p>
            </li>
          ))}
        </ul>

        {partners.length > 0 && (
          <section aria-labelledby="partners-title" className="partner-list">
            <h2 id="partners-title" className="partner-kicker">Наши партнёры</h2>
            <ul>
              {partners.map((p) => (
                <li key={p.name}>
                  {p.href ? (
                    <a href={p.href} target="_blank" rel="noopener">
                      <img src={p.logo} alt={p.name} />
                    </a>
                  ) : (
                    <img src={p.logo} alt={p.name} />
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
      <JsonLd data={breadcrumbJsonLd([{ name: "Партнёрам", path: "/partneram" }])} />
    </main>
  );
}
