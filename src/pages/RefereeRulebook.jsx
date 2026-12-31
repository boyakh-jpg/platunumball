import HeroArtwork from "../components/common/HeroArtwork.jsx";
import { ArrowLeft, BookOpen, ClipboardCheck, ShieldCheck } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import Badge from "../components/common/Badge.jsx";
import Button from "../components/common/Button.jsx";
import Card from "../components/common/Card.jsx";
import {
  REFEREE_RULEBOOK_CHECKLIST,
  REFEREE_RULEBOOK_EASY_SECTIONS,
  REFEREE_RULEBOOK_FORMATS,
  REFEREE_RULEBOOK_NOTICE,
  REFEREE_RULEBOOK_SECTIONS,
  REFEREE_STAT_GUIDELINES,
} from "../lib/refereeRulebook.js";

const RULEBOOK_ASSET_VERSION = "20260802-3";
const RULEBOOK_SOURCES = [
  {
    label: "FIBA 통계 매뉴얼 2024",
    href: "https://assets.fiba.basketball/image/upload/documents-corporate-fiba-statisticians-manual-2024.pdf",
  },
];

const RULEBOOK_CHAPTERS = [
  {
    eyebrow: "Game rules",
    title: "경기 중 판정",
    description: "경기 전 확인부터 득점과 재개까지 실제 코트에서 먼저 찾는 기준입니다.",
    sections: [...REFEREE_RULEBOOK_SECTIONS.slice(0, 6), REFEREE_RULEBOOK_SECTIONS[7]],
  },
  {
    eyebrow: "BOXTIER flow",
    title: "운영·기록·이의·MMR",
    description: "출석과 교체부터 기록 분류, 이의 처리, 최종 승인과 MMR까지 역할별 기준입니다.",
    sections: REFEREE_RULEBOOK_SECTIONS.slice(8, 14),
  },
  {
    eyebrow: "Safety",
    title: "안전·심판 윤리",
    description: "판정보다 먼저 적용할 경기 중단 기준과 심판의 중립성 원칙입니다.",
    sections: REFEREE_RULEBOOK_SECTIONS.slice(14),
  },
];

const SCENE_COPY = {
  standard: "콜 기준",
  pregame: "경기 전",
  clock: "시간",
  violation: "위반",
  contact: "접촉",
  score: "득점",
  stats: "활약",
  technical: "제재",
  authority: "권한",
  dispute: "이의",
  review: "후기",
  safety: "안전",
  ethics: "윤리",
  points: "득점",
  assist: "어시",
  rebound: "리바",
  steal: "스틸",
  block: "블록",
  foul: "파울",
};

function getRulebookImageTheme(theme) {
  return theme === "light" ? "light" : "dark";
}

function RulebookIllustration({ scene, theme = "dark" }) {
  const title = SCENE_COPY[scene] ?? SCENE_COPY.standard;
  const imageTheme = getRulebookImageTheme(theme);
  const fallbackSrc = `/assets/referee-rulebook/${scene}.svg`;
  return (
    <figure className="rulebook-asset">
      <img
        src={`/assets/referee-rulebook-rendered/${imageTheme}/${scene}.webp?v=${RULEBOOK_ASSET_VERSION}`}
        alt={`${title} 일러스트`}
        loading="lazy"
        onError={(event) => {
          if (event.currentTarget.dataset.fallback === "true") return;
          event.currentTarget.dataset.fallback = "true";
          event.currentTarget.src = fallbackSrc;
        }}
      />
    </figure>
  );
}

export default function RefereeRulebook({ theme = "dark" }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const formatKey = searchParams.get("format") === "5x5" ? "5x5" : "3x3";
  const format = REFEREE_RULEBOOK_FORMATS[formatKey];
  const rulebookLevel = searchParams.get("level") === "detail" ? "detail" : "easy";
  const isEasyRulebook = rulebookLevel === "easy";

  const selectOption = (name, value) => {
    const nextParams = new URLSearchParams(searchParams);
    if (value) nextParams.set(name, value);
    else nextParams.delete(name);
    setSearchParams(nextParams, { replace: true });
  };

  return (
    <div className="page-stack referee-rulebook-page">
      <header className="page-header ui-page-hero ui-design-app-hero">
        <div className="ui-page-hero__copy">
          <p className="eyebrow">Study guide</p>
          <h1>농구 룰북</h1>
        </div>
        <Button as={Link} variant="secondary" to="/app/settings">
          <ArrowLeft size={16} /> 설정
        </Button>
        <HeroArtwork motif="whistle" placement="lead" />
      </header>

      <div className="rulebook-controls">
        <div className="ui-segmented-control segmented-control compact-segments rulebook-level-switch" role="group" aria-label="경기 방식">
          {Object.entries(REFEREE_RULEBOOK_FORMATS).map(([key, option]) => (
            <button
              type="button"
              key={key}
              className={formatKey === key ? "active" : ""}
              aria-pressed={formatKey === key}
              onClick={() => selectOption("format", key === "3x3" ? null : key)}
            >
              {option.label}
            </button>
          ))}
        </div>
        <div className="ui-segmented-control segmented-control compact-segments rulebook-level-switch" role="group" aria-label="룰북 난이도">
          <button
            type="button"
            className={isEasyRulebook ? "active" : ""}
            aria-pressed={isEasyRulebook}
            onClick={() => selectOption("level", null)}
          >
            쉬운 규칙
          </button>
          <button
            type="button"
            className={!isEasyRulebook ? "active" : ""}
            aria-pressed={!isEasyRulebook}
            onClick={() => selectOption("level", "detail")}
          >
            상세 규칙
          </button>
        </div>
      </div>

      <Card className="referee-rulebook-intro">
        <div>
          <Badge tone="green">FIBA</Badge>
          <h2 className="ui-content-title">{format.title}</h2>
          <p>{format.summary}</p>
        </div>
        <RulebookIllustration scene="standard" theme={theme} />
      </Card>

      <dl className="rulebook-facts">
        {format.facts.map((fact) => (
          <div key={fact.label}>
            <dt>{fact.label}</dt>
            <dd>
              <strong>{fact.value}</strong>
              <p>{fact.text}</p>
              {!isEasyRulebook && <p>{fact.detail}</p>}
            </dd>
          </div>
        ))}
      </dl>

      <div className="referee-rulebook-notice">
        <h2 className="ui-content-title">BOXTIER 픽업 경기와 기록</h2>
        <span>{format.clockNote}</span>
        {(isEasyRulebook
          ? [
            "픽업 경기에서는 시작 전에 방에서 정한 득점 방식과 종료 조건을 확인합니다.",
            "공식 대회·학교·협회 경기는 해당 대회의 규정과 심판 지침이 우선입니다.",
          ]
          : REFEREE_RULEBOOK_NOTICE
        ).map((notice) => <span key={notice}>{notice}</span>)}
      </div>

      {isEasyRulebook ? (
        <RulebookChapter
          chapter={{
            eyebrow: "Easy rulebook",
            title: "처음 한 경기, 이것만 확인",
            description: "더 정확한 판정 기준과 개인활약 세부 기준은 상세 규칙에서 확인합니다.",
            sections: REFEREE_RULEBOOK_EASY_SECTIONS,
          }}
          theme={theme}
        />
      ) : (
        <>
      <section className="referee-rulebook-checklist">
        <div className="section-title-row">
          <div>
            <p className="eyebrow">Quick checklist</p>
            <h2>경기 운영 순서</h2>
          </div>
          <ClipboardCheck size={22} />
        </div>
        <div>
          {REFEREE_RULEBOOK_CHECKLIST.map((item, index) => (
            <span key={item}>
              <b>{String(index + 1).padStart(2, "0")}</b>
              {item}
            </span>
          ))}
        </div>
      </section>

      <RulebookChapter chapter={RULEBOOK_CHAPTERS[0]} theme={theme} />

      <section className="referee-stat-guide">
        <div className="section-title-row">
          <div>
            <p className="eyebrow">Stat standard</p>
            <h2>7. 개인활약 기록 기준</h2>
          </div>
          <ShieldCheck size={22} />
        </div>
        <p>
          일반 경기의 개인활약은 배정 심판이 확인한 장면만 기록됩니다. 숫자를 예쁘게 만드는 것보다
          팀 점수와 판정 근거를 정확히 남기는 것이 먼저입니다.
        </p>
        <div className="referee-stat-guide-grid">
          {REFEREE_STAT_GUIDELINES.map((stat) => (
            <Card key={stat.stat} className="referee-stat-guide-card">
              <RulebookIllustration scene={stat.scene} theme={theme} />
              <div>
                <Badge tone="green">{stat.stat}</Badge>
                <strong>{stat.summary}</strong>
              </div>
              <div className="referee-stat-columns">
                <div>
                  <span>기록</span>
                  <ul>{stat.record.map((item) => <li key={item}>{item}</li>)}</ul>
                </div>
                <div>
                  <span>제외</span>
                  <ul>{stat.reject.map((item) => <li key={item}>{item}</li>)}</ul>
                </div>
              </div>
              <div className="referee-stat-examples">
                <span>상황 예시</span>
                <ul>{stat.examples.map((item) => <li key={item}>{item}</li>)}</ul>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {RULEBOOK_CHAPTERS.slice(1).map((chapter) => (
        <RulebookChapter key={chapter.title} chapter={chapter} theme={theme} />
      ))}
        </>
      )}

      <Card className="referee-rulebook-footer">
        <BookOpen size={20} />
        <div>
          <p>
            {format.title}은 아래 FIBA 자료를 요약했습니다. 대회에 참가할 때는 주최 측의 경기 요강을 먼저 확인합니다.
          </p>
          <div className="referee-rulebook-sources">
            <a href={format.source} target="_blank" rel="noreferrer">{format.sourceLabel}</a>
            {RULEBOOK_SOURCES.map((source) => (
              <a key={source.href} href={source.href} target="_blank" rel="noreferrer">
                {source.label}
              </a>
            ))}
          </div>
        </div>
      </Card>
    </div>
  );
}

function RulebookChapter({ chapter, theme }) {
  return (
    <section className="referee-rulebook-chapter">
      <div className="section-title-row">
        <div>
          <p className="eyebrow">{chapter.eyebrow}</p>
          <h2>{chapter.title}</h2>
          <p>{chapter.description}</p>
        </div>
      </div>
      <div className="referee-rulebook-section-grid">
        {chapter.sections.map((section) => (
          <Card key={section.title} className="referee-rulebook-section-card">
            <RulebookIllustration scene={section.scene} theme={theme} />
            <div className="referee-rulebook-section-body">
              <strong>{section.title}</strong>
              <p>{section.summary}</p>
              <ul>{section.points.map((point) => <li key={point}>{point}</li>)}</ul>
              <div className="referee-rulebook-detail-grid">
                {section.details.map((detail) => (
                  <div key={detail.label}>
                    <span>{detail.label}</span>
                    <ul>{detail.items.map((item) => <li key={item}>{item}</li>)}</ul>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        ))}
      </div>
    </section>
  );
}
