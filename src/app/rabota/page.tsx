/* eslint-disable @next/next/no-img-element -- овал от руки — SVG */
import { JobForm } from "@/components/JobForm";
import { GoalLink } from "@/components/GoalLink";
import { HandUnderline } from "@/components/HandUnderline";
import { Illustration } from "@/components/Illustration";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbJsonLd, ogImage, pageMetadata } from "@/lib/seo";
import { site } from "@/content/site";
import "./rabota.css";

export const metadata = pageMetadata({
  title: "Работа в ресторане БА в Манжероке — отправьте резюме",
  description:
    "Работа и карьера в ресторане БА на курорте Манжерок. Присоединяйтесь к команде профессионалов WRF: заполните анкету и приложите резюме.",
  path: "/rabota",
  image: ogImage("rabota", "Карьера в ресторане БА"),
});

export default function JobsPage() {
  return (
    <main className="job">
      <div className="job-body">
        <header className="job-intro">
          {/* Тексты — из ТЗ заказчика «Создание страницы „Карьера“» (22.12.2026). */}
          <h1 className="job-title">
            Присоединяйтесь к&nbsp;нашей{" "}
            <span>
              команде
              <img src="/images/welcome-circle.svg" alt="" width={2461} height={421} />
            </span>{" "}
            профессионалов!
          </h1>
          <div className="job-lead">
            <p>
              Мы ценим уникальные способности каждого сотрудника и&nbsp;создаём благоприятную среду для карьерного
              роста. Если вы готовы воплощать кулинарные идеи в&nbsp;жизнь, мы приглашаем вас стать частью нашей
              команды.
            </p>
            <p>Отправьте своё резюме&nbsp;— вместе мы создаём великолепный опыт для наших гостей!</p>
          </div>
        </header>
        <div className="job-scene">
          <Illustration name="grandma-with-plate" priority className="job-grandma" />
          <p className="job-bubble">
            <Illustration name="frame-speech" priority fill className="job-bubble-frame" />
            <span className="job-bubble-text">Садись, рассказывай!</span>
          </p>
          <p className="job-call">
            Удобнее голосом?
            <br />
            <GoalLink goal="phone_click" href={`tel:${site.phone.tel}`} className="hand-link mt-1 whitespace-nowrap">
              {site.phone.display}
              <HandUnderline />
            </GoalLink>
          </p>
        </div>
        <div className="job-sheet">
          <JobForm />
        </div>
      </div>
      <JsonLd data={breadcrumbJsonLd([{ name: "Карьера", path: "/rabota" }])} />
    </main>
  );
}
