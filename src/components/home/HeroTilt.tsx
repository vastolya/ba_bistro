"use client";

import { useEffect, useRef } from "react";

/** Наклон, при котором фото сдвигается до упора: 18°. */
const RANGE = Math.PI / 10;
const clamp = (v: number) => Math.max(-1, Math.min(1, v));

/** iOS 13+: датчик молчит, пока нет разрешения, а спросить его можно только по нажатию. */
type OrientationWithPermission = typeof DeviceOrientationEvent & {
  requestPermission?: () => Promise<PermissionState>;
};

/**
 * Параллакс обложки на телефоне: при наклоне фото и текст сдвигаются в разные стороны, как обои на айфоне.
 * Пишет --tilt-x и --tilt-y (−1…1) на .hero, сами сдвиги — в home.css.
 * Android — сразу (requestPermission бывает и в Chrome, поэтому смотрим, идут ли данные); iPhone — после системного разрешения:
 * его спрашиваем при первом нажатии, пока видна обложка (кнопка cookie, меню, само фото), кроме ссылок.
 */
export function HeroTilt() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const hero = ref.current?.closest<HTMLElement>(".hero");
    if (!hero || typeof DeviceOrientationEvent === "undefined") return;
    if (!matchMedia("(max-width: 700px) and (pointer: coarse) and (prefers-reduced-motion: no-preference)").matches) return;

    let base: { roll: number; pitch: number } | null = null;
    let angle = 0;
    let visible = true;
    let stopped = false;
    let hasData = false;
    let frame = 0;
    const target = { x: 0, y: 0 };
    const now = { x: 0, y: 0 };

    const draw = () => {
      now.x += (target.x - now.x) * 0.1;
      now.y += (target.y - now.y) * 0.1;
      hero.style.setProperty("--tilt-x", now.x.toFixed(4));
      hero.style.setProperty("--tilt-y", now.y.toFixed(4));
      const moving = Math.abs(target.x - now.x) + Math.abs(target.y - now.y) > 0.002;
      frame = moving && visible ? requestAnimationFrame(draw) : 0;
    };

    const onTilt = (e: DeviceOrientationEvent) => {
      if (e.beta === null || e.gamma === null) return;
      hasData = true;
      if (!visible) return;
      // Считаем по направлению силы тяжести: сами углы скачут, когда телефон держат вертикально.
      const b = (e.beta * Math.PI) / 180;
      const g = (e.gamma * Math.PI) / 180;
      const gx = Math.cos(b) * Math.sin(g);
      const gy = Math.sin(b);
      const gz = Math.cos(b) * Math.cos(g);
      // оси телефона → оси экрана
      const screenAngle = screen.orientation?.angle ?? 0;
      const a = (screenAngle * Math.PI) / 180;
      const roll = Math.asin(clamp(gx * Math.cos(a) + gy * Math.sin(a)));
      const pitch = Math.atan2(gy * Math.cos(a) - gx * Math.sin(a), gz);

      if (!base || angle !== screenAngle) {
        base = { roll, pitch };
        angle = screenAngle;
      }
      const wrap = (d: number) => Math.atan2(Math.sin(d), Math.cos(d));
      const dRoll = roll - base.roll;
      const dPitch = wrap(pitch - base.pitch);
      target.x = clamp(dRoll / RANGE);
      target.y = clamp(dPitch / RANGE);
      // Точка покоя медленно догоняет руку: сел или лёг — фото снова по центру.
      base.roll += dRoll * 0.004;
      base.pitch = wrap(base.pitch + dPitch * 0.004);
      if (!frame) frame = requestAnimationFrame(draw);
    };

    const start = () => {
      window.removeEventListener("deviceorientation", onTilt); // после разрешения подписываемся заново
      window.addEventListener("deviceorientation", onTilt);
    };
    const { requestPermission } = DeviceOrientationEvent as OrientationWithPermission;

    const listenTaps = () => {
      window.addEventListener("click", onTap);
      hero.addEventListener("click", onTap); // без своего обработчика Safari не считает фото нажимаемым
    };
    const ignoreTaps = () => {
      window.removeEventListener("click", onTap);
      hero.removeEventListener("click", onTap);
    };
    const onTap = (e: MouseEvent) => {
      // Обложку пролистали или уходят по ссылке — запрос был бы не к месту, ждём следующего нажатия.
      if (!visible || (e.target as Element).closest("a")) return;
      ignoreTaps();
      if (hasData) return;
      requestPermission
        ?.call(DeviceOrientationEvent)
        .then((state) => { if (state === "granted" && !stopped) start(); }) // отказали — обложка неподвижна
        .catch(() => { if (!stopped) listenTaps(); }); // Safari не засчитал жест — спросим при следующем
    };
    start();
    if (requestPermission) listenTaps();

    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
    observer.observe(hero);

    return () => {
      stopped = true;
      hero.style.removeProperty("--tilt-x");
      hero.style.removeProperty("--tilt-y");
      window.removeEventListener("deviceorientation", onTilt);
      ignoreTaps();
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  return <span ref={ref} hidden />;
}
