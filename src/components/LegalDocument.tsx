import type { ReactNode } from "react";
import { PageHero } from "./PageHero";

export function LegalDocument({ title, path, children }: { title: string; path: string; children: ReactNode }) {
  return (
    <main>
      <PageHero crumbs={[{ name: title, path }]} title={title} />
      <div className="container-ba pb-16 md:pb-24">
        <div className="mx-auto max-w-3xl text-body [&_h2]:mt-10 [&_h2]:text-h4 [&_h2]:font-medium [&_li]:mt-1 [&_ol]:mt-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:mt-3 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-6">
          {children}
        </div>
      </div>
    </main>
  );
}
