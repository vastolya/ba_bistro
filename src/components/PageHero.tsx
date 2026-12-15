import Link from "next/link";
import type { ReactNode } from "react";
import { Illustration } from "./Illustration";
import { JsonLd } from "./JsonLd";
import { breadcrumbJsonLd } from "@/lib/seo";
import type { IllustrationName } from "@/content/illustrations";

type Crumb = { name: string; path: string };

/** Шапка внутренней страницы: хлебные крошки (+ BreadcrumbList), H1, подзаголовок и рисунок из айдентики. */
export function PageHero({
  crumbs,
  title,
  kicker,
  lead,
  illustration,
  backdrop = false,
}: {
  crumbs: Crumb[];
  title: string;
  kicker?: string;
  lead?: ReactNode;
  illustration?: IllustrationName;
  /** Рисунок не сбоку, а крупно на весь блок, бледной подложкой под текстом. */
  backdrop?: boolean;
}) {
  return (
    <div className="relative overflow-hidden bg-paper px-4 pb-12 pt-6 sm:px-8 md:pb-20">
      {illustration && backdrop && (
        // Крупнее блока (scale от правого края): верх и низ рисунка уходят за край — подложка, а не картинка в рамке.
        <Illustration
          name={illustration}
          priority
          fill
          className="pointer-events-none origin-center scale-125 object-contain opacity-[.07] md:origin-right md:object-right md:scale-[1.35] md:opacity-[.09]"
        />
      )}
      <div className="relative mx-auto max-w-[85rem]">
        <nav aria-label="Хлебные крошки" className="text-caption uppercase tracking-wide text-muted">
          <ol className="flex flex-wrap gap-2">
            <li>
              <Link href="/" className="hover:text-ink">Главная</Link>
            </li>
            {crumbs.map((c, i) => (
              <li key={c.path} className="flex gap-2">
                <span aria-hidden>/</span>
                {i === crumbs.length - 1 ? (
                  <span aria-current="page" className="text-ink">{c.name}</span>
                ) : (
                  <Link href={c.path} className="hover:text-ink">{c.name}</Link>
                )}
              </li>
            ))}
          </ol>
        </nav>

        <div className="mt-10 grid items-end gap-8 md:grid-cols-[1fr_auto]">
          <div className="max-w-3xl">
            {kicker && <p className="title-kicker mb-3">{kicker}</p>}
            <h1 className="title-page">
              {title}
            </h1>
            {lead && <div className="mt-6 max-w-2xl text-body md:text-[1.125rem]">{lead}</div>}
          </div>
          {illustration && !backdrop && (
            <Illustration name={illustration} priority className="hidden w-56 justify-self-end md:block lg:w-72" />
          )}
        </div>
      </div>
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
    </div>
  );
}
