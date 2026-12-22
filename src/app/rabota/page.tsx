/* eslint-disable @next/next/no-img-element -- овал от руки — SVG */
import { JobForm } from "@/components/JobForm";
import { GoalLink } from "@/components/GoalLink";
import { HandUnderline } from "@/components/HandUnderline";
import { Illustration } from "@/components/Illustration";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { site } from "@/content/site";
import "./rabota.css";

export const metadata = pageMetadata({
  title: "Работа в ресторане БА в Манжероке — анкета для кандидатов",
  description:
    "Работа в ресторане БА у подъёмника курорта Манжерок: кухня, зал и бар. Заполните анкету и приложите резюме — перезвоним и позовём знакомиться.",
  path: "/rabota",
});

export default function JobsPage() {
  return (
    <main className="job">
      <div className="job-body">
        <header className="job-intro">
          <p className="job-kicker">Ба зовёт в команду</p>
          <h1 className="job-title">
            Работа{" "}
            <span>
              у&nbsp;Ба
              <img src="/images/welcome-circle.svg" alt="" width={2461} height={421} />
            </span>
          </h1>
          <p className="job-lead">
            Ищем людей на&nbsp;кухню, в&nbsp;зал и&nbsp;за&nbsp;бар ресторана у&nbsp;подъёмника курорта «Манжерок».
            Оставьте Ба записку&nbsp;— перезвоним и&nbsp;позовём знакомиться.
          </p>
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
      <JsonLd data={breadcrumbJsonLd([{ name: "Работа у нас", path: "/rabota" }])} />
    </main>
  );
}
