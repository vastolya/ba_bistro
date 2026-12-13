"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, HTMLAttributes } from "react";

type ModelViewerProps = HTMLAttributes<HTMLElement> & {
  src: string;
  alt: string;
  poster?: string;
  loading?: "auto" | "lazy" | "eager";
  reveal?: "auto" | "manual";
  "camera-controls"?: boolean;
  "auto-rotate"?: boolean;
  "auto-rotate-delay"?: number;
  "rotation-per-second"?: string;
  "interaction-prompt"?: "auto" | "none";
  "disable-zoom"?: boolean;
  "disable-pan"?: boolean;
  "touch-action"?: string;
  "camera-orbit"?: string;
  "min-camera-orbit"?: string;
  "max-camera-orbit"?: string;
  "shadow-intensity"?: number;
  "shadow-softness"?: number;
  exposure?: number;
  "interpolation-decay"?: number;
  "tone-mapping"?: "neutral" | "aces" | "agx" | "commerce";
  "environment-image"?: string;
  style?: CSSProperties;
};

declare module "react" {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements {
      "model-viewer": ModelViewerProps;
    }
  }
}

type ModelViewerElement = HTMLElement & {
  cameraOrbit: string;
  autoRotate: boolean;
  getCameraOrbit(): { theta: number; phi: number; radius: number };
};

/** Камера: в покое — строго сверху, при наведении — сбоку и следит за мышью. */
const RADIUS = "125%";
const SIDE_PHI = 65; // градусы от вертикали
const PHI_SWING = 15; // насколько наклон гуляет от движения мыши по вертикали
const DEG_PER_PX = 0.25; // поворот тарелки на пиксель движения мыши
const IDLE_MS = 5000; // мышь замерла — камера возвращается наверх
const LEAVE_MS = 1500; // курсор ушёл с тарелки — ещё столько она следит за мышью, потом наверх
const SMOOTHING_MS = 90; // плавность камеры (interpolation-decay model-viewer, по умолчанию 50): больше — мягче

/**
 * Котлетка, которую можно покрутить. Библиотека model-viewer (с three.js внутри) грузится,
 * только когда блок подъезжает к экрану, — на первый экран и PageSpeed не влияет.
 * Без мыши тарелка медленно вращается под камерой сверху; наведение уводит камеру вбок,
 * и тарелка поворачивается туда, куда ведут мышь (на телефоне — пальцем).
 */
export function PattyViewer({ src, alt, loadingLabel }: { src: string; alt: string; loadingLabel: string }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        import("@google/model-viewer").then(() => setReady(true));
      },
      { rootMargin: "400px" },
    );
    observer.observe(host);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!ready) return;
    const host = hostRef.current;
    const viewer = host?.querySelector<ModelViewerElement>("model-viewer");
    if (!host || !viewer) return;

    let active = false;
    let theta = 0;
    let lastX = 0;
    let idleTimer: ReturnType<typeof setTimeout> | undefined;
    let leaveTimer: ReturnType<typeof setTimeout> | undefined;

    // После ухода курсора следим за мышью по всему окну, пока не истечёт LEAVE_MS.
    const followOutside = (e: PointerEvent) => follow(e);
    const stopOutside = () => {
      clearTimeout(leaveTimer);
      window.removeEventListener("pointermove", followOutside);
    };

    const toTop = () => {
      clearTimeout(idleTimer);
      stopOutside();
      if (!active) return;
      active = false;
      viewer.cameraOrbit = `${theta}deg 0deg ${RADIUS}`;
      viewer.autoRotate = true;
    };

    const follow = (e: PointerEvent) => {
      if (!active) {
        active = true;
        viewer.autoRotate = false;
        theta = (viewer.getCameraOrbit().theta * 180) / Math.PI;
      } else {
        theta -= (e.clientX - lastX) * DEG_PER_PX;
      }
      lastX = e.clientX;
      const rect = host.getBoundingClientRect();
      const y = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
      const phi = SIDE_PHI + (y - 0.5) * 2 * PHI_SWING;
      viewer.cameraOrbit = `${theta}deg ${phi}deg ${RADIUS}`;
      clearTimeout(idleTimer);
      idleTimer = setTimeout(toTop, IDLE_MS);
    };

    // На тачскрине pointerleave приходит сразу после касания — там возвращаемся только по таймеру.
    const onEnter = (e: PointerEvent) => {
      stopOutside();
      follow(e);
    };
    const onLeave = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !active) return;
      window.addEventListener("pointermove", followOutside);
      leaveTimer = setTimeout(toTop, LEAVE_MS);
    };
    const onLoad = () => setLoaded(true);

    viewer.addEventListener("load", onLoad);
    host.addEventListener("pointerenter", onEnter);
    host.addEventListener("pointermove", follow);
    host.addEventListener("pointerleave", onLeave);
    return () => {
      clearTimeout(idleTimer);
      stopOutside();
      viewer.removeEventListener("load", onLoad);
      host.removeEventListener("pointerenter", onEnter);
      host.removeEventListener("pointermove", follow);
      host.removeEventListener("pointerleave", onLeave);
    };
  }, [ready]);

  return (
    <div ref={hostRef} className="relative aspect-square w-full touch-pan-y">
      {ready && (
        <model-viewer
          src={src}
          alt={alt}
          auto-rotate
          auto-rotate-delay={0}
          rotation-per-second="18deg"
          interaction-prompt="none"
          interpolation-decay={SMOOTHING_MS}
          camera-orbit="0deg 0deg 125%"
          min-camera-orbit="auto 0deg 125%"
          max-camera-orbit="auto 80deg 125%"
          shadow-intensity={0.8}
          shadow-softness={1}
          exposure={1}
          tone-mapping="neutral"
          environment-image="/models/food-env.hdr"
          style={{ width: "100%", height: "100%", background: "transparent", outline: "none" }}
        >
          {/* Вместо стандартной серой полосы загрузки — наша подпись ниже. */}
          <div slot="progress-bar" />
        </model-viewer>
      )}
      {!loaded && (
        <p className="absolute inset-0 grid place-items-center text-center font-hand text-body text-muted" aria-hidden="true">
          {loadingLabel}
        </p>
      )}
    </div>
  );
}
