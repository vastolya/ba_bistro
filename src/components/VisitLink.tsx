"use client";

import type { ComponentProps } from "react";
import Link from "next/link";
import { reachGoal } from "@/lib/metrika";

type Props = Omit<ComponentProps<typeof Link>, "href" | "children"> & {
  /** Белая пилюля — на фото, тёмном фоне и рядом с другим главным действием. */
  light?: boolean;
};

/** Главный призыв для гостя. Брони нет, поэтому кнопка ведёт на «Как найти». Клик — цель Метрики visit_click. */
export function VisitLink({ light = false, className = "", onClick, ...props }: Props) {
  return (
    <Link
      {...props}
      href="/kak-najti"
      className={`pill-button ${light ? "" : "pill-button-dark"} ${className}`}
      onClick={(event) => {
        reachGoal("visit_click");
        onClick?.(event);
      }}
    >
      Приехать
    </Link>
  );
}
