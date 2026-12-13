import { PageHero } from "@/components/PageHero";
import { LeadForm } from "@/components/LeadForm";
import { GoalLink } from "@/components/GoalLink";
import { pageMetadata } from "@/lib/seo";
import { site } from "@/content/site";

export const metadata = pageMetadata({
  title: "Банкеты и корпоративы в Манжероке — ресторан БА для групп",
  description:
    "Корпоративы, банкеты и обеды для туристических групп на курорте Манжерок. Условия для туроператоров и поставщиков.",
  path: "/partneram",
});

// TODO(заказчик): вместимость, условия для групп и поставщиков.
const offers = [
  {
    title: "Корпоративы и банкеты",
    text: "Закроем зал или террасу под вашу компанию: горячее с гриля, блины, глинтвейн и диджей.",
  },
  {
    title: "Туристические группы",
    text: "Быстрый обед для групп между катанием и экскурсиями. Меню и время согласуем заранее.",
  },
  {
    title: "Поставщикам",
    text: "Ищем фермерские продукты Алтая: мясо, молочное, облепиху, мёд. Пришлите предложение.",
  },
];

export default function PartnersPage() {
  return (
    <main>
      <PageHero
        crumbs={[{ name: "Партнёрам", path: "/partneram" }]}
        kicker="Приходите всей компанией"
        title="Партнёрам и группам"
        lead={<p>Корпоративы, банкеты и обеды для туристических групп на курорте «Манжерок».</p>}
        illustration="two-characters-with-plate"
      />

      <section aria-labelledby="offers-title" className="px-4 pb-16 sm:px-8 md:pb-24">
        <div className="mx-auto max-w-[85rem]">
          <h2 id="offers-title" className="sr-only">Что предлагаем</h2>
          <ul className="grid gap-5 md:grid-cols-3">
            {offers.map((o) => (
              <li key={o.title} className="rounded-3xl bg-cream-3 p-6 md:p-8">
                <h3 className="title-card">{o.title}</h3>
                <p className="mt-3">{o.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="form-title" className="bg-cream px-4 py-16 sm:px-8 md:py-24">
        <div className="mx-auto grid max-w-[85rem] gap-10 md:grid-cols-2">
          <div>
            <h2 id="form-title" className="title-section">Обсудим?</h2>
            <p className="mt-4 max-w-md">
              Оставьте контакты или позвоните:{" "}
              <GoalLink goal="phone_click" href={`tel:${site.phone.tel}`} className="underline underline-offset-4">
                {site.phone.display}
              </GoalLink>
            </p>
          </div>
          <LeadForm kind="partner" submitLabel="Отправить" />
        </div>
      </section>
    </main>
  );
}
