/* eslint-disable @next/next/no-img-element -- арт-директорская вёрстка прототипа: свои srcset и <picture> */
import Link from "next/link";
import { MenuCarousel } from "@/components/home/MenuCarousel";
import { PattyBlock } from "@/components/home/PattyBlock";
import { TugOfPatty } from "@/components/home/TugOfPatty";
import { Gallery } from "@/components/home/Gallery";
import { EventsBlock } from "@/components/home/EventsBlock";
import { JsonLd } from "@/components/JsonLd";
import { pageMetadata, restaurantJsonLd } from "@/lib/seo";
import { site } from "@/content/site";
import "./home.css";

export const metadata = pageMetadata({
  title: "БА — ресторан на курорте Манжерок: котлетки на гриле и блины",
  description:
    "Ресторан у подъёмника курорта Манжерок в селе Озёрное. Котлетки на гриле, блины, глинтвейн. Часы работы, меню и маршрут.",
  path: "/",
});

export default function HomePage() {
  return (
    <main className="home">
      <header className="cover hero">
        <picture className="cover-photo">
          <source media="(max-width: 700px)" srcSet="/images/hero-mobile-480.webp 480w, /images/hero-mobile-768.webp 768w" sizes="100vw" />
          <img
            src="/images/hero-1024.webp"
            srcSet="/images/hero-640.webp 640w, /images/hero-1024.webp 1024w"
            sizes="100vw"
            width={1024}
            height={427}
            alt=""
            fetchPriority="high"
            decoding="async"
          />
        </picture>
        {/* Слоган — визуальный заголовок; H1 — поисковый (seo-strategy.md, раздел 5). */}
        <p className="hero-slogan" aria-hidden="true">{site.slogan}</p>
        <h1 className="hero-wordmark">
          <span>Ба</span>
          <span>Ресторан в Манжероке</span>
        </h1>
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
                БА&nbsp;— ресторан с&nbsp;открытой кухней у&nbsp;подъёмника<br className="wide-break" />{" "}
                курорта «Манжерок» в&nbsp;селе Озёрное.<br className="wide-break" />{" "}
                В&nbsp;основе меню&nbsp;— котлеты из&nbsp;говядины вагю<br className="wide-break" />{" "}
                и&nbsp;лосось терияки на&nbsp;гриле.
              </p>
              <p className="intro-tagline">
                Котлетки вагю на<br className="wide-break" /> гриле в атмосфере<br className="wide-break" />{" "}
                <span>
                  каникул у Ба.
                  <img src="/images/tagline-underline.svg" alt="" width={2031} height={226} />
                </span>
              </p>
            </div>
          </div>
        </div>
        <div className="screen">
          <div className="intro-frame">
            <div className="stories">
              <figure>
                <img src="/images/story-kitchen-320.webp" srcSet="/images/story-kitchen-240.webp 240w, /images/story-kitchen-320.webp 320w, /images/story-kitchen-560.webp 560w" sizes="(max-width: 700px) 28vw, 19vw" width={320} height={559} alt="Семейная кухня ресторана БА" loading="lazy" decoding="async" />
                <figcaption>Ба ждёт, всё готово!</figcaption>
              </figure>
              <figure>
                <img src="/images/story-portrait-320.webp" srcSet="/images/story-portrait-240.webp 240w, /images/story-portrait-320.webp 320w, /images/story-portrait-560.webp 560w, /images/story-portrait-800.webp 800w" sizes="(max-width: 700px) 28vw, 19vw" width={320} height={559} alt="Девушка в светлой шапке и очках на фоне гор Манжерока" loading="lazy" decoding="async" />
                <figcaption>
                  Катайся, веселись <br className="wide-break" />
                  (шапку не забудь)!
                </figcaption>
              </figure>
              <figure>
                <img src="/images/story-rice-320.webp" srcSet="/images/story-rice-240.webp 240w, /images/story-rice-320.webp 320w, /images/story-rice-560.webp 560w, /images/story-rice-800.webp 800w" sizes="(max-width: 700px) 28vw, 19vw" width={320} height={559} alt="Котлета на гриле с рисом в миске на снегу" loading="lazy" decoding="async" />
                <figcaption>
                  Приходи есть <br className="wide-break" />и согреваться!
                </figcaption>
              </figure>
              <img className="runner" src="/images/running-ba.svg" alt="" width={337} height={238} loading="lazy" decoding="async" />
            </div>
          </div>
        </div>
      </section>

      <PattyBlock />

      <MenuCarousel />

      <EventsBlock />

      <section className="winter" aria-labelledby="merch-title">
        <div className="cover winter-cover">
          <picture className="cover-photo">
            <source media="(max-width: 700px)" srcSet="/images/winter-mobile-480.webp 480w, /images/winter-mobile-768.webp 768w" sizes="100vw" />
            <img src="/images/winter-1280.webp" srcSet="/images/winter-768.webp 768w, /images/winter-1280.webp 1280w, /images/winter-1696.webp 1696w" sizes="100vw" width={1280} height={533} alt="" loading="lazy" decoding="async" />
          </picture>
          <h2 id="merch-title">
            Мерч от Ба
            <img src="/images/merch-title.svg" alt="" width={484} height={114} loading="lazy" />
          </h2>
          <p id="winter-title">
            Не забудь
            <br />
            утеплиться!
          </p>
        </div>
        <div className="merch">
          <div className="merch-products">
            <figure className="product product-hat">
              <img className="product-photo" src="/images/hat-400.webp" srcSet="/images/hat-240.webp 240w, /images/hat-400.webp 400w" sizes="(max-width: 700px) 25vw, 16vw" width={400} height={596} alt="Светлая шапка-капор от Ба" loading="lazy" decoding="async" />
              <figcaption>Шапка от Ба</figcaption>
              <img className="swatches" src="/images/cap-colors.svg" alt="" width={268} height={111} loading="lazy" />
            </figure>
            <figure className="product product-mittens">
              <img className="product-photo" src="/images/mittens-400.webp" srcSet="/images/mittens-240.webp 240w, /images/mittens-400.webp 400w" sizes="(max-width: 700px) 31vw, 23vw" width={400} height={500} alt="Тёмные варежки от Ба на шнурке" loading="lazy" decoding="async" />
              <figcaption>Варежки от Ба</figcaption>
              <img className="swatches" src="/images/gloves-colors.svg" alt="" width={268} height={111} loading="lazy" />
            </figure>
            <figure className="product product-warmer">
              <img className="product-photo" src="/images/warmer-400.webp" srcSet="/images/warmer-240.webp 240w, /images/warmer-400.webp 400w" sizes="(max-width: 700px) 27vw, 20vw" width={400} height={600} alt="Грелка в светлом вязаном чехле от Ба" loading="lazy" decoding="async" />
              <img className="warmer-mark" src="/images/bottle-logo.svg" alt="" width={110} height={66} loading="lazy" />
              <figcaption>Грелка от Ба</figcaption>
              <img className="swatches" src="/images/bottle-color.svg" alt="" width={111} height={111} loading="lazy" />
            </figure>
          </div>
        </div>
      </section>

      <section className="footer-screen screen" aria-labelledby="hours-title">
        <div className="footer">
        <h2 id="hours-title" className="visually-hidden">Часы работы и контакты</h2>
        <div className="hours">
          <img className="hours-bubble" src="/images/hours-outline.svg" alt="" width={3361} height={2443} loading="lazy" />
          {site.hours.map((h) => (
            <p key={h.label} className="hours-days">{h.label}</p>
          ))}
          <p className="hours-time">
            {site.hours[0].opens} – {site.hours[0].closes}
          </p>
          <p className="hours-wordmark">
            <span>Ба</span>Ресторан
          </p>
          <img className="grandma" src="/images/grandma.svg" alt="" width={692} height={1027} loading="lazy" />
        </div>
        <nav className="footer-notes" aria-label="Гостям и партнёрам">
          <Link href="/franshiza">Франшиза</Link>
          <Link href="/partneram">Партнерам</Link>
          <Link href="/kak-najti" className="directions">
            Как попасть?
            <img src="/images/directions.svg" alt="" width={439} height={65} loading="lazy" />
          </Link>
        </nav>
        </div>
      </section>

      <Gallery />

      <JsonLd data={restaurantJsonLd()} />
    </main>
  );
}
