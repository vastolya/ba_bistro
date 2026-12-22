/**
 * Схема курорта из буклета ресторана, перерисованная вектором: координаты сняты с буклета (кадр — его фрагмент),
 * цвета линий — как на схеме курорта: красная и зелёная — подъёмники и трассы, синяя — «Кедровая».
 * Подписи чуть крупнее, чем в буклете, чтобы читались и в окне на телефоне.
 */
export function BookletMap() {
  return (
    <svg
      viewBox="64 240 504 434"
      role="img"
      aria-label="Схема из буклета: от парковки P1 пешком через вход на курорт, на подъёмнике «Чуйский тракт» до верхней станции, 1020 метров, затем по синей трассе «Кедровая» к Ба, вход у нижней станции подъёмника «Восход»"
      className="booklet"
    >
      <path
        className="booklet-sheet"
        d="M200 250C270 249 345 245 415 246c34 1 70 9 106 24 28 13 40 38 40 72-2 70-14 160-20 232-4 32-22 50-52 62-48 20-108 32-168 32-70-1-136-14-196-36-22-10-30-24-36-48-10-38-19-66-19-98 0-50 0-90 4-138 4-38 14-66 42-82 26-12 56-14 84-16Z"
      />

      <g className="booklet-lines">
        {/* «Ледник» и «Марал» */}
        <path className="is-green" d="M362 628c3-50 8-98 18-152M396 465l54-54M488 372l47-49" />
        {/* пешком от парковки, «Чуйский тракт» вверх */}
        <path className="is-red is-walk" d="M211 630c-22-8-24-18-8-28 20-14 16-34-20-40" />
        <path className="is-red" d="M181 561c4-40 8-80 13-112M196 414c4-26 8-50 12-74M180 494l8-11 6 12M194 389l8-11 5 12" />
        {/* красная от второй точки к Ба */}
        <path className="is-red" d="M361 295c10 22 4 34-10 42-22 10-46 20-70 31M352 326l-1 11 11 1M322 345l-9 7 9 6" />
        {/* «Кедровая» */}
        <path className="is-blue" d="M210 339c24 6 42 14 66 29M256 348l4 11-12 2" />
      </g>

      <g className="booklet-dots">
        {[[211, 630], [181, 562], [209, 338], [360, 294], [536, 322], [381, 474], [394, 467], [361, 630]].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={5.5} />
        ))}
        <circle className="booklet-ring" cx={279} cy={369} r={8.5} />
        <circle cx={279} cy={369} r={4.5} />
      </g>

      {/* кабинка */}
      <path className="booklet-ink" d="M180 416c10-3 20-3 29 0 3 10 3 20 0 30-10 3-20 3-29 0-3-10-3-20 0-30Z" />
      <path className="booklet-ink" d="M186 424l18-4M195 422v5M187 429c5-2 11-2 16 0 2 4 2 8 0 12-5 1-11 1-16 0-2-4-2-8 0-12ZM186 435h18" />

      {/* Ба */}
      <path className="booklet-ink" d="M262 294c18-5 40-5 58 0 8 4 7 16 3 28-5 14-18 22-34 25l-8 7-3-8c-14-3-22-12-24-25-2-12 0-22 8-27Z" />
      <image href="/brand/wordmark.svg" x={263} y={299} width={51} height={35} />
      <image href="/illustrations/cat-back.svg" x={428} y={486} width={86} height={102} />

      <g className="booklet-hand">
        <text x={216} y={277} textAnchor="end">ресторан<tspan x={216} dy={17}>Панорама</tspan></text>
        <text x={193} y={322} textAnchor="end">верхняя<tspan x={193} dy={17}>станция</tspan><tspan x={193} dy={17}>1020 м</tspan></text>
        <text x={170} y={444} textAnchor="end">поднимайся</text>
        <text transform="translate(207 555) rotate(-82)" className="is-small">Чуйский тракт</text>
        <text x={218} y={400} className="is-blue">«Кедровая»</text>
        <text x={420} y={371} textAnchor="middle" className="is-big">Жду в Ба!</text>
        <text x={526} y={314} textAnchor="end">Марал</text>
        <text transform="translate(391 574) rotate(-82)">Ледник</text>
        <text x={232} y={577}>пешком</text>
        <text x={225} y={636}>парковка P1</text>
      </g>
      <g className="booklet-text">
        <text x={218} y={416} className="is-blue">спускайся<tspan x={218} dy={15}>по синей</tspan></text>
        <text x={420} y={389} textAnchor="middle">вход у нижней станции<tspan x={420} dy={17}>подъёмника «Восход»</tspan></text>
        <text x={232} y={593}>через вход<tspan x={232} dy={15}>на курорт</tspan></text>
      </g>
    </svg>
  );
}
