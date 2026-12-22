import { HandUnderline } from "@/components/HandUnderline";
import { Illustration } from "@/components/Illustration";
import { LeadForm } from "@/components/LeadForm";
import { Slide } from "@/components/franchise/Slide";
import { TurningCat } from "@/components/franchise/TurningCat";
import {
  franchiseEconomyNote,
  franchiseFacts,
  franchisePerks,
  franchisePillars,
  franchisePlaces,
  franchiseRequirements,
  franchiseSteps,
} from "@/content/franchise";
import { pageMetadata } from "@/lib/seo";
import "./franshiza.css";

export const metadata = pageMetadata({
  title: "Франшиза ресторана БА — котлетная в курортной зоне",
  description:
    "Условия франшизы ресторана БА: формат, вложения, окупаемость, поддержка. Оставьте заявку — ответим в течение дня.",
  path: "/franshiza",
});

/** Франшиза — страница-презентация из 7 слайдов. Тексты и цифры — в src/content/franchise.ts. */
export default function FranchisePage() {
  return (
    <main className="deck">
      <CoverSlide />
      <AboutSlide />
      <FactsSlide />
      <PlacesSlide />
      <PerksSlide />
      <StepsSlide />
      <FormSlide />
    </main>
  );
}

/** 1. Обложка: H1, призыв к заявке, бегущая бабушка и кот, который поворачивается на наведение. */
function CoverSlide() {
  return (
    <Slide first labelledBy="franchise-title" className="bg-paper">
      <div className="grid items-center gap-10 md:grid-cols-[1.1fr_1fr]">
        {/* Своя ширина для cqi: H1 масштабируется от колонки и всегда стоит в одну строку,
            поэтому размер у него свой, а не из title-page. */}
        <div className="[container-type:inline-size]">
          <p className="title-kicker">Открой свою Ба</p>
          <h1 id="franchise-title" className="mt-2 whitespace-nowrap font-hand text-[min(14cqi,8rem)] font-semibold leading-[1.1] tracking-[-0.01em]">
            Франшиза&nbsp;Ба
          </h1>
          <p className="mt-6 max-w-xl md:text-[1.125rem]">
            Ресторан с открытой кухней и атмосферой каникул у бабушки — для курортов и туристических мест.
            Котлетки на гриле, узнаваемый стиль и мерч, который гости увозят домой.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-6">
            <a href="#zayavka" className="pill-button pill-button-dark">Оставить заявку</a>
            <a href="#chto-takoe-ba" className="hand-link">Листайте вниз ↓<HandUnderline /></a>
          </div>
        </div>
        <Illustration name="grandma-moving" priority className="mx-auto w-full max-w-[34rem]" />
      </div>
      <TurningCat className="absolute bottom-6 right-6" />
    </Slide>
  );
}

/** 2. Что такое Ба: три опоры формата. */
function AboutSlide() {
  return (
    <Slide id="chto-takoe-ba" labelledBy="about-title" className="bg-cream-3">
      <h2 id="about-title" className="title-section max-w-4xl">
        Котлетки вагю на гриле в&nbsp;атмосфере каникул у&nbsp;Ба
      </h2>
      <ul className="mt-10 grid gap-10 md:mt-14 md:grid-cols-3">
        {franchisePillars.map((pillar) => (
          <li key={pillar.title}>
            <div className="flex h-36 items-end md:h-44">
              <Illustration name={pillar.illustration} reveal className="max-h-full w-auto max-w-full" />
            </div>
            <h3 className="title-card mt-6">{pillar.title}</h3>
            <p className="mt-2 max-w-sm text-small">{pillar.text}</p>
          </li>
        ))}
      </ul>
    </Slide>
  );
}

/** 3. Цифры в нарисованных овалах, на тёмном фоне (рисунки инвертированы в белые). */
function FactsSlide() {
  return (
    <Slide labelledBy="facts-title" className="bg-ink text-paper">
      <div className="flex items-end justify-between gap-6">
        <h2 id="facts-title" className="title-section">Цифры</h2>
        <Illustration name="plate-stack" reveal className="w-24 invert md:w-36" />
      </div>
      <dl className="mt-8 grid grid-cols-2 gap-x-4 gap-y-6 md:mt-12 md:grid-cols-4">
        {franchiseFacts.map((fact) => (
          <div key={fact.label} className="relative mx-auto grid aspect-[229/326] w-full max-w-[15rem] place-content-center text-center">
            <Illustration name="frame-oval" fill className="invert" />
            <dt className="relative mb-3 px-8 text-caption uppercase tracking-wide text-paper/70">{fact.label}</dt>
            <dd className="relative whitespace-pre-line px-6 font-hand text-[clamp(1.75rem,3.6vw,3.25rem)] leading-[.95]">
              {fact.value}
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-8 text-small text-paper/70 md:mt-12">{franchiseEconomyNote}</p>
    </Slide>
  );
}

/** 4. Где открывать и требования к помещению. */
function PlacesSlide() {
  return (
    <Slide labelledBy="places-title" className="bg-paper">
      <div className="grid items-center gap-10 md:grid-cols-[1fr_auto]">
        <div>
          <h2 id="places-title" className="title-section">Где Ба будет как дома</h2>
          <ul className="mt-8 grid gap-3">
            {franchisePlaces.map((place) => (
              <li key={place} className="border-b border-mist pb-3 text-h4 font-medium md:text-h3">{place}</li>
            ))}
          </ul>
          <dl className="mt-10 grid grid-cols-3 gap-4">
            {franchiseRequirements.map((req) => (
              <div key={req.label}>
                <dt className="label">{req.label}</dt>
                <dd className="font-hand text-h3 md:text-h2">{req.value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <Illustration name="character-on-chair" reveal className="mx-auto w-48 md:w-64 lg:w-80" />
      </div>
    </Slide>
  );
}

/** 5. Что получает партнёр. */
function PerksSlide() {
  return (
    <Slide labelledBy="perks-title" className="bg-cream-3">
      <div className="flex items-end justify-between gap-6">
        <h2 id="perks-title" className="title-section">Что вы получаете</h2>
        <Illustration name="character-chef" reveal className="w-24 md:w-36" />
      </div>
      <ul className="mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2 md:mt-12 lg:grid-cols-3">
        {franchisePerks.map((perk, i) => (
          <li key={perk.title} className="flex gap-4 bg-paper p-5">
            <span className="font-hand text-h3 leading-none" aria-hidden="true">{i + 1}</span>
            <div>
              <h3 className="title-card">{perk.title}</h3>
              <p className="mt-1 text-small">{perk.text}</p>
            </div>
          </li>
        ))}
      </ul>
    </Slide>
  );
}

/** 6. Этапы: номера соединены дугами от руки. */
function StepsSlide() {
  return (
    <Slide labelledBy="steps-title" className="bg-paper">
      <h2 id="steps-title" className="title-section">Как стать партнёром</h2>
      <ol className="mt-10 grid gap-8 md:mt-16 md:grid-cols-5 md:gap-4">
        {franchiseSteps.map((step, i) => (
          <li key={step.title} className="relative">
            <p className="font-hand text-[clamp(3rem,5vw,4.5rem)] leading-none" aria-hidden="true">{i + 1}</p>
            {i < franchiseSteps.length - 1 && (
              <Illustration
                name="connector-curve"
                className="absolute left-[3.5rem] top-[-1.5rem] hidden w-10 -rotate-[100deg] md:block lg:left-[5rem]"
              />
            )}
            <h3 className="title-card mt-3">{step.title}</h3>
            <p className="label">{step.time}</p>
            <p className="mt-2 text-small">{step.text}</p>
          </li>
        ))}
      </ol>
      <div className="mt-12 flex items-end gap-4">
        <Illustration name="walking-grandma" reveal className="w-16 md:w-20" />
        <p className="title-kicker">От заявки до первой котлетки — около четырёх месяцев.</p>
      </div>
    </Slide>
  );
}

/** 7. Заявка: реплика в облачке и форма. Сюда ведёт кнопка с обложки (#zayavka). */
function FormSlide() {
  return (
    <Slide id="zayavka" labelledBy="form-title" className="bg-paper">
      <div className="grid items-center gap-10 md:grid-cols-2">
        <div>
          <h2 id="form-title" className="title-section">Обсудим?</h2>
          <div className="relative mt-6 grid aspect-[414/359] w-full max-w-[24rem] place-content-center px-12 pb-10 text-center">
            <Illustration name="frame-speech" fill />
            <p className="title-kicker relative">Расскажите, где хотите открыть Ба. Ответим в&nbsp;течение рабочего дня!</p>
          </div>
          <Illustration name="cat-with-plate" reveal className="mt-6 hidden w-64 md:block lg:w-80" />
        </div>
        <LeadForm kind="franchise" submitLabel="Отправить заявку" />
      </div>
    </Slide>
  );
}
