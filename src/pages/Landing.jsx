import { ArrowRight, Check } from "lucide-react";
import { Link, Navigate } from "react-router-dom";
import BrandLockup from "../components/common/BrandLockup.jsx";
import Button from "../components/common/Button.jsx";
import LandingLoading from "../components/common/LandingLoading.jsx";
import LandingDemoFrame from "../components/landing/LandingDemoFrame.jsx";
import { BRAND_NAME } from "../lib/brand.js";
import { getLoginPath } from "../lib/profileSetup.js";
import { MATCH_RECEIPT_PATH } from "../lib/receiptLocale.js";

function BasketballPrint() {
  return (
    <svg className="guest-landing-print" viewBox="0 0 640 640" aria-hidden="true" focusable="false">
      <defs>
        <pattern id="ball-grain" patternUnits="userSpaceOnUse" width="5" height="5" patternTransform="rotate(24)">
          <circle cx="2.5" cy="2.5" r="0.8" fill="currentColor" />
        </pattern>
        <pattern id="ball-shade" patternUnits="userSpaceOnUse" width="7" height="7" patternTransform="rotate(24)">
          <circle cx="3.5" cy="3.5" r="2.6" fill="currentColor" />
        </pattern>
        <clipPath id="ball-edge"><circle cx="320" cy="320" r="304" /></clipPath>
        <path id="ball-seams" d="M-15 322Q344 195 663 324M319 -22C435 135 440 507 318 659M50 88C84 221 270 133 272 272S81 351 69 549M551 86C613 164 480 176 484 284S607 411 526 570" />
      </defs>
      <g clipPath="url(#ball-edge)">
        <circle cx="320" cy="320" r="304" fill="var(--court-print)" />
        <circle cx="320" cy="320" r="304" fill="url(#ball-grain)" opacity=".55" />
        <path d="M0 357C110 544 427 580 651 254V650H0Z" fill="url(#ball-shade)" />
        <path d="M0 487C258 655 537 484 640 334V646H0Z" fill="currentColor" />
        <g fill="none" stroke="currentColor" transform="rotate(-32 320 320)">
          <use href="#ball-seams" strokeWidth="23" opacity=".25" />
          <use href="#ball-seams" strokeWidth="16" stroke="var(--court-paper)" transform="translate(0 2)" />
          <use href="#ball-seams" strokeWidth="13" />
          <circle cx="82" cy="254" r="11" fill="var(--court-print)" strokeWidth="3" />
          <circle cx="82" cy="254" r="4" fill="currentColor" />
        </g>
        <path d="M56 223C86 127 180 54 270 42C179 75 106 134 56 223Z" fill="var(--court-paper)" />
        <path d="M43 258Q58 208 88 180M64 231Q82 193 125 157M472 508Q553 450 588 374" stroke="var(--court-paper)" strokeWidth="4" strokeLinecap="round" strokeDasharray="26 9 6 12" fill="none" />
      </g>
      <g className="guest-landing-orbit" fill="none" stroke="var(--court-print)" strokeLinecap="round">
        <path d="M7 317A313 313 0 0 1 228 21M628 374A313 313 0 0 1 453 603" strokeDasharray="1 10" strokeWidth="4" />
        <path d="M33 192Q48 152 84 114M511 570Q562 528 584 486" strokeWidth="5" />
      </g>
      <path d="M30 452A320 320 0 0 0 603 467M458 33A320 320 0 0 1 638 316"
        stroke="var(--court-print)" strokeWidth="2" fill="none" />
    </svg>
  );
}

function LoginButton({ children = "로그인", className = "", variant = "secondary" }) {
  return (
    <Button
      as={Link}
      to={getLoginPath("/app", "/")}
      variant={variant}
      className={className}
      aria-label="로그인"
    >
      {children}
    </Button>
  );
}

export default function Landing({ auth }) {
  if (auth?.loading) return <LandingLoading />;
  if (auth?.user) return <Navigate to="/app" replace />;

  return (
    <main className="guest-landing">
      <header className="guest-landing-header">
        <div className="guest-landing-header-inner">
          <Link to="/" className="brand guest-landing-brand" aria-label={BRAND_NAME}>
            <BrandLockup />
          </Link>
          <LoginButton className="guest-landing-header-login" />
        </div>
      </header>

      <section className="guest-landing-hero">
        <div className="guest-landing-hero-copy">
          <h1>농구 끝나면, 기록이 남는다.</h1>
          <p className="guest-landing-lead">
            출석부터 점수·개인 기록까지 경기 현장에서 남기고, 확정된 결과는 전적과 티어,
            공유용 영수증으로 이어집니다.
          </p>
          <div className="guest-landing-actions">
            <div className="guest-landing-primary-actions">
              <Button as={Link} to={MATCH_RECEIPT_PATH} className="guest-landing-primary-cta">
                영수증 만들어보기 <ArrowRight aria-hidden="true" size={18} />
              </Button>
              <Button as={Link} to="/app/create?intent=record" variant="secondary">
                경기 기록 시작하기 <ArrowRight aria-hidden="true" size={18} />
              </Button>
            </div>
            <Link to="/app" className="guest-landing-explore-link">
              로그인 없이 둘러보기 <ArrowRight aria-hidden="true" size={16} />
            </Link>
          </div>
          {auth?.error ? <p className="guest-landing-auth-error">로그인을 완료하지 못했습니다. 다시 시도해주세요.</p> : null}
        </div>

        <div className="guest-landing-art">
          <BasketballPrint />
          <LandingDemoFrame />
        </div>
      </section>

      <section className="guest-landing-section guest-landing-record-section">
        <div className="guest-landing-section-heading">
          <h2>모이고, 경기하고, 기록으로 남깁니다.</h2>
        </div>

        <ol className="guest-landing-record-flow">
          <li><span>경기 전</span><strong>모인다</strong><p>출석을 확인하고 오늘 뛸 선수와 팀 구성을 정합니다.</p></li>
          <li><span>경기 중</span><strong>경기한다</strong><p>점수와 개인 기록을 경기 흐름 안에서 바로 남깁니다.</p></li>
          <li><span>경기 후</span><strong>기록된다</strong><p>확정 결과가 전적과 티어, 공유용 영수증으로 이어집니다.</p></li>
        </ol>
      </section>

      <section className="guest-landing-section guest-landing-account-section">
        <div className="guest-landing-section-heading">
          <h2>경기 뒤에도 내 농구가 이어집니다.</h2>
        </div>
        <ul className="guest-landing-benefits">
          <li><Check aria-hidden="true" /> 확정 경기 전적과 승률 누적</li>
          <li><Check aria-hidden="true" /> 개인 기록 기반 티어와 랭킹 반영</li>
          <li><Check aria-hidden="true" /> 공유용 경기 영수증 보관</li>
        </ul>
        <p className="guest-landing-matching-note">
          상대나 인원이 필요하면 <Link to="/app/recruiting">공개 매칭</Link>도 둘러볼 수 있습니다.
        </p>
      </section>

    </main>
  );
}
