import Link from "next/link";
import type { Metadata } from "next";
import { Illustration } from "@/components/Illustration";
import { menuPdf } from "@/content/site";

export const metadata: Metadata = {
  title: "Страница не найдена",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <main className="flex flex-col items-center px-4 py-20 text-center sm:py-28">
      <Illustration name="cat-front" priority className="w-32" />
      <p className="title-kicker mt-6">Кот всё съел…</p>
      <h1 className="title-page mt-4">Такой страницы нет</h1>
      <p className="mt-4 max-w-md">Зато котлетки на месте. Возвращайтесь на главную или загляните в меню.</p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-5">
        <Link href="/" className="pill-button pill-button-dark">На главную</Link>
        <a href={menuPdf} target="_blank" rel="noopener" className="pill-button">Меню</a>
      </div>
    </main>
  );
}
