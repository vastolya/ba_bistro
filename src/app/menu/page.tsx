/* eslint-disable @next/next/no-img-element -- фото блюд уже нарезаны под srcset */
import { PageHero } from "@/components/PageHero";
import { PattyBlock } from "@/components/menu/PattyBlock";
import { JsonLd } from "@/components/JsonLd";
import { menu } from "@/content/menu";
import { menuJsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Меню ресторана БА в Манжероке — блюда и цены",
  description:
    "Котлетки на гриле, лосось терияки, блины и бар. Состав и цены в ресторане БА на курорте Манжерок.",
  path: "/menu",
  image: { url: "/images/cutlets-full-960.webp", width: 960, height: 1131, alt: "Три котлетки на гриле" },
});

const priceFormat = new Intl.NumberFormat("ru-RU", { style: "currency", currency: "RUB", maximumFractionDigits: 0 });

export default function MenuPage() {
  return (
    <main>
      <PageHero
        crumbs={[{ name: "Меню", path: "/menu" }]}
        kicker="Что будешь?"
        title="Меню БА"
        lead={<p>Котлетки на гриле, лосось терияки, блины и горячие напитки, чтобы согреться после склона.</p>}
        illustration="grandma-with-plate"
      />

      <PattyBlock />

      <nav aria-label="Разделы меню" className="sticky top-0 z-10 border-y border-mist-2 bg-paper/95 px-4 backdrop-blur sm:px-8">
        <ul className="mx-auto flex max-w-[85rem] gap-6 overflow-x-auto py-3 text-small font-medium uppercase tracking-wide">
          {menu.map((section) => (
            <li key={section.id}>
              <a href={`#${section.id}`} className="whitespace-nowrap hover:opacity-60">{section.title}</a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="px-4 py-12 sm:px-8 md:py-16">
        <div className="mx-auto grid max-w-[85rem] gap-16">
          {menu.map((section) => (
            <section key={section.id} id={section.id} aria-labelledby={`${section.id}-title`} className="scroll-mt-16">
              <h2 id={`${section.id}-title`} className="title-section">{section.title}</h2>
              <ul className="mt-8 grid gap-6 sm:grid-cols-2">
                {section.items.map((item) => (
                  <li key={item.name} className="flex gap-5 rounded-3xl bg-cream-3 p-5">
                    {item.image && (
                      <img
                        src={item.image.src}
                        srcSet={item.image.srcSet}
                        sizes="(max-width: 640px) 35vw, 200px"
                        width={item.image.width}
                        height={item.image.height}
                        alt={item.image.alt}
                        loading="lazy"
                        decoding="async"
                        className="size-28 shrink-0 object-contain md:size-40"
                      />
                    )}
                    <div className="flex flex-1 flex-col">
                      <div className="flex items-baseline justify-between gap-4">
                        <h3 className="title-card">{item.name}</h3>
                        {item.price ? <p className="text-h4 whitespace-nowrap">{priceFormat.format(item.price)}</p> : null}
                      </div>
                      <p className="mt-2 text-small">{item.description}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          {/* TODO(заказчик): утверждённые цены. До этого — честная плашка вместо выдуманных цифр. */}
          <p className="rounded-3xl border border-dashed border-ink/30 p-5 text-small text-muted">
            Цены уточняйте у официанта — меню на сайте обновляется вместе с сезонным.
          </p>
        </div>
      </div>
      <JsonLd data={menuJsonLd()} />
    </main>
  );
}
