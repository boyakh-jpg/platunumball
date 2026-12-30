import { Link } from "react-router-dom";
import { useId, useState } from "react";
import { ArrowRight, ArrowUpRight, Bell, BookOpenCheck, CalendarDays, FlaskConical, MessageSquareText, Trophy, UsersRound } from "lucide-react";
import Badge from "../components/common/Badge.jsx";
import Button from "../components/common/Button.jsx";
import Card from "../components/common/Card.jsx";
import SearchPicker from "../components/common/SearchPicker.jsx";
import GuestAccessNotice from "../components/auth/GuestAccessNotice.jsx";
import MatchCard from "../components/match/MatchCard.jsx";
import RecentMatchRow from "../components/match/RecentMatchRow.jsx";
import HomeRightRail from "../components/home/HomeRightRail.jsx";
import HomeStartActions from "../components/home/HomeStartActions.jsx";
import PlayerCard from "../components/rating/PlayerCard.jsx";
import { isHomeGuideCardVisible } from "../data/settingsMappers.js";
import { getRoomScheduleLabel } from "../lib/matchUtils.js";

function mapGuestSearchItem(item = {}) {
  if (item.kind === "match_code") {
    return {
      ...item,
      kind: "MATCH",
      label: item.label,
      meta: "경기 일련번호",
      href: item.href,
      hashtag: `#${item.publicCode}`,
    };
  }
  const kind = item.kind === "profile" ? "player" : item.kind;
  return {
    ...item,
    kind,
    label: item.name,
    meta: [item.region, item.position ?? item.homeCourt, item.mmr ? `${item.mmr} MMR` : ""].filter(Boolean).join(" · "),
    href: kind === "team" ? `/app/teams/${item.id}` : `/app/players/${item.id}`,
  };
}

function renderGuestSearchItem(item) {
  return (
    <Link key={`${item.kind}-${item.id}`} className="home-search-entity-trigger" to={item.href} state={item.kind === "team" ? { teamPreview: item } : { playerPreview: item }}>
      <span className="rank-result-main"><strong>{item.label}</strong><em>{item.meta}</em></span>
      <small>{item.kind === "MATCH" ? `${item.kind} · ${item.hashtag}` : item.kind === "team" ? "TEAM" : "PLAYER"}</small>
    </Link>
  );
}

// Project alternating rings of knots so the net wraps around the ball.
const netRings = [
  [341, 113, 70, 11], [343, 132, 60, 10], [347, 152, 47, 8],
  [350, 173, 39, 7], [352, 194, 35, 6], [353, 213, 36, 6],
];

function projectNet() {
  const layers = { front: [], back: [] };
  const step = Math.PI / 12;
  for (let i = 0; i < 24; i += 2) {
    for (const direction of [-1, 1]) {
      let last;
      netRings.forEach(([x, y, width, depth], row) => {
        const angle = (i + row * direction) * step;
        const knot = `${(x + width * Math.cos(angle)).toFixed(1)} ${(y + depth * Math.sin(angle)).toFixed(1)}`;
        if (last) {
          const near = Math.sin(angle - direction * step / 2) > 0;
          layers[near ? "front" : "back"].push(`M${last}L${knot}`);
        }
        last = knot;
      });
    }
  }
  return { front: layers.front.join(""), back: layers.back.join("") };
}

const net = projectNet();

function HomeCourtArt() {
  const id = useId();
  const dots = `url(#${id}-dots)`;
  const board = "M272 10 501 -60V141L272 101Z";
  return (
    <div className="home-court-art" aria-hidden="true">
      <svg viewBox="0 0 480 234" fill="none" focusable="false">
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
          <path d="M6 159 231 11 77 135ZM145 144 403 -16 298 61Z" fill="currentColor" opacity=".08" />
          <path d="M41 151 245 18M149 162 396 6" stroke="currentColor" opacity=".24" />
          <path d="M39 138Q167 -14 314 84" stroke="var(--ui-selection)" strokeDasharray="2 7" strokeWidth="2" />
        </g>

        <g strokeLinejoin="round">
          <path d="m378 58 134 27v27L378 81Z" fill="currentColor" opacity=".15" />
          <path d="M266 15 272 10v91l229 40v8l-235-42Z" fill="currentColor" opacity=".32" />
          <path d={board} fill="var(--ui-box-bg)" stroke="currentColor" strokeWidth="5" />
          <path d={board} fill={dots} opacity=".18" />
          <path d="M282 18 494 -42v171L282 94Z" stroke="currentColor" strokeWidth="1.5" opacity=".55" />
          <path d="m298 95 64-104 26-7-70 114Zm31 4 74-120 8-2-75 123Z" fill="currentColor" opacity=".085" />
          <path d="M336 92V38l91-11v75Z" stroke="currentColor" strokeWidth="5" />
          <path d="m266 101 235 41v9l-235-42Z" fill="var(--ui-selection)" />
          <path d="m363 109 3-22 39 4-4 24Z" fill="var(--ui-action-ink)" stroke="var(--ui-selection)" strokeWidth="3" />
          <path d="M365 99l-20 8 49 8 7-13Z" fill="var(--ui-selection)" />
          <path d="M373 94h.1m24 3h.1" stroke="var(--rb-cream)" strokeWidth="4" strokeLinecap="round" />
        </g>

        <g stroke="currentColor" className="home-court-net">
          <path d={net.back} strokeWidth="1.6" opacity=".35" />
        </g>
        <ellipse cx="341" cy="113" rx="70" ry="11" stroke="var(--ui-action-ink)" strokeWidth="9" />
        <ellipse cx="341" cy="113" rx="70" ry="11" stroke="var(--rb-orange)" strokeWidth="6" />

        <g className="home-court-shot">
          <circle r="45" fill="var(--action-primary-bg)" stroke="var(--ui-action-ink)" strokeWidth="3" />
          <g clipPath={`url(#${id}-ball)`}>
            <path d="M-45-12Q3-62 33-30Q48 32-41 32L-49 8Z" fill="var(--rb-orange-2)" />
            <path d="M-50 3C-13 32 32 2 30-42L55-20V53H-42Z" fill="var(--rb-orange)" />
            <path d="M-45 0C-30 43 34 20 42-19L51 45H-46Z" fill="var(--ui-action-ink)" opacity=".33" />
            <path d="M-48-25C-44 25 23 43 47-27V46H-48Z" fill={dots} color="var(--ui-action-ink)" opacity=".9" />
            <circle r="44" fill={`url(#${id}-leather)`} opacity=".32" />
            <g className="home-court-spin" stroke="var(--ui-action-ink)" strokeWidth="3.1">
              <path d="M-8-46C10-23 11 16-8 46M-46-5Q-5-23 46-4" />
              <path d="M-36-29C-6-34-11 30-33 32M27-37C10-25 13 22 37 28" />
            </g>
            <path d="M-37-12Q-27-37 0-39Q-27-31-37-12" fill="var(--rb-cream)" />
            <path d="M6 41Q32 35 41 9" stroke="var(--action-primary-bg)" strokeWidth="2" />
          </g>
        </g>

        <g className="home-court-net" stroke="currentColor" strokeLinejoin="round">
          <path d={net.front} stroke="var(--ui-box-bg)" strokeWidth="4" opacity=".6" />
          <path d={net.front} strokeWidth="2.25" />
        </g>
        <path d="M271 113a70 11 0 0 0 140 0" stroke="var(--ui-action-ink)" strokeWidth="10" />
        <path d="M271 113a70 11 0 0 0 140 0" stroke="var(--rb-orange)" strokeWidth="7" />
        <path d="M272 111a69 11 0 0 0 138 0" stroke="var(--action-primary-bg)" strokeWidth="2" />
      </svg>
    </div>
  );
}

function GuestHomePage() {
  const [query, setQuery] = useState("");
  return (
    <div className="page-stack rank-home">
      <Card className="home-search-panel rank-search-card">
        <HomeStartActions />
        <SearchPicker value={query} onChange={setQuery} placeholder="선수명, 팀명, 경기 일련번호를 바로 검색" items={[]} remoteSearchType={["profile", "team", "match_code"]} remoteSearchPublic mapRemoteItem={mapGuestSearchItem} renderItem={renderGuestSearchItem} floating fieldClassName="home-search-box" resultsClassName="home-global-search-results" />
      </Card>

      <div className="page-stack home-left-rail">
        <section className="rank-summary-grid">
          <div className="home-rank-board-head ui-page-hero ui-design-app-hero">
            <HomeCourtArt />
            <div className="rank-hero-top ui-page-hero__copy"><div><h1>오늘 농구를 시작하세요</h1><p>경기를 찾고, 함께 뛰고, 내 기록을 쌓으세요.</p></div></div>
            <aside className="home-hero-board ui-liquid-glass" aria-label="공개 코트 요약">
              <Link className="home-hero-next" to="/app/recruiting"><span><CalendarDays size={16} /> 경기 찾기</span><strong>공개 매칭 둘러보기</strong><em>시간과 구장이 맞는 경기를 찾아보세요.</em><ArrowUpRight size={18} aria-hidden="true" /></Link>
              <div className="home-hero-stats"><span><strong>찾기</strong><em>내 주변 경기</em></span><span><strong>참가</strong><em>함께 농구</em></span><span><strong>기록</strong><em>내 랭크 성장</em></span></div>
            </aside>
          </div>
        </section>

        <Card as={Link} to="/app/guide" className="home-guide-card" aria-label="BOXTIER 사용 설명 보기">
          <span className="home-guide-card__icon"><BookOpenCheck size={24} aria-hidden="true" /></span>
          <span className="home-guide-card__copy"><small>참가부터 기록까지</small><strong>처음 사용하시나요?</strong></span>
          <span className="home-guide-card__link">사용 설명 <ArrowRight size={18} aria-hidden="true" /></span>
        </Card>

        <div className="content-grid home-dashboard-grid rank-dashboard-grid"><div className="page-stack home-primary-stack">
          <Card className="match-focus-card home-upcoming-card ui-design-category-surface is-empty">
            <div className="section-title-row"><h2>내 확정 경기</h2></div>
            <GuestAccessNotice title="일정은 로그인 후 확인할 수 있습니다" description="로그인하면 내 참가 경기와 팀 일정을 불러옵니다." returnTo="/app/matches" showActions={false} />
          </Card>
          <Card className="section-card home-recent-card">
            <div className="section-title-row"><h2>내 최근 전적</h2></div>
            <GuestAccessNotice title="최근 전적은 로그인 후 확인할 수 있습니다" description="로그인하면 내 공개·비공개 경기 기록을 불러옵니다." returnTo="/app/profile/records" showPublicMatches={false} showActions={false} />
          </Card>
        </div></div>
      </div>

      <aside className="page-stack home-right-rail">
        <aside className="page-stack home-top-rail">
          <div className="rank-tier-rail"><PlayerCard /></div>
          <Card className="section-card"><div className="section-title-row"><h2>공개 랭크보드</h2></div><p className="muted">전체 선수·팀 순위를 지금 볼 수 있습니다.</p><Button as={Link} to="/app/rankings" variant="secondary" className="ui-button-block ui-design-borderless-surface"><Trophy size={17} /> 전체 랭크보드</Button></Card>
          <Card className="section-card home-action-card"><div className="section-title-row"><h2>내가 처리할 일</h2></div><div className="home-action-list ui-design-borderless-list"><div className="home-action-row priority-5"><span className="home-action-icon"><Bell size={18} /></span><span className="home-action-main"><strong>개인 알림</strong><em>로그인 후 초대와 경기 요청이 여기에 표시됩니다.</em></span></div></div></Card>
        </aside>
        <aside className="page-stack home-side-stack"><Card className="section-card home-side-wide-card"><div className="section-title-row"><div><p className="eyebrow">Public</p><h2>로그인 없이 둘러보기</h2></div></div><div className="ui-action-row home-public-actions"><Button as={Link} to="/app/teams" variant="secondary"><UsersRound size={17} /> 팀</Button><Button as={Link} to="/app/community" variant="secondary"><MessageSquareText size={17} /> 커뮤니티</Button><Button as={Link} to="/app/guide/practice"><FlaskConical size={17} /> 연습경기 해보기</Button></div></Card></aside>
      </aside>
    </div>
  );
}

export default function HomePageView({
  query, setQuery, searchResults, mapRemoteHomeSearchItem, homeFavoriteSearchItems,
  renderHomeSearchItem, SEARCH_PREVIEW_LIMIT, SEARCH_DETAIL_LIMIT, user, getPlayerRatingSummary,
  nextUpcomingMatch, openMatchRoom, nextUpcomingLine, upcomingItems, recentFiveWins,
  mySeasonIndex, app, registeredCourts, myCompletedMatches, getUserResult,
  latestMyMatches, getUserMatchLine, acceptHomeRecruitingInvitation, actionItems, declineHomeRecruitingInvitation,
  homeNoticeItems, localRivals, mySeasonRow, myTeamCount, myTeams,
  openActionRoom, placementComplete, priorityItems, priorityNoticeItems, processingInviteId, inviteActionError,
  rankSpotlightLabel, seasonProgress, topRankers, homeRoomOverlays,
}) {
  if (app?.demoPreview) {
    return <GuestHomePage />;
  }

  return (
    <div className="page-stack rank-home">
      <Card className="home-search-panel rank-search-card">
        <HomeStartActions />
        <SearchPicker
          value={query}
          onChange={setQuery}
          placeholder="선수, 팀, 구장, 경기 번호 검색"
          items={searchResults}
          remoteSearchType="all"
          mapRemoteItem={mapRemoteHomeSearchItem}
          idleItems={homeFavoriteSearchItems}
          idleTitle="즐겨찾기"
          showIdleOnFocus
          floating
          floatingHeightLimit={380}
          preferAboveOnMobile
          renderItem={renderHomeSearchItem}
          limit={SEARCH_PREVIEW_LIMIT}
          detailLimit={SEARCH_DETAIL_LIMIT}
          fieldClassName="home-search-box"
          resultsClassName="home-global-search-results"
        />
      </Card>

      <div className="page-stack home-left-rail">
        <section className="rank-summary-grid">
          <div className="home-rank-board-head ui-page-hero ui-design-app-hero">
            <HomeCourtArt />
            <div className="rank-hero-top ui-page-hero__copy">
              <div>
                <h1>{user.name}님의 코트</h1>
                <p>{user.region} · {user.position} · 통합 {getPlayerRatingSummary(user)}</p>
              </div>
            </div>
            <aside className="home-hero-board ui-liquid-glass" aria-label="내 코트 요약">
              <Link
                className="home-hero-next"
                to={nextUpcomingMatch ? `/app/matches?match=${nextUpcomingMatch.id}` : "/app/recruiting"}
                onClick={nextUpcomingMatch ? (event) => {
                  event.preventDefault();
                  openMatchRoom(nextUpcomingMatch.id);
                } : undefined}
              >
                <span><CalendarDays size={16} /> {nextUpcomingMatch ? "다음 경기" : "경기 찾기"}</span>
                <strong>{nextUpcomingLine ? `${nextUpcomingLine.side.name} vs ${nextUpcomingLine.opponent.name}` : "다음 경기는 어디서?"}</strong>
                <em>{nextUpcomingMatch ? `${getRoomScheduleLabel(nextUpcomingMatch)} · ${nextUpcomingMatch.court || "구장 미정"}` : "모집 중인 경기 보기"}</em>
                <ArrowUpRight size={18} aria-hidden="true" />
              </Link>
              <div className="home-hero-stats">
                <span><strong>{upcomingItems.length}</strong><em>확정 경기</em></span>
                <span><strong>{recentFiveWins}승</strong><em>최근 5경기</em></span>
                <span><strong>{mySeasonIndex >= 0 ? `${mySeasonIndex + 1}위` : "대기"}</strong><em>지역 순위</em></span>
              </div>
            </aside>
          </div>
        </section>

        {isHomeGuideCardVisible(app.state.settings) ? (
          <Card
            as={Link}
            to="/app/guide"
            className="home-guide-card"
            aria-label="BOXTIER 처음 사용 설명 보기"
          >
            <span className="home-guide-card__icon">
              <BookOpenCheck size={24} aria-hidden="true" />
            </span>
            <span className="home-guide-card__copy">
              <small>참가부터 기록까지</small>
              <strong>처음 사용하시나요?</strong>
            </span>
            <span className="home-guide-card__path" aria-hidden="true">
              <b>PLAY</b>
              <i>→</i>
              <b>RECORD</b>
              <i>→</i>
              <b>TIER</b>
            </span>
            <span className="home-guide-card__link">
              사용 설명
              <ArrowRight size={18} aria-hidden="true" />
            </span>
          </Card>
        ) : null}

        <div className="content-grid home-dashboard-grid rank-dashboard-grid">
          <div className="page-stack home-primary-stack">
            <Card className={`match-focus-card home-upcoming-card ui-design-category-surface${upcomingItems.length ? "" : " is-empty"}`}>
              <div className="section-title-row">
                <div>
                  <h2>내 확정 경기</h2>
                </div>
                <Badge tone={upcomingItems.length ? "orange" : "neutral"}>{upcomingItems.length}개</Badge>
              </div>
              {upcomingItems.length ? (
                <div className="match-stack">
                  {upcomingItems.slice(0, 3).map((entry) => {
                    return <MatchCard key={entry.id} match={entry.item} teams={app.state.teams} courts={registeredCourts} onOpen={openMatchRoom} />;
                  })}
                  {upcomingItems.length > 3 ? (
                    <Button as={Link} to="/app/matches" variant="secondary" size="sm" className="home-upcoming-more">전체 보기</Button>
                  ) : null}
                </div>
              ) : (
                <div className="ui-empty-state-compact">확정 경기 없음</div>
              )}
            </Card>

            <Card className="section-card home-recent-card">
              <div className="section-title-row">
                <div>
                  <h2>내 최근 전적</h2>
                </div>
                <Badge tone={myCompletedMatches.length ? "green" : "neutral"}>{myCompletedMatches.length}경기</Badge>
              </div>
              {myCompletedMatches.length ? (
                <>
                  <div className="recent-result-strip">
                    {myCompletedMatches.slice(0, 8).map((match) => {
                      const result = getUserResult(match, user.id);
                      return (
                        <Link
                          key={match.id}
                          to={`/app/matches?match=${match.id}`}
                          className={`recent-result-pill result-${result.toLowerCase()}`}
                          onClick={(event) => {
                            event.preventDefault();
                            openMatchRoom(match.id);
                          }}
                        >
                          {result}
                        </Link>
                      );
                    })}
                  </div>
                  <div className="recent-match-list">
                    {latestMyMatches.map((match) => {
                      const line = getUserMatchLine(match, user.id);
                      return (
                        <RecentMatchRow
                          key={match.id}
                          record={match}
                          result={line.result}
                          side={line.side}
                          opponent={line.opponent}
                          score={line.score}
                          opponentScore={line.opponentScore}
                          teams={app.state.teams}
                          to={`/app/matches?match=${match.id}`}
                          onOpen={() => openMatchRoom(match.id)}
                        />
                      );
                    })}
                  </div>
                </>
              ) : <div className="ui-empty-state-compact home-panel-empty">최근 확정 경기 없음</div>}
            </Card>
          </div>
        </div>
      </div>

      <HomeRightRail
        acceptHomeRecruitingInvitation={acceptHomeRecruitingInvitation}
        actionItems={actionItems}
        app={app}
        declineHomeRecruitingInvitation={declineHomeRecruitingInvitation}
        homeNoticeItems={homeNoticeItems}
        localRivals={localRivals}
        mySeasonIndex={mySeasonIndex}
        mySeasonRow={mySeasonRow}
        myTeamCount={myTeamCount}
        myTeams={myTeams}
        openActionRoom={openActionRoom}
        placementComplete={placementComplete}
        priorityItems={priorityItems}
        priorityNoticeItems={priorityNoticeItems}
        processingInviteId={processingInviteId}
        inviteActionError={inviteActionError}
        rankSpotlightLabel={rankSpotlightLabel}
        recentFiveWins={recentFiveWins}
        seasonProgress={seasonProgress}
        topRankers={topRankers}
        user={user}
      />

      {homeRoomOverlays}

    </div>
  );
}
