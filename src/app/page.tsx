/* eslint-disable @next/next/no-img-element -- арт-директорская вёрстка прототипа: свои srcset и <picture> */
import { HeroTilt } from "@/components/home/HeroTilt";
import { MenuCarousel } from "@/components/home/MenuCarousel";
import { TugOfPatty } from "@/components/home/TugOfPatty";
import { Gallery } from "@/components/home/Gallery";
import { EventsBlock } from "@/components/home/EventsBlock";
import { MerchLine } from "@/components/home/MerchLine";
import { HomeFinale } from "@/components/home/HomeFinale";
import { VisitLink } from "@/components/VisitLink";
import { JsonLd } from "@/components/JsonLd";
import { pageMetadata, restaurantJsonLd } from "@/lib/seo";
import { eventsEnabled, site } from "@/content/site";
import "./home.css";

export const metadata = pageMetadata({
  title: "БА — ресторан и кафе на курорте Манжерок, котлетки Вагю на гриле",
  description:
    "Новый премиум-формат с котлетками Вагю: ресторан и кафе у подъёмника «Восход» на курорте Манжерок. Лосось терияки на гриле, горячие напитки, апре-ски после катания.",
  path: "/",
});

export default function HomePage() {
  return (
    <main className="home">
      <header className="cover hero">
        <HeroTilt />
        <picture className="cover-photo">
          <source
            media="(max-width: 700px)"
            srcSet="/images/hero-ski-mobile-640.webp 640w, /images/hero-ski-mobile-960.webp 960w, /images/hero-ski-mobile-1280.webp 1280w, /images/hero-ski-mobile-1792.webp 1792w"
            sizes="max(100vw, 75vh)" /* фото 3:4 заполняет экран по высоте */
          />
          <img
            src="/images/winter-1696.webp"
            srcSet="/images/winter-768.webp 768w, /images/winter-1280.webp 1280w, /images/winter-1696.webp 1696w"
            sizes="100vw"
            width={1696}
            height={707}
            alt=""
            fetchPriority="high"
            decoding="async"
          />
        </picture>
        {/* Слоган — визуальный заголовок; H1 — поисковый (seo-strategy.md, раздел 5). */}
        <div className="hero-text">
          <p className="hero-slogan" aria-hidden="true">
            {/* «Ба,» и «мне три!» — на телефоне двумя строками (home.css). */}
            <span>{site.slogan.slice(0, site.slogan.indexOf(" "))}</span>{" "}
            <span>{site.slogan.slice(site.slogan.indexOf(" ") + 1)}</span>
          </p>
          <h1 className="hero-wordmark">
            <span className="sr-only">Ба — </span>
            <span>Ресторан в Манжероке</span>
          </h1>
          <VisitLink light className="hero-visit" />
        </div>
      </header>

      <section className="intro" aria-labelledby="welcome-title">
        {/* .intro-frame — своя ширина для масштаба композиции: на широком и невысоком экране она
            ограничена высотой, чтобы вокруг оставался воздух (см. home.css). */}
        <div className="screen">
          <div className="intro-frame">
            <div className="intro-notes">
              <h2 className="welcome" id="welcome-title">
                Эй, идите скорее есть<br className="wide-break" /> — котлетки давно<br className="wide-break" />{" "}
                <span>
                  приготовились!
                  <img src="/images/welcome-circle.svg" alt="" width={2461} height={421} />
                </span>
              </h2>
              <TugOfPatty />
              <p className="intro-description">
                {/* Строки разбиты по смыслу: новое предложение — с новой строки, тире не висит на краю.
                    Неразрывные пробелы держат предлоги и тире при своих словах, когда переносы скрыты (мобильные). */}
                БА&nbsp;— ресторан и&nbsp;кафе с&nbsp;открытой кухней<br className="wide-break" />{" "}
                на&nbsp;горе, у&nbsp;подъёмника курорта «Манжерок»<br className="wide-break" />{" "}
                в&nbsp;селе Озёрное. В&nbsp;основе меню&nbsp;— котлетки<br className="wide-break" />{" "}
                Вагю и&nbsp;лосось терияки на&nbsp;гриле.<br className="wide-break" />{" "}
                А&nbsp;после катания&nbsp;— апре-ски у&nbsp;Ба.
              </p>
              <p className="intro-tagline">
                Новый<br className="wide-break" /> премиум-формат<br className="wide-break" />{" "}
                <span>
                  с&nbsp;котлетками Вагю
                  <img src="/images/tagline-underline.svg" alt="" width={2031} height={226} />
                </span>
              </p>
            </div>
          </div>
        </div>
      </section>

      <MenuCarousel />

      <Gallery />

      <section className="winter" aria-labelledby="merch-title">
        <div className="cover winter-cover">
          <picture className="cover-photo">
            <source media="(max-width: 700px)" srcSet="/images/merch-hood-mobile-640.webp 640w, /images/merch-hood-mobile-960.webp 960w, /images/merch-hood-mobile-1280.webp 1280w, /images/merch-hood-mobile-1792.webp 1792w" sizes="100vw" />
            <img src="/images/hero-sweater-1920.webp" srcSet="/images/hero-sweater-960.webp 960w, /images/hero-sweater-1440.webp 1440w, /images/hero-sweater-1920.webp 1920w, /images/hero-sweater-2880.webp 2880w" sizes="100vw" width={2880} height={1200} alt="" loading="lazy" decoding="async" />
          </picture>
          <h2 id="merch-title">
            Мерч от Ба<span className="sr-only"> — сувениры из Манжерока</span>
            <img src="/images/merch-title.svg" alt="" width={484} height={114} loading="lazy" />
          </h2>
          <p id="winter-title">
            Не забудь
            <br />
            утеплиться!
          </p>
        </div>
        <MerchLine />
      </section>

      {eventsEnabled && <EventsBlock />}

      <HomeFinale />

      <JsonLd data={restaurantJsonLd()} />
    </main>
  );
}
