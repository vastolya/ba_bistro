/* eslint-disable @next/next/no-img-element -- векторный логотип: оптимизатор Next.js ему не нужен */
import { InlineScript } from "./InlineScript";
import "./preloader.css";

/** Не меньше: чтобы Ба успела перепрыгнуть котлетку (прыжок — 35–75% от --lap в preloader.css). */
const MIN_MS = 1300;
/** Не больше: при плохой связи показываем сайт как есть, а не держим гостя на заставке. */
const MAX_MS = 4000;
/** Повторная загрузка в той же вкладке: заставка нужна, только если разметка и стили шли дольше этого. */
const SLOW_MS = 800;
/** Уход листа — с запасом к длительности preloader-sheet (задержка + движение). */
const LEAVE_MS = 1100;

/**
 * Управляет атрибутом data-state: нет — заставка скрыта, wait — белый лист, пока грузится
 * рисунок Ба, run — Ба едет, leave — уезжает.
 * Без React: заставка нужна раньше, чем загрузится скрипт сайта, и должна уйти, даже если он не загрузился.
 * Ждём разметку, шрифты и главное фото первого экрана (fetchPriority="high").
 */
const script = `(function(){
var el=document.getElementById("preloader");
try{
if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
if(sessionStorage.getItem("ba-preloader")&&performance.now()<${SLOW_MS})return;
sessionStorage.setItem("ba-preloader","1");
}catch(e){return}
el.dataset.state="wait";
var wait=function(ms){return new Promise(function(r){setTimeout(r,ms)})};
var ride=el.querySelector("img").decode().catch(function(){}).then(function(){
if(el.dataset.state==="wait")el.dataset.state="run";
return wait(${MIN_MS});
});
var ready=new Promise(function(r){
if(document.readyState!=="loading")r();else document.addEventListener("DOMContentLoaded",r);
}).then(function(){
var photos=[].slice.call(document.querySelectorAll('img[fetchpriority="high"]')).map(function(i){return i.decode().catch(function(){})});
return Promise.all(photos.concat(document.fonts.ready));
}).catch(function(){});
Promise.race([Promise.all([ready,ride]),wait(${MAX_MS})]).then(function(){
el.dataset.state="leave";
return wait(${LEAVE_MS});
}).then(function(){el.removeAttribute("data-state")});
})()`;

/** Длина повторяющегося куска склона = --slope в preloader.css. */
const SLOPE = 900;

/**
 * Заставка на время загрузки: Ба с логотипа едет на лыжах по склону и перепрыгивает котлетку,
 * а когда страница готова — уезжает влево и утягивает за собой белый лист.
 * Первая загрузка во вкладке — всегда, повторные — только на медленной сети; переходы внутри сайта — без неё; без JS и при reduced motion не показывается.
 */
export function Preloader() {
  return (
    <>
      <div id="preloader" className="preloader" aria-hidden="true" suppressHydrationWarning>
        <div className="preloader-sheet">
          {/* Правый край листа, проведённый от руки: виден, только когда лист уезжает. */}
          <svg className="preloader-edge" viewBox="0 0 100 800" preserveAspectRatio="none">
            <path fill="var(--color-paper)" d="M0 0H92C80 70 88 130 74 205S66 330 52 410 46 540 30 615 18 730 4 800H0Z" />
            <path fill="none" stroke="currentColor" strokeWidth={4.5} vectorEffect="non-scaling-stroke" d="M92 0C80 70 88 130 74 205S66 330 52 410 46 540 30 615 18 730 4 800" />
          </svg>
          <div className="preloader-clip"><div className="preloader-scene">
            <svg className="preloader-slope" width={SLOPE * 6} height={150} fill="none" stroke="currentColor" strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round">
              <defs>
                <g id="preloader-slope">
                  {/* Снег: начало и конец на одной высоте и с одним наклоном — стык не виден. */}
                  <path d="M0 40C60 37 104 42 160 41S262 36 330 39 446 43 510 41 624 37 690 39 838 43 900 40" />
                  {/* Котлетка с полосками от гриля. */}
                  <path fill="var(--color-paper)" d="M375 36c-6-3-7-9-3-13-1-6 5-10 10-9 4-5 11-6 15-3 6-4 13-3 17 0 6-2 12 1 13 6 6 2 8 9 4 13 1 5-4 8-9 7-15 2-32 2-47-1Z" />
                  <path d="M387 25q7-4 13 0t14-1" strokeWidth={3.5} />
                  {/* Ёлки и штрихи снега — под склоном, чтобы не просвечивали сквозь рисунок Ба. */}
                  <path d="M150 128l-1-13M149 66l-17 23 9-1-15 22q23 7 47 1l-15-23 8 0Z" />
                  <path d="M716 118l1-10M717 70l-13 18 7 0-12 18q18 5 37 0l-12-18 6 0Z" strokeWidth={4} />
                  <path d="M262 74q14-2 26 0M322 98q9-1 17 0M520 84q18-2 34 1M590 112q8-1 15 0M838 82q12-2 24 0" strokeWidth={3.5} />
                </g>
              </defs>
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <use key={i} href="#preloader-slope" x={i * SLOPE} />
              ))}
            </svg>
            <div className="preloader-rider">
              <div className="preloader-jump">
                <img className="preloader-ba" src="/brand/logo-0.svg" width={306} height={378} alt="" fetchPriority="high" />
                <svg className="preloader-wind" viewBox="0 0 60 90" fill="none" stroke="currentColor" strokeWidth={4.5} strokeLinecap="round">
                  <path d="M4 10q12-1 22 0" />
                  <path d="M16 42q18-2 36 0" />
                  <path d="M8 74q9-1 17 0" />
                </svg>
              </div>
            </div>
          </div></div>
        </div>
      </div>
      <InlineScript html={script} />
    </>
  );
}
