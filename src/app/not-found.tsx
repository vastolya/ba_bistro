import Link from "next/link";
import type { Metadata } from "next";
import { CatSnackLazy } from "@/components/notfound/CatSnackLazy";
import "./not-found.css";

export const metadata: Metadata = {
  title: "Страница не найдена",
  robots: { index: false },
};

/**
 * 404 «Кот всё съел…»: текст сверху, внизу кот из-за стола смотрит на котлету (CatSnack), стол — от края до края экрана.
 * На десктопе всё вместе — один экран (not-found.css).
 */
export default function NotFound() {
  return (
    <main className="nf">
      <div className="nf-copy">
        <p className="title-kicker">Кот всё съел…</p>
        <h1 className="title-page nf-title">Такой страницы нет</h1>
        <p className="nf-text">Зато котлетки на месте. Возвращайтесь на главную или посмотрите, как нас найти.</p>
        <div className="nf-actions">
          <Link href="/" className="pill-button pill-button-dark">На главную</Link>
          <Link href="/kak-najti" className="pill-button">Как найти</Link>
        </div>
      </div>
      <div className="nf-stage">
        <CatSnackLazy />
      </div>
    </main>
  );
}
