import { useId } from "react";

// The subjects share the same ink, paper and print texture at every masthead size.
const ink = "currentColor";
const paper = "var(--ui-hero-base)";
const orange = "var(--rb-orange)";

function Basket({ dots }) {
  return (
    <g transform="translate(374 77) rotate(-9)">
      <path d="M-166-132H16V14H-166Z" fill={paper} strokeWidth="5" />
      <path d="M-160-126H9V7H-160ZM-98 3V-59H0V3Z" strokeWidth="2.5" />
      <path d="M-155 3V-122H-43L-127 3Z" fill={dots} stroke="none" />
      <path d="M-115 2L-26-129M-106 2L-17-129" opacity=".55" />
      <path d="M-55 1H22L-8 18H-55ZM-48 3V-6H19V3" fill={orange} stroke={orange} strokeWidth="3" />
      <path d="M-26 2L-40 3L-30 12Z" fill={paper} stroke="none" />
      <g transform="translate(49 0)">
        <ellipse rx="75" ry="17" strokeWidth="6" stroke={orange} fill={paper} />
        <g className="hero-art__net" strokeWidth="2.2">
          <path d="M-72 6Q-50 60-46 95M72 6Q50 60 46 95M-60 10Q-39 55-34 92M60 10Q39 55 34 92" opacity=".5" />
          <path d="M-70 5L-51 30L-30 15L-16 39L0 17L16 39L30 15L51 30L70 5
            M-51 30L-55 45L-38 57L-16 39L0 59L16 39L38 57L55 45L51 30
            M-55 45L-50 71L-38 57L-23 75L0 59L23 75L38 57L50 71L55 45
            M-50 71L-46 96L-23 75L-12 98L0 80L12 98L23 75L46 96L50 71
            M-30 15L-38 57L-33 88L-12 98M30 15L38 57L33 88L12 98M0 59V80" />
          <path d="M-69 6L-55 45M69 6L55 45M-16 39L-23 75M16 39L23 75M-51 30L-38 57M51 30L38 57" />
          <path d="M-46 96L-42 99L-33 88L-27 103M46 96L42 99L33 88L27 103" />
        </g>
        <path d="M-75 0A75 17 0 0 0 75 0" stroke={orange} strokeWidth="8" />
        <path d="M-67 3C-35 17 36 17 67 3" stroke={paper} strokeWidth="1.5" />
        <path d="M-71 6L-69 11M-32 14L-30 20M0 16V22M32 14L30 20M71 6L69 11" strokeWidth="3" />
      </g>
    </g>
  );
}

function HighTop({ dots }) {
  return (
    <g transform="translate(390 97) rotate(-16)" strokeWidth="2.6">
      <path d="M-115-49L-124-72L-112-74L-103-53M-56-36L-45-82Q-30-85-21-76L-16-42" fill={orange} />
      <path d="M-126 35L-119-50Q-117-64-103-61L-80-52Q-61-48-45-65L-32-66
        C-4-47 15-11 63 3L104 13Q132 18 133 36L134 49L101 61L-114 60Z" fill={paper} />
      <path d="M-120-34Q-68-12-34-53L-18-33Q-46-14-74-6L-88 26H-120Z" fill={dots} />
      <path d="M-119-50Q-74-25-43-54M-123 15L-88 8L-70-20L-35-39" />
      <path d="M-119 25Q-76 11-48-16L-23-31L37 10L4 34Z" fill={orange} stroke={orange} />
      <path d="M-95 27L-28-14L-13-5L-36 18L-1 2L11 9L-34 32" stroke={paper} strokeWidth="4" />
      <path d="M-126 26L-86 16L-76 26L-13 33Q29 32 58 8Q77 3 109 15Q130 22 133 34
        C73 34 71 47 6 46L-120 43Z" fill={paper} />
      <path d="M-124 29Q-66 28-20 40M50 26Q76 10 114 22" strokeWidth="1.5" strokeDasharray="4 4" />
      <path d="M-128 30Q-71 40 2 41Q85 40 132 29L136 41Q134 61 80 65L8 65L-19 60L-36 65H-115Q-132 62-128 30Z" fill={paper} />
      <path d="M-124 51L-57 55L-28 51L11 59H74Q114 58 134 44L131 54Q108 68 76 68H11L-22 62L-44 68H-118Z" fill={orange} stroke={orange} />
      <path d="M-113 60H-47M19 64H94" strokeDasharray="3 7" stroke={paper} strokeWidth="5" />
      <path d="M-46-60Q-10-16 49 7L39 17Q-13 0-55-50Z" fill={ink} />
      <path d="M-53-56L-36-63M-42-44L-23-52M-30-33L-11-41M-17-22L3-31M-3-12L16-20M12-4L29-12M26 4L41-3" stroke={paper} strokeWidth="5" />
      <path d="M-47-56Q-90-86-70-88Q-51-88-44-57Q-28-94-12-80Q-6-70-44-57Q-60-33-90-51" stroke={orange} strokeWidth="3" />
      <circle cx="-82" cy="-18" r="11" fill={paper} />
      <path d="M-88-18H-76M-82-24V-12" stroke={orange} />
    </g>
  );
}

function Jersey({ dots }) {
  return (
    <g transform="translate(391 96) rotate(13)" fill={paper} strokeWidth="2.5">
      <path d="M-45-85Q0-71 45-85L78-73Q75-11 103 1L96 134H-96L-103 1Q-75-11-78-73Z" />
      <path d="M-44-84Q0-71 44-84Q36-51 0-39Q-36-51-44-84" fill={dots} />
      <path d="M-47-84Q-38-49 0-35Q38-49 47-84M-75-73Q-74-12-101 3M75-73Q74-12 101 3" stroke={orange} strokeWidth="9" fill="none" />
      <path d="M-57-81Q-45-38 0-25Q45-38 57-81M-67-69Q-65-10-93 9M67-69Q65-10 93 9" fill="none" />
      <path d="M-94 14L-68-10L-46 106H-91ZM94 14L68-10L46 106H91Z" fill={dots} stroke="none" />
      <path d="M-98 8L-78 33L-81 111M98 8L78 33L81 111" stroke={orange} strokeWidth="6" fill="none" />
      <path d="M-65 25L-60 95M65 25L60 95M-40-4L-24 2M40-4L24 2" strokeDasharray="2 5" />
      <path d="M-7-6H9L-20 69H-36ZM17-6H33L4 69H-12Z" stroke={orange} fill={orange} />
      <path d="M-41 79H8L41-6" fill="none" />
    </g>
  );
}

function Trophy({ dots }) {
  return (
    <g transform="translate(390 93) rotate(-11)" strokeWidth="3">
      <path d="M-55-48Q-135-72-107-14Q-86 20-34 23M55-48Q135-72 107-14Q86 20 34 23" stroke={orange} strokeWidth="11" />
      <path d="M-55-48Q-135-72-107-14Q-86 20-34 23M55-48Q135-72 107-14Q86 20 34 23" strokeWidth="2" stroke={paper} />
      <path d="M-12 27Q-3 64-35 70L-38 78H38L35 70Q3 64 12 27Z" fill={paper} />
      <path d="M-66-67H66Q61 30 0 39Q-61 30-66-67Z" fill={paper} />
      <path d="M46-59Q41 12-8 34Q48 36 63-59ZM-64-59L-45-55Q-44-20-28 9Q-60-12-64-59" fill={dots} stroke="none" />
      <path d="M-54-48Q-50-23-37-7M-44-48L-41-35" strokeWidth="4" />
      <path d="M-72-73H72V-61Q0-53-72-61ZM-48 76H48L56 102H-56Z" fill={orange} stroke={orange} />
      <path d="M-68-69H69M-27 83H25V94H-27Z" stroke={paper} />
      <path d="M0-46L8-28L28-26L13-13L17 7L0-3L-17 7L-13-13L-28-26L-8-28Z" fill={orange} stroke={orange} />
      <path d="M-14 43H14M-21 65H21" />
    </g>
  );
}

function Whistle({ dots }) {
  return (
    <g transform="translate(386 96) rotate(-19)" strokeWidth="3">
      <path d="M-280-98C-267-20-184-78-164-25S-110 79-86 34M-253-116C-211-17-154-103-151-36S-120 67-85 33" stroke={orange} strokeWidth="5" />
      <ellipse cx="-87" cy="18" rx="19" ry="15" />
      <path d="M-80 4H-58V29H-80ZM-57-30Q-32-69 15-53L130-39L145-16L133 18L56 18Q38 71-27 65Z" fill={paper} />
      <path d="M-44-17Q-21-61 14-53L132-39L115-18L31-23Z" fill={dots} />
      <path d="M-12-37L3-55L52-50L34-31Z" fill={ink} />
      <path d="M-63-22C-38-51-4-48 25-35L119-22V16L37 11A56 56 0 1 1-63-22Z" fill={paper} />
      <path d="M112-26L131-44L143-40L148-14L136 20L117 22Z" fill={orange} />
      <path d="M115-24L132-22L144-36M132-22L136 19M42-26L99-18" />
      <circle cx="-19" cy="12" r="47" stroke={orange} strokeWidth="8" />
      <circle cx="-19" cy="12" r="36" fill={dots} />
      <path d="M-47 18A30 30 0 0 1-15-18M-11 41Q13 32 10 4" strokeWidth="5" stroke={paper} />
      <path d="M-5-68L-14-90M17-68L23-105M35-63L52-82" stroke={orange} strokeWidth="5" />
    </g>
  );
}

const subjects = { basket: Basket, shoe: HighTop, jersey: Jersey, trophy: Trophy, whistle: Whistle };

export default function HeroArtwork({ motif = "basket", placement = "center" }) {
  const patternId = useId();
  const dots = `url(#${patternId})`;
  const Subject = subjects[motif];

  return (
    <svg className={`hero-art hero-art--${placement}`} viewBox="0 0 780 192" aria-hidden="true" focusable="false"
      fill="none" stroke={ink} strokeLinejoin="round" strokeLinecap="round">
      <defs>
        <pattern id={patternId} patternUnits="userSpaceOnUse" width="5" height="5">
          <circle cx="2.5" cy="2.5" r="1.25" fill={ink} stroke="none" />
        </pattern>
      </defs>
      <g className="hero-art__trails">
        <path d="M34 212C171 134 239 51 354-21H444C298 36 217 140 34 212ZM452 208Q525 134 736-16L537 186Z"
          stroke="none" fill={dots} opacity=".52" />
        <path d="M12 151Q170 136 331-19M78 196C227 124 280 20 454-12M354 217Q609 41 770 27" opacity=".42" strokeWidth="2" />
        <path d="M64 159Q204 120 337-14M409 204Q616 54 745 45" opacity=".65" strokeDasharray="2 8" strokeWidth="3" />
        <path d="M112 184Q220 124 275 66M497 139Q579 76 659 52" stroke={orange} strokeWidth="4" />
        <path d="M171 91L253 23M185 91L218 64M552 152L640 84M577 148L649 92" strokeWidth="2" />
      </g>
      <g className="hero-art__subject">
        <Subject dots={dots} />
      </g>
    </svg>
  );
}
