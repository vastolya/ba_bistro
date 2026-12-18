import Link from "next/link";
import type { ComponentProps } from "react";

/** Пункт навигации: страница — через Link, файл (PDF меню) — обычной ссылкой в новой вкладке. */
export function NavLink({ href, ...props }: Omit<ComponentProps<"a">, "href"> & { href: string }) {
  if (/\.[a-z0-9]+$/i.test(href)) {
    return <a href={href} target="_blank" rel="noopener" {...props} />;
  }
  return <Link href={href} {...props} />;
}
