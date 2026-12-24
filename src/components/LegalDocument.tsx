import type { ReactNode } from "react";
import { breadcrumbJsonLd } from "@/lib/seo";
import { JsonLd } from "./JsonLd";

/** Юридическая страница. Заголовок длинный, поэтому мельче обычного H1 и стоит в одной колонке с текстом. */
export function LegalDocument({ title, path, children }: { title: string; path: string; children: ReactNode }) {
  return (
    <main className="container-ba pb-16 pt-10 md:pb-24 md:pt-16">
      <div className="mx-auto max-w-3xl">
        <h1 className="title-section text-[clamp(2rem,5vw,4rem)]! text-balance">{title}</h1>
        <div className="mt-8 text-body md:mt-10 [&_h2]:mt-10 [&_h2]:text-h4 [&_h2]:font-medium [&_li]:mt-1 [&_ol]:mt-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:mt-3 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-6">
          {children}
        </div>
      </div>
      <JsonLd data={breadcrumbJsonLd([{ name: title, path }])} />
    </main>
  );
}
