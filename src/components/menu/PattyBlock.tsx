import { existsSync } from "node:fs";
import path from "node:path";
import { PattyViewer } from "./PattyViewer";

/**
 * Свои модели из Meshy AI, сжатые gltf-transform (см. README).
 * Блок показывает только те, чьи файлы есть в public/.
 * Раскладка: первые две — слева и справа от текста, остальные — рядом по центру под ним.
 */
const MODELS = [
  {
    src: "/models/patty.glb",
    alt: "3D-модель миски риса с котлетой на гриле, её можно вращать",
    loadingLabel: "Ба несёт котлетку…",
  },
  {
    src: "/models/salmon.glb",
    alt: "3D-модель миски риса с лососем, её можно вращать",
    loadingLabel: "Ба несёт лосося…",
  },
  {
    src: "/models/puree.glb",
    alt: "3D-модель котлеты с картофельным пюре, её можно вращать",
    loadingLabel: "Ба несёт пюрешку…",
  },
  {
    src: "/models/pickles.glb",
    alt: "3D-модель тарелки с маринованными овощами, её можно вращать",
    loadingLabel: "Ба несёт соленья…",
  },
  {
    src: "/models/salad.glb",
    alt: "3D-модель миски с салатом, её можно вращать",
    loadingLabel: "Ба несёт салат…",
  },
];

/** Блок «Покрути миску» на странице меню, под шапкой: первые две модели по бокам от текста, остальные — рядом по центру под ним. */
export function PattyBlock() {
  const models = MODELS.filter((m) => existsSync(path.join(process.cwd(), "public", m.src)));
  if (models.length === 0) return null;
  const [left, right, ...rest] = models;

  return (
    <section aria-labelledby="patty-title" className="overflow-hidden px-4 py-12 sm:px-8">
      <div className="mx-auto grid max-w-[85rem] gap-y-6">
        <div className="grid grid-cols-2 items-center gap-x-4 gap-y-6 md:grid-cols-4 md:gap-x-8">
          <h2
            id="patty-title"
            className="col-span-2 mx-auto max-w-[30rem] text-center font-hand text-h4 md:col-start-2 md:row-start-1 md:text-h3"
          >
            Рис с котлетой из мраморной говядины или с лососем, котлета с пюре, соленья, салат
          </h2>
          <div className={`mx-auto w-full max-w-[22rem] md:col-start-1 md:row-start-1 ${right ? "" : "col-span-2 max-w-[50%]"}`}>
            <PattyViewer {...left} />
          </div>
          {right && (
            <div className="mx-auto w-full max-w-[22rem] md:col-start-4 md:row-start-1">
              <PattyViewer {...right} />
            </div>
          )}
        </div>
        {rest.length > 0 && (
          // Та же ширина, что у колонки сетки выше (половина на телефоне, четверть на компьютере), — ряд по центру.
          <div className="-mx-2 flex flex-wrap justify-center gap-y-6 md:-mx-4">
            {rest.map((model) => (
              <div key={model.src} className="w-1/2 px-2 md:w-1/4 md:px-4">
                <div className="mx-auto w-full max-w-[22rem]">
                  <PattyViewer {...model} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
