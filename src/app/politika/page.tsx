import type { ReactNode } from "react";
import { LegalDocument } from "@/components/LegalDocument";
import { policy, policyEdition, type PolicyBlock } from "@/content/policy";
import { fontCredit, site } from "@/content/site";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Политика обработки персональных данных — ресторан БА",
  description: "Как ресторан БА обрабатывает и защищает персональные данные посетителей сайта.",
  path: "/politika",
});

/** Почта для обращений по персональным данным в тексте — ссылкой. */
function withMail(text: string): ReactNode {
  return text.split(site.privacyEmail).flatMap((part, i) =>
    i === 0
      ? [part]
      : [
          <a key={i} href={`mailto:${site.privacyEmail}`} className="underline underline-offset-4">
            {site.privacyEmail}
          </a>,
          part,
        ],
  );
}

function Block({ block }: { block: PolicyBlock }) {
  switch (block.type) {
    case "h2":
      return <h2>{block.text}</h2>;
    case "h3":
      return <h3 className="mt-8 font-medium">{block.text}</h3>;
    case "p":
      return <p>{withMail(block.text)}</p>;
    case "list":
      return (
        <ul>
          {block.items.map((item) => (
            <li key={item}>{withMail(item)}</li>
          ))}
        </ul>
      );
    case "facts":
      return (
        <dl className="mt-3 border-t border-mist">
          {block.rows.map((row) => (
            <div key={row.label} className="grid gap-x-6 gap-y-1 border-b border-mist py-3 md:grid-cols-[12rem_1fr]">
              <dt className="text-small text-muted">{row.label}</dt>
              <dd className="text-small [&_ul]:mt-0!">
                {row.value.length > 1 ? (
                  <ul>
                    {row.value.map((value) => (
                      <li key={value}>{value}</li>
                    ))}
                  </ul>
                ) : (
                  row.value[0]
                )}
              </dd>
            </div>
          ))}
        </dl>
      );
  }
}

// Текст заказчика — src/content/policy.ts.
export default function PrivacyPolicyPage() {
  return (
    <LegalDocument title="Политика обработки персональных данных" path="/politika">
      <p>{site.legalName}</p>
      <p>{policyEdition}</p>

      {policy.map((block, i) => (
        <Block key={i} block={block} />
      ))}

      <p className="mt-12! text-caption text-muted">
        <a href={fontCredit.href} target="_blank" rel="noopener" className="underline underline-offset-4">{fontCredit.label}</a>
      </p>
    </LegalDocument>
  );
}
