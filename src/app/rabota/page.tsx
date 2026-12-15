import { PageHero } from "@/components/PageHero";
import { JobForm } from "@/components/JobForm";
import { GoalLink } from "@/components/GoalLink";
import { pageMetadata } from "@/lib/seo";
import { site } from "@/content/site";

export const metadata = pageMetadata({
  title: "Работа в ресторане БА в Манжероке — анкета для кандидатов",
  description:
    "Ищем поваров, официантов, барменов и администраторов в ресторан БА у подъёмника курорта Манжерок. На сезон и постоянно — заполните анкету.",
  path: "/rabota",
});

export default function JobsPage() {
  return (
    <main>
      <PageHero
        crumbs={[{ name: "Работа у нас", path: "/rabota" }]}
        kicker="Ба зовёт в команду"
        title="Работа у Ба"
        lead={
          <p>
            Ищем людей на кухню, в зал и за бар ресторана у подъёмника курорта «Манжерок». На сезон и постоянно.
            Заполните анкету — перезвоним и позовём знакомиться.
          </p>
        }
        illustration="character-chef"
        backdrop
      />

      <section aria-labelledby="form-title" className="bg-cream px-4 py-16 sm:px-8 md:py-24">
        <div className="mx-auto grid max-w-[85rem] gap-10 md:grid-cols-[1fr_1.4fr]">
          <div>
            <h2 id="form-title" className="title-section">Анкета</h2>
            <p className="mt-4 max-w-md">
              Пара минут: кем хотите работать, как связаться и немного о себе. Резюме не обязательно.
            </p>
            <p className="mt-4 max-w-md">
              Удобнее голосом — позвоните:{" "}
              <GoalLink goal="phone_click" href={`tel:${site.phone.tel}`} className="underline underline-offset-4">
                {site.phone.display}
              </GoalLink>
            </p>
          </div>
          <JobForm />
        </div>
      </section>
    </main>
  );
}
