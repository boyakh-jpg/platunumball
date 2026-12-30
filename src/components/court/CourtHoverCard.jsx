import { ChevronRight, MapPin, MapPinned, Navigation, Star } from "lucide-react";
import { Link } from "react-router-dom";
import HoverPortal, { HoverCardCloseButton, HoverCardTrigger } from "../common/HoverPortal.jsx";
import useHoverCardInteraction from "../../hooks/useHoverCardInteraction.js";
import { COURTS } from "../../lib/constants.js";
import { getCourtAddress, getCourtKindLabel, getCourtLayoutLabel, getCourtLocationNote, getCourtMapUrl, getCourtPaidLabel, getCourtSurfaceLabel } from "../../lib/courts.js";
import { getCourtHashtag } from "../../lib/handles.js";

export function CourtIdentityIcon({ compact = false, className = "" }) {
  const classes = ["court-hover-icon", compact ? "court-hover-icon-compact" : "", className].filter(Boolean).join(" ");
  return (
    <span className={classes} aria-hidden="true">
      <MapPinned size={compact ? 18 : 27} strokeWidth={2.2} />
    </span>
  );
}

function resolveCourt(court, courtName = "") {
  if (court?.id || court?.name) return court;
  return COURTS.find((item) => item.name === courtName) ?? {
    id: `court-${courtName || "unknown"}`,
    name: courtName || "구장 미정",
    region: "",
    type: "",
    addressText: "",
    locationNote: "",
  };
}

const courtFacts = [
  ["형태", getCourtLayoutLabel],
  ["바닥", getCourtSurfaceLabel],
  ["유형", getCourtKindLabel],
  ["비용", getCourtPaidLabel],
];

export default function CourtHoverCard({ court, courtId = "", courtName = "", children, className = "" }) {
  const resolvedCourt = resolveCourt(court, courtName);
  const resolvedCourtId = courtId || resolvedCourt?.id || "";
  const cardKey = resolvedCourtId ? `court:${resolvedCourtId}` : "";
  const {
    anchorRef,
    cardRef,
    closePinned,
    hideHover,
    open,
    pinnedOpen,
    togglePinned,
    triggerProps,
  } = useHoverCardInteraction({ cardKey });
  const mapUrl = getCourtMapUrl(resolvedCourt);
  const hasDetailPage = Boolean(courtId || court?.id || COURTS.some((item) => item.id === resolvedCourt.id));
  const courtPath = hasDetailPage ? `/app/courts/${encodeURIComponent(resolvedCourtId)}` : "";
  const reviewSummary = resolvedCourt.reviewSummary ?? {};
  const reviewCount = Number(reviewSummary.reviewCount ?? resolvedCourt.reviewCount ?? 0);
  const averageRating = Number(reviewSummary.adjustedRating ?? reviewSummary.averageRating ?? resolvedCourt.adjustedRating ?? resolvedCourt.rating ?? 0);
  const completedMatchCount = Number(resolvedCourt.completedMatchCount ?? 0);
  const recentReviews = reviewSummary.recentReviews ?? resolvedCourt.recentReviews ?? [];
  const address = [getCourtAddress(resolvedCourt), resolvedCourt.detailAddress].filter(Boolean).join(" ");
  const locationNote = getCourtLocationNote(resolvedCourt.locationNote);
  const context = [resolvedCourt.region, resolvedCourt.type || resolvedCourt.indoorOutdoor].filter(Boolean).join(" · ");
  const facts = [];
  const missing = [];
  for (const [label, format] of courtFacts) {
    const value = format(resolvedCourt);
    if (value === format()) missing.push(label);
    else facts.push([label, value]);
  }

  return (
    <HoverCardTrigger
      anchorRef={anchorRef}
      className={`court-hover-trigger ${className}`}
      onActivate={togglePinned}
      onDismiss={() => {
        hideHover();
        closePinned();
      }}
      triggerProps={triggerProps}
    >
      {children ?? resolvedCourt.name}
      <HoverPortal
        anchorRef={anchorRef}
        className={`court-hover-card hover-portal-card ${pinnedOpen ? "touch-open" : ""}`}
        estimatedHeight={430}
        open={open}
        portalRef={cardRef}
      >
        <HoverCardCloseButton onClose={closePinned} />
        <span className="court-hover-head">
          <CourtIdentityIcon />
          <span>
            <strong>{resolvedCourt.name}</strong>
            <span className="hover-hashtag">{getCourtHashtag(resolvedCourt)}</span>
            {context ? <em>{context}</em> : null}
          </span>
        </span>
        <span className="court-hover-address">
          <MapPin size={15} aria-hidden="true" />
          <span>{address}</span>
        </span>
        <span className="court-hover-activity">
          <span>
            <Star size={14} fill={reviewCount ? "currentColor" : "none"} aria-hidden="true" />
            {reviewCount && averageRating ? <b>보정 {averageRating.toFixed(1)}</b> : null}
            {reviewCount ? `리뷰 ${reviewCount}개` : "리뷰 없음"}
          </span>
          <span>이용 기록 <b>{completedMatchCount}경기</b></span>
        </span>
        {facts.length ? (
          <span className="court-hover-stats">
            {facts.map(([label, value]) => (
              <span key={label}><em>{label}</em><b>{value}</b></span>
            ))}
          </span>
        ) : null}
        {missing.length ? <span className="court-hover-missing">{missing.join(" · ")} 확인 필요</span> : null}
        <span className="court-hover-actions">
          {courtPath ? (
            <Link className="ui-compact-action hover-card-action" to={courtPath} onClick={(event) => {
              event.stopPropagation();
              closePinned();
            }}>
              구장 정보 <ChevronRight size={16} />
            </Link>
          ) : null}
          <a className="ui-compact-action hover-card-action hover-card-action-secondary" href={mapUrl} target="_blank" rel="noreferrer" onClick={(event) => {
            event.stopPropagation();
            closePinned();
          }}>
            <Navigation size={16} /> 지도 보기
          </a>
        </span>
        {locationNote ? (
          <span className="court-hover-note">
            <b>찾아가는 메모</b>
            <span>{locationNote}</span>
          </span>
        ) : null}
        {recentReviews.length ? (
          <span className="court-hover-reviews">
            <b>최근 리뷰</b>
            {recentReviews.slice(0, 3).map((review) => (
              <span key={review.id}>
                <strong><Star size={12} fill="currentColor" /> 보정 {Number(review.adjustedRating ?? review.rating).toFixed(1)}</strong>
                <em>{review.memo}</em>
              </span>
            ))}
          </span>
        ) : null}
      </HoverPortal>
    </HoverCardTrigger>
  );
}
