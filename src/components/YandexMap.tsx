"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";

/**
 * Яндекс Карта на странице с меткой ресторана (его карточка, site.yandexOrgId). Весит ~1 МБ, поэтому встаёт, только когда страница уже загрузилась
 * и карта рядом с экраном: на первый показ и PageSpeed не влияет.
 * Высота iframe — меньше 300 px (см. .find-map): выше Яндекс показывает в бесплатном виджете рекламу.
 * scroll=false — колесо прокручивает страницу, а не масштаб.
 */
export function YandexMap({ title, className = "" }: { title: string; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const src = `https://yandex.ru/map-widget/v1/org/ba/${site.yandexOrgId}/?ll=${site.geo.lon}%2C${site.geo.lat}&z=14&scroll=false`;

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        setReady(true);
      },
      { rootMargin: "200px" },
    );
    const watch = () => observer.observe(el);
    if (document.readyState === "complete") watch();
    else window.addEventListener("load", watch, { once: true });
    return () => {
      window.removeEventListener("load", watch);
      observer.disconnect();
    };
  }, []);

  return (
    <div ref={box} className={`hand-map ${className}`}>
      {ready && <iframe src={src} title={title} allowFullScreen />}
    </div>
  );
}
