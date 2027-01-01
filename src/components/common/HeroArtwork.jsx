import { useId } from "react";

const ink = "currentColor";
const paper = "var(--ui-hero-base)";
const orange = "var(--rb-orange)";

// Local radius 45. The two side channels join the silhouette at (±36, ±27).
export function BasketballSeams({ id }) {
  return (
    <path id={id} fill="none" strokeLinecap="round" d="
      M-45 0A45 5.5 0 0 1 45 0
      M0 -45A4 45 0 0 1 0 45
      M-36 -27C-24 -27 -15 -16 -14.5 -5S-22 20 -36 27
      M36 -27C27 -25 22.25 -14.5 21.5 -5S26 19 36 27
    " />
  );
}

// The six front hooks follow the near half of the rim. Only the mesh below
// the first row of knots moves, so the cords stay attached through the shot.
const net = {
  back: "M268 112L282 150 280 103 303 150 311 98 330 150 349 98 357 150 380 103 378 150 392 112",
  front: "M268 112Q273 137 282 150L280 121 303 150 311 126 330 150 349 126 357 150 380 121 378 150Q387 137 392 112",
  mesh: `
    M282 150L298 169 295 187 306 203
    M303 150L320 170 310 189 323 205
    M330 150L340 170 330 190 337 205
    M357 150L362 169 350 189 354 203
    M378 150L373 168 365 187 368 202
    M378 150L362 169 365 187 354 203
    M357 150L340 170 350 189 337 205
    M330 150L320 170 330 190 323 205
    M303 150L298 169 310 189 306 203
    M282 150L287 168 295 187 292 202
    C293 221 296 221 306 203C311 224 314 224 323 205
    C328 227 332 227 337 205C346 224 349 224 354 203
    C364 221 367 221 368 202`,
};

export function BasketShot() {
  const id = useId();
  const dots = `url(#${id}-dots)`;
  const frontRim = "M268 112a62 15 0 0 0 124 0";
  return (
    <g stroke="none" strokeLinejoin="round" strokeLinecap="round">
      <defs>
        <pattern id={`${id}-dots`} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(27)">
          <circle cx="2.5" cy="2.5" r="1.35" fill="currentColor" />
        </pattern>
        <pattern id={`${id}-leather`} width="4" height="4" patternUnits="userSpaceOnUse">
          <path d="M1 1h.1M3 3h.1" stroke="var(--ui-action-ink)" strokeWidth="1.3" strokeLinecap="round" />
        </pattern>
        <clipPath id={`${id}-ball`}><circle r="44" /></clipPath>
      </defs>
      <g className="home-court-print">
        <path d="M28 202 376 -21h78L106 202Z" fill={dots} opacity=".13" />
        <path d="M6 159 231 11 77 135ZM145 144 403 -16 298 61Z" fill={ink} opacity=".08" />
        <path d="M39 138Q188 -32 306 75" stroke={orange} strokeDasharray="2 7" strokeWidth="2" />
      </g>

      {/* The target's bottom midpoint is the mount origin. The support ends
          at (-25, 15), projected onto the back of the rim at (359, 99). */}
      <g transform="matrix(1 .12 0 1 384 87)" stroke={ink}>
        <path d="M-87-69L-82-72H89Q93-72 93-68V22Q93 25 87 28Z" fill={ink} strokeWidth="2" />
        <rect x="-89" y="-70" width="178" height="99" rx="4" fill="var(--ui-box-bg)" strokeWidth="3.5" />
        <path d="M-85 25V-66H-34L-79 25ZM85-66V25H40Z" fill={dots} fillOpacity=".16" stroke="none" />
        <path d="M-82 4l35-70h12L-80 24h-2Zm10 20 45-90h5l-45 90Z" fill={ink} opacity=".12" stroke="none" />
        <rect x="-36" y="-49" width="72" height="49" strokeWidth="4.5" />
        <path d="M-81-62h.1M81-62h.1M-81 21h.1M81 21h.1" strokeWidth="3.5" />

        <g fill={orange} stroke="var(--ui-action-ink)" strokeWidth="2.5">
          <rect x="-16" y="-8" width="32" height="22" rx="2" />
          <path d="M-11-3h.1M11-3h.1M11 9h.1" strokeWidth="3" />
          <path d="M7 0v12l-25 6v-3Z" />
          <path d="M-7 0H7L-18 15H-32Z" fill="var(--rb-orange-2)" />
        </g>
      </g>

      <g stroke={ink} strokeWidth="1.8" opacity=".32">
        <path d={net.back} />
        <path className="home-court-net" d="M282 150L303 164 312 180 330 195 348 211M303 150L330 164 348 180 364 195M330 150L357 164 366 180M378 150L357 164 348 180 330 195 312 211M357 150L330 164 312 180 296 195M330 150L303 164 294 180" />
      </g>
      <ellipse cx="330" cy="112" rx="62" ry="15" stroke="var(--ui-action-ink)" strokeWidth="8" />
      <ellipse cx="330" cy="112" rx="62" ry="15" stroke={orange} strokeWidth="5" />

      <g className="home-court-shot">
        <circle r="45" fill="var(--action-primary-bg)" stroke="var(--ui-action-ink)" strokeWidth="3" />
        <g clipPath={`url(#${id}-ball)`}>
          <path d="M-45-12Q3-62 33-30Q48 32-41 32L-49 8Z" fill="var(--rb-orange-2)" />
          <path d="M-50 3C-13 32 32 2 30-42L55-20V53H-42Z" fill="var(--rb-orange)" />
          <path d="M-45 0C-30 43 34 20 42-19L51 45H-46Z" fill="var(--ui-action-ink)" opacity=".33" />
          <path d="M-48-25C-44 25 23 43 47-27V46H-48Z" fill={dots} color="var(--ui-action-ink)" opacity=".9" />
          <circle r="44" fill={`url(#${id}-leather)`} opacity=".32" />
          <path d="M-37-12Q-27-37 0-39Q-27-31-37-12" fill="var(--rb-cream)" />
          <path d="M6 41Q32 35 41 9" stroke="var(--action-primary-bg)" strokeWidth="2" />
          <g className="home-court-spin" stroke="var(--ui-action-ink)" strokeWidth="3.1">
            <BasketballSeams />
          </g>
        </g>
      </g>

      <g stroke={ink} strokeWidth="2.6">
        <path d={net.front} />
        <path className="home-court-net" d={net.mesh} />
      </g>
      <path d={frontRim} stroke="var(--ui-action-ink)" strokeWidth="10" />
      <path d={frontRim} stroke={orange} strokeWidth="6.5" />
      <path d="M272 115Q288 126 330 126T388 115" stroke="var(--rb-cream)" opacity=".62" strokeWidth="1.5" />
    </g>
  );
}

function Basket() {
  return (
    <g transform="translate(130 0) scale(.82)">
      <BasketShot />
    </g>
  );
}

function HighTop({ dots, hatch }) {
  return (
    <>
      <path d="M106 162l167-58-110 52Zm91 17 137-32 44 21Zm252-67 240-88-135 88Z" fill={dots} stroke="none" />
      <path d="M120 178l184-31m-74 30 115-17M496 100l116-57m-82 56 122-51" strokeWidth="2" opacity=".6" />
      <path d="M348 161l-167 22m331-67 102-36" stroke={orange} strokeWidth="4" />
      <g className="hero-art__shoe">
        <g transform="rotate(-11 390 105)" strokeWidth="3.3">
          <path d="M465 73q-3-28 7-45l13 2q-10 22-5 45Z" fill={orange} />
          <path d="M291 111q32-2 59-23l36-33q-8-17-5-26 10-4 24 6l13 10q25 24 50-2 9 3 10 14l4 32q12 17 9 34c-3 12-17 20-37 19l-45-2c-27 1-87 16-120 7q-24-7-25-19 3-12 27-17Z" fill={paper} />
          <path d="M404 51q15 30 40 22 29-11 31-19l4 23q-47 13-54 49l-31 1 13-39-20-21Z" fill={dots} strokeWidth="2" />
          <path d="M386 57q22 27 49 23 34-4 43-19l-1-10-7-9q-20 21-46 6l-19-13Z" fill={ink} />
          <path d="M412 53q24 29 55 4" stroke={paper} strokeWidth="3" />
          <path d="M279 115q34-5 45 8l3 14-58-4q-2-11 10-18Zm151 13q27-32 50-40l9 20-23 18Z" fill={orange} />
          <path d="M304 110q29-13 42 21l18 1q16-13 32-17l11-24-25-36-12 13-39 27Z" fill={paper} strokeWidth="2" />
          <path d="M329 101l50-41 17 27-50 31Z" fill={ink} />
          {[0, 1, 2, 3, 4].map((n) => (
            <g key={n} transform={`translate(${343 + n * 10} ${111 - n * 8})`}>
              <circle r="4.3" fill={paper} strokeWidth="1.8" />
              <path d="M0 0l-12-15" strokeWidth="8" />
              <path d="M0 0l-12-15" stroke={paper} strokeWidth="4" />
            </g>
          ))}
          <path d="M363 129q31-25 65-34l-13 14 40-11-45 27-22 2 16-14Z" fill={orange} strokeWidth="1.8" />
          <path d="M298 116q18 0 21 13m114-8q23-21 45-27M425 85q30-1 50-14" strokeDasharray="2 4" strokeWidth="1.55" />
          <path d="M264 125c41 21 104 3 153 1l42-3q21-1 32-12l4 21q-14 17-49 15l-47-1-64 10q-64 9-75-19Z" fill={paper} />
          <path d="M260 136q16 19 73 14l68-10q49 6 91-11l2 8-12 8-6-2-12 7-25 1-5-3-34 2-66 11q-68 5-74-25Z" fill={ink} />
          <path d="M405 131l63-4-11 8-60 1Z" fill={hatch} strokeWidth="1.6" />
          <path d="M290 145l-3 8m11-6-2 8m11-7-1 8m11-8v9m12-9v8m14-10v8" stroke={paper} strokeWidth="2" />
        </g>
        <g className="hero-art__laces" strokeWidth="3.5">
          <path d="M366 68C313 9 271 31 309 49Q335 61 366 68C342 5 404 7 366 68Q350 82 307 69C248 53 259 100 206 98" />
          <path d="M364 68q-14-28-46-24M206 98l-14-4" stroke={orange} />
        </g>
      </g>
    </>
  );
}

function Jersey({ dots, hatch }) {
  return (
    <>
      <path d="M95 150C176 129 206 39 342 28Q285 36 261 78C183 155 152 155 95 150ZM447 175Q559 72 672 90Q575 102 548 140Z" fill={dots} stroke="none" />
      <path d="M153 120C213 90 236 20 332 17M148 167Q226 156 264 109M462 167Q532 108 623 109M512 168Q573 125 602 128" strokeWidth="1.7" opacity=".65" />
      <path d="M189 128Q216 111 239 84M508 126Q548 101 584 94" stroke={orange} strokeWidth="4" />
      <g className="hero-art__fabric">
        <g transform="rotate(10 390 86)" strokeWidth="3">
          {/* The reverse of the collar and the lifted hem show through the folds. */}
          <path d="M335 155Q368 195 435 165l34-16-7-12-88 10ZM347 18Q391 32 420 8l-7 50-57 8Z" fill={ink} />
          <path d="M363 22q26 7 46-6l-4 13-31 13Z" fill={hatch} stroke={paper} strokeWidth="1.5" />
          <path d="M337 19l22-5q7 19 27 24 19-6 23-31l24 2c-1 23 7 45 29 55l-6 18q-3 8 4 14l-4 9q3 17 16 36l-3 12q-12-4-26 2c-16 9-30 22-51 17q-15-5-30-1-25 8-53-5l9-15q13-19 14-34l7-14q-4-4-1-13l-14-15q23-21 13-56Z" fill={paper} strokeWidth="4" />
          <path d="M329 77q20-28 13-58l8-2q5 42-15 66ZM425 10q-2 47 34 63l-3 10q-42-16-39-73Z" fill={orange} strokeWidth="1.8" />
          <path d="M351 16q6 27 36 31 26-12 30-39l-8-1q-5 24-23 31-18-4-27-24Z" fill={orange} strokeWidth="2" />
          <path d="M352 28q7 19 35 24 17-5 29-28M341 85q9-8 13-31m63-14q4 20 19 33" strokeWidth="1.35" strokeDasharray="2 3" />
          <path d="M336 84q20 7 15 30l-12 31-8 26-20-6 12-20 8-25 7-14-1-13ZM436 70q21 10 19 18l5 8-4 10q2 14 16 35l-3 9-14-7q-14-28-13-47Z" fill={dots} strokeWidth="1.8" />
          <path d="M336 82q15 16 8 30l-9 27-16 29-8-4 11-18 11-32 6-12-2-6ZM442 75l13 8q-4 10 4 15l-4 7q5 21 16 36l-11-5-10-18Z" fill={orange} strokeWidth="1.5" />
          <path d="M350 29q7 23 21 31l-12-3-14 22q10-29 5-50Zm72 19q8 34 25 42l-9 8-19-39Zm-83 56 30-15-20 20 7 3-17 22 6-23Zm116 14q-14 4-39 19l18-2q-12 13-53 17l28 10 37-14 20-2Z" fill={hatch} stroke="none" />
          <path d="M348 79l14-13m-17 31 19-12m57-20 11 15m-89 58q15-17 39-19m59-7-14 10m-70 26q15-14 45-13" strokeWidth="1.8" />
          {/* Screen-printed numerals follow the bias of the shirt. */}
          <g transform="translate(365 68) skewY(-7) skewX(-4)" fill={orange} strokeWidth="2.2">
            <path fillRule="evenodd" d="M0 7l6-7h17l6 6v34l-7 7H6l-6-6ZM10 10v27h9V10Z" />
            <path d="M35 0h23l6 6v12l-5 5 6 5v12l-6 7H35V36h19v-8H42v-9h12v-9H35Z" />
          </g>
          <path d="M314 158q21 10 48 3 18-4 33 2c32 6 43-23 72-19l2 9c-29-3-43 28-76 19q-16-5-31-1-29 8-53-5Z" fill={orange} strokeWidth="2" />
          <path d="M321 153q18 9 45 2 12-4 30 2 18 5 38-10" strokeWidth="1.5" strokeDasharray="2 3" />
          <path d="M350 144l22-5 1 10-23 5Z" fill={ink} strokeWidth="1.5" />
          <path d="M354 148l6-1m4-1 5-1" stroke={paper} strokeWidth="1.7" />
        </g>
      </g>
    </>
  );
}

function Trophy({ dots, hatch }) {
  return (
    <>
      <path d="M383 141 145 60l148 22L215 9Zm24-16L577-9l-37 69 134-19Z" stroke="none" fill={dots} />
      <path d="M183 43l95 44m-78 19 89 11m-27-96 34 36m212-3 40-45m-43 88 126-48m-114 67 73-3" strokeWidth="1.7" opacity=".65" />
      <g className="hero-art__confetti" strokeWidth="3.5">
        <path d="M227 70l-9 12m23 51 9 12m-4-127 11 3m281 93 6 15m22-89 10 1M491 29l8-16M326 151l6-5" stroke={orange} />
        <path d="M273 83l-7-15 7 5 7-4m-29 57-12-5m303-50-4-10 10 4 6-11m-60 99 9-4" strokeWidth="2.5" />
        <path d="M303 3l3 11 10 2-10 3-3 10-3-10-10-3 10-2Zm236 133 3 10 10 3-10 2-3 11-3-11-10-2 10-3Z" fill={ink} strokeWidth="1" />
      </g>
      <g strokeWidth="3">
        <g className="hero-art__ribbons" fill={orange}>
          <path d="M314 50C263 56 310 128 216 141l29 6-9 17c85-23 39-76 84-98Z" />
          <path d="M464 49c49 3 10 49 69 49q50-2 67 36l-25-14-4 15c-19-37-58 9-86-45l-21-24Z" />
          <path d="M275 130q13-10 19-41l-1 23-6 17-21 17Zm224-35q7 15 49 5l-18 10q-22 5-31-15Z" fill={hatch} strokeWidth="1" />
        </g>
        {[false, true].map((mirror) => (
          <g key={String(mirror)} transform={mirror ? "translate(780) scale(-1 1)" : undefined}>
            <path d="M338 36C284 6 270 74 326 93q22 7 27 1l3-13c-49 6-70-55-20-32Z" fill={orange} />
            <path d="M326 38q-27-9-28 13m9 22q11 14 31 15" stroke={paper} strokeWidth="2.5" />
            <path d="M321 53q-12 1-11-10l4-7 9 3Z" fill={ink} />
          </g>
        ))}
        <path d="M373 106q10 27-22 37v8h78v-8q-31-10-22-37Z" fill={orange} />
        <path d="M381 115q3 19-15 26h22l2-28m13 14q3 10 12 14" fill={paper} strokeWidth="2" />
        <path d="M327 23q0 70 46 89 17 8 34 0 46-19 46-89Z" fill={orange} strokeWidth="4" />
        <path d="M336 34q9 56 38 69-20-18-20-64Zm24 5q1 18 7 28l-2-29Z" fill={paper} stroke="none" />
        <path d="M413 37q2 51-19 77 40-11 50-83Z" fill={hatch} stroke="none" />
        <path d="M437 39q-3 33-21 54" strokeWidth="3" />
        <ellipse cx="390" cy="23" rx="65" ry="13" fill={orange} />
        <ellipse cx="390" cy="22" rx="56" ry="7" fill={ink} strokeWidth="2" />
        <path d="M350 25q30-9 81 0" stroke={paper} strokeWidth="2" />
        <path d="M390 48l7 15 16 2-12 12 3 16-14-8-14 8 3-16-12-12 16-2Z" fill={paper} strokeWidth="2.5" />
        <path d="M390 50v23l-13 18 13-7 13 7-4-15 12-10-16-1Z" fill={dots} stroke="none" />
        <path d="M346 144h88l7 31H339Z" fill={ink} />
        <path d="M351 148h78l4 21h-86Z" fill={paper} strokeWidth="2" />
        <path d="M363 153h54v12h-54Z" fill={orange} strokeWidth="1.6" />
        <path d="M369 159h.1m8 0h26m8 0h.1" strokeWidth="2.6" />
        <path d="M336 175h108v7H336Z" fill={orange} />
      </g>
      <path className="hero-art__gleam" d="M448 4l4 15 14 4-14 3-4 16-4-16-14-3 14-4Z" fill={paper} strokeWidth="1.7" />
    </>
  );
}

function Whistle({ dots, hatch }) {
  return (
    <>
      <path d="M306 168q-70 27-162-8 76 14 157-22ZM459 52Q535 6 638 18L478 67Z" fill={dots} stroke="none" />
      <g className="hero-art__echo" strokeWidth="3">
        <path d="M367 42l-8-23m32 20 7-32m15 37 17-21m102 37 76-13m-72 31 108-4m-116 20 46 14" stroke={orange} />
        <path d="M378 35l-1-14m34 8 5-12m127 50 35-6m-28 32 57 8" strokeWidth="1.8" />
      </g>
      <g className="hero-art__cord">
        {["M337 134C269 198 217 45 137 104", "M137 104C57 163 186 205 241 96S128 27 65 65"].map((d) => (
          <g key={d}>
            <path d={d} strokeWidth="10" />
            <path d={d} stroke={orange} strokeWidth="5" />
            <path d={d} stroke={paper} strokeWidth="2" strokeDasharray="2 6" />
          </g>
        ))}
      </g>
      <g transform="rotate(-13 335 134)" strokeWidth="3.5">
        <ellipse cx="330" cy="133" rx="21" ry="15" strokeWidth="8" />
        <ellipse cx="330" cy="133" rx="21" ry="15" stroke={paper} strokeWidth="3.5" />
        <path d="M351 122l-10 4q-10 8 0 17l17-4Z" fill={orange} />
        <path d="M347 113c0-29 22-51 60-51l23 1 82 17v26l-21 14-47-6q-8 50-62 46c-24-3-35-23-35-47Z" fill={orange} strokeWidth="4" />
        <path d="M371 79l25-16q55-1 116 17l-23 12-54-9-15 10Z" fill={paper} strokeWidth="2" />
        <path d="M400 71l16-7 32 4-18 10Z" fill={ink} />
        <path d="M415 73l8-4 14 2-8 4Z" fill={dots} stroke={paper} strokeWidth="1.4" />
        <path d="M405 80l84 12v28l-57-6-1 14-21 20Z" fill={orange} strokeWidth="2.4" />
        <path d="M442 104l47 7v9l-48-6Z" fill={hatch} strokeWidth="1" />
        <path d="M493 97l14-9v14l-14 9Z" fill={ink} />
        <circle cx="388" cy="119" r="42" fill={paper} strokeWidth="4" />
        <circle cx="388" cy="119" r="34" fill={orange} strokeWidth="2.4" />
        <path d="M359 134q50 14 55-35a33 33 0 0 1-55 35Z" fill={hatch} stroke="none" />
        <path d="M361 115q5-22 26-23m10 2 6 3M445 93l31 6" stroke={paper} strokeWidth="3.5" />
        <path d="M372 143q29 13 42-18" strokeWidth="2.5" />
        <path d="M337 134l8-3" stroke={paper} strokeWidth="3" />
      </g>
    </>
  );
}

const subjects = { basket: Basket, shoe: HighTop, jersey: Jersey, trophy: Trophy, whistle: Whistle };

export default function HeroArtwork({ motif = "basket", placement = "center" }) {
  const id = useId();
  const Subject = subjects[motif];

  const artwork = (
    <svg className={`hero-art hero-art--${placement}`} viewBox="0 0 780 192" aria-hidden="true" focusable="false"
      fill="none" stroke={ink} strokeLinejoin="round" strokeLinecap="round">
      <defs>
        <pattern id={`${id}-dots`} patternUnits="userSpaceOnUse" width="5" height="5" patternTransform="rotate(32)">
          <circle cx="2.5" cy="2.5" r="1.15" fill={ink} stroke="none" />
        </pattern>
        <pattern id={`${id}-hatch`} patternUnits="userSpaceOnUse" width="4" height="4" patternTransform="rotate(37)">
          <path d="M0 0v4" strokeWidth="3.4" />
        </pattern>
      </defs>
      <Subject dots={`url(#${id}-dots)`} hatch={`url(#${id}-hatch)`} />
    </svg>
  );
  if (placement !== "center" && placement !== "lobby") return artwork;
  return <div className={`hero-art-slot hero-art-slot--${placement}`} aria-hidden="true">{artwork}</div>;
}
