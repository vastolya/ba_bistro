"use client";

import { useState } from "react";
import { reachGoal } from "@/lib/metrika";
import { Illustration } from "./Illustration";

/** Яндекс Карта грузится только по клику: iframe карты весит ~1 МБ и роняет PageSpeed. */
export function LazyYandexMap({ lat, lon, title }: { lat: number; lon: number; title: string }) {
  const [open, setOpen] = useState(false);
  const src = `https://yandex.ru/map-widget/v1/?ll=${lon}%2C${lat}&z=15&pt=${lon}%2C${lat}%2Cpm2rdm`;

  return (
    <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-cream-3 md:aspect-[16/10]">
      {open ? (
        <iframe src={src} title={title} className="absolute inset-0 size-full border-0" allowFullScreen />
      ) : (
        <button
          type="button"
          onClick={() => {
            setOpen(true);
            reachGoal("map_open");
          }}
          className="absolute inset-0 flex flex-col items-center justify-center gap-4 text-ink transition-colors hover:bg-cream-2"
        >
          <Illustration name="walking-grandma" className="w-20" />
          <span className="title-kicker">Показать на карте</span>
        </button>
      )}
    </div>
  );
}
