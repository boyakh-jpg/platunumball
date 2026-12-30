import HeroArtwork from "../components/common/HeroArtwork.jsx";
import { useRef } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, ChevronDown, ChevronUp, ClipboardCheck, PlusCircle, SlidersHorizontal } from "lucide-react";
import Button from "../components/common/Button.jsx";
import EmptyState from "../components/common/EmptyState.jsx";
import CourtHoverCard from "../components/court/CourtHoverCard.jsx";
import MatchListCard from "../components/match/MatchListCard.jsx";
import PlayerHoverCard from "../components/profile/PlayerHoverCard.jsx";
import TeamHoverCard from "../components/team/TeamHoverCard.jsx";
import { MATCH_FORMAT_FILTERS, getMatchFormatFilterLabel } from "../../shared/lib/matchFormats.js";
import { REGION_TREE } from "../lib/profileSetup.js";
import { getRecruitingListCardLobby, getRecruitingRoomOwnerId, hasPendingRecruitingInvitation, isRecruitingPostForUser, isNationalRecruitingPost, isPaidRecruitingCourt } from "../lib/recruiting.js";
import { getRoomCompetitionLabel, getRoomRefereeLabel, getRoomVisibilityLabel, getRoomScheduleLabel } from "../lib/matchUtils.js";
import { getRecruitingCardTitle } from "../lib/recruitingPage.js";
import { QueueRoomBoard, RecruitingRoomLoadFailedView, RecruitingRoomLoadingView, RecruitingRoomModal, getRecruitingRoomListStatus, getRecruitingRoomTypeLabel } from "../components/recruiting/RecruitingRoomModal.jsx";

export default function RecruitingPageView({
  scopedPosts, rankedCount, friendlyCount, queueControlsOpen, posts,
  setQueueControlsOpen, regionFilterSido, selectRegionSido, selectedRegionDistrict, selectRegionDistrict,
  regionDistrictOptions, regionFilterLabel, defaultRegionSelection, queue, setQueue, modeFilter, setModeFilter,
  startDateOptions, startFilter, selectStartFilter, startFilterLabel, app,
  userById, teamById, myTeamIds, courtById, courtByName,
  targetPostId, openSelectedPost, queueListLoading, queueListError, retryQueueList, selectedPostDetailFailed, closeSelectedPost,
  selectedPostRefreshRef, requestSelectedPostDetail, selectedPostId, selectedPost, selectedPostDetailLoading,
  navigate, location, setSelectedPostId, selectedPostPending, readOnly = false,
}) {
  const queueControlsRef = useRef(null);
  const openQueueFilters = () => {
    setQueueControlsOpen(true);
    queueControlsRef.current?.focus();
  };

  return (
    <div className="page-stack arena-recruit-page">
      <section className="arena-recruit-hero ui-page-hero ui-design-app-hero">
        <div className="arena-hero-copy ui-page-hero__copy">
          <h1>대기 매칭</h1>
          <p>날짜와 지역을 골라 참가할 경기를 찾아보세요.</p>
        </div>
        <div className="arena-hero-panel ui-liquid-glass">
          <div className="arena-hero-stats ui-liquid-glass-segments">
            <span><strong>{scopedPosts.length}</strong>전체</span>
            <span><strong>{rankedCount}</strong>정규전</span>
            <span><strong>{friendlyCount}</strong>친선전</span>
          </div>
        </div>
        <div className="ui-action-row ui-page-header__actions arena-hero-actions">
          <Button as={Link} to="/app/create">
            <PlusCircle className="ui-action-icon" size={18} /> 방 만들기
          </Button>
          <Button as={Link} to="/app/create?intent=record" variant="secondary">
            <ClipboardCheck className="ui-action-icon" size={18} /> 기록하기
          </Button>
        </div>
        <HeroArtwork motif="shoe" placement="lobby" />
      </section>

      <section ref={queueControlsRef} tabIndex={-1} aria-label="경기 찾기 조건" className={queueControlsOpen ? "arena-queue-controls ui-design-soft-surface" : "arena-queue-controls ui-design-soft-surface collapsed"}>
        <div className="section-title-row arena-queue-controls-head">
          <div>
            <strong>매칭방 {posts.length}개</strong>
          </div>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            aria-expanded={queueControlsOpen}
            aria-controls="recruiting-queue-filters"
            onClick={() => setQueueControlsOpen((current) => !current)}
          >
            {queueControlsOpen ? "조건 접기" : "조건 바꾸기"}
            {queueControlsOpen ? <ChevronUp size={18} strokeWidth={2.5} /> : <ChevronDown size={18} strokeWidth={2.5} />}
          </Button>
        </div>

        {queueControlsOpen ? (
          <>
            <section id="recruiting-queue-filters" className="arena-filter-bar" aria-label="필터">
              <label className="arena-filter-select arena-region-sido-filter">
                <select className="ui-control" aria-label="시도" value={regionFilterSido} onChange={selectRegionSido}>
                  <option value="__mine__">{`내 지역 · ${defaultRegionSelection.sido} ${defaultRegionSelection.district}`}</option>
                  <option value="__all__">전체</option>
                  {REGION_TREE.map((region) => <option key={region.sido} value={region.sido}>{region.sido}</option>)}
                </select>
              </label>
              <label className="arena-filter-select arena-region-district-filter">
                <select className="ui-control" aria-label="시군구" value={selectedRegionDistrict} onChange={selectRegionDistrict} disabled={!regionDistrictOptions.length}>
                  {!regionDistrictOptions.length ? <option value="">전체 지역</option> : null}
                  {regionDistrictOptions.map((district) => <option key={district} value={district}>{district}</option>)}
                </select>
              </label>
              <div className="ui-option-grid arena-queue-filter" role="radiogroup" aria-label="경기 유형">
                {[
                  ["all", "전체"],
                  ["ranked", "정규전"],
                  ["friendly", "친선전"],
                ].map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    role="radio"
                    className={queue === value ? "active" : ""}
                    aria-checked={queue === value}
                    onClick={() => setQueue(value)}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <label className="arena-filter-select arena-mode-filter">
                <select className="ui-control" aria-label="경기 방식" value={modeFilter} onChange={(event) => setModeFilter(event.target.value)}>
                  <option value="all">전체 방식</option>
                  {MATCH_FORMAT_FILTERS.map((mode) => <option key={mode.id} value={mode.id}>{mode.label}</option>)}
                </select>
              </label>
              <div className="ui-option-grid arena-start-date-filter" role="group" aria-label="경기 시작일">
                {startDateOptions.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    className={[
                      startFilter === option.id ? "active" : "",
                      option.weekend === "sat" ? "sat" : "",
                      option.weekend === "sun" ? "sun" : "",
                    ].filter(Boolean).join(" ")}
                    aria-pressed={startFilter === option.id}
                    onClick={() => selectStartFilter(option.id)}
                  >
                    <strong>{option.label}</strong>
                    <span>{option.subLabel}</span>
                  </button>
                ))}
              </div>
            </section>
          </>
        ) : (
          <div id="recruiting-queue-filters" className="arena-queue-summary">
            <span>{regionFilterLabel}</span>
            <span>{queue === "ranked" ? "정규전" : queue === "friendly" ? "친선전" : "전체"}</span>
            <span>{getMatchFormatFilterLabel(modeFilter)}</span>
            <span>{startFilterLabel}</span>
          </div>
        )}
      </section>

      <section className="arena-recruit-list" aria-label="매치 큐 목록">
        {posts.length ? posts.map((post) => {
          const lobby = getRecruitingListCardLobby(post, app.state);
          const roomOwnerId = getRecruitingRoomOwnerId(post);
          const host = userById[roomOwnerId] ?? userById[post.playerId];
          const hostTeam = post.teamId ? teamById[post.teamId] : null;
          const targetTeam = post.targetTeamId ? teamById[post.targetTeamId] : null;
          const hostName = host?.name ?? post.hostName ?? "방장";
          const hostTeamName = hostTeam?.name ?? post.hostTeamName ?? "";
          const mine = !readOnly && roomOwnerId === app.currentUser.id;
          const myRoom = !readOnly && isRecruitingPostForUser(post, app.currentUser.id, myTeamIds);
          const invited = !readOnly && hasPendingRecruitingInvitation(post, app.currentUser.id);
          const roomTag = "";
          const refereeLabel = getRoomRefereeLabel(post);
          const roomStatus = getRecruitingRoomListStatus(lobby, { post });
          const roomTitle = getRecruitingCardTitle(post);
          const postCourt = courtById[post.courtId] ?? courtByName[post.court] ?? null;

          return (
            <MatchListCard
              id={`recruiting-room-${post.id}`}
              key={post.id}
              className={`${myRoom ? "arena-my-room" : ""} ${invited ? "arena-invited-room" : ""} ${targetPostId === post.id ? "arena-target-room" : ""}`}
              status={roomStatus}
              mode={post.mode}
              visibility={getRoomVisibilityLabel(post)}
              roomType={getRecruitingRoomTypeLabel(post, lobby)}
              competition={getRoomCompetitionLabel(post)}
              referee={refereeLabel}
              extraBadges={[
                roomTag ? { kind: "relation", label: roomTag } : null,
                targetTeam ? { kind: "target", label: <>희망 상대 <TeamHoverCard team={targetTeam} as="span">{targetTeam.name}</TeamHoverCard></> } : null,
                !targetTeam && post.targetTeamName ? { kind: "target", label: `희망 상대 ${post.targetTeamName}` } : null,
                isNationalRecruitingPost(post, app.state) ? { kind: "national", label: "전국 노출" } : null,
                isPaidRecruitingCourt(post, postCourt) ? { kind: "cost", tone: "orange", label: "유료 구장" } : null,
              ].filter(Boolean)}
              title={roomTitle}
              meta={(
                <>
                  <CalendarDays size={15} />
                  <strong className="match-list-card__schedule">{getRoomScheduleLabel(post)}</strong> · <CourtHoverCard court={postCourt} courtId={post.courtId} courtName={post.court}>{post.court}</CourtHoverCard> ·{" "}
                  {hostTeam ? (
                    <TeamHoverCard team={hostTeam} as="span">{hostTeam.name}</TeamHoverCard>
                  ) : post.teamId && hostTeamName ? (
                    <span>{hostTeamName}</span>
                  ) : (
                    <PlayerHoverCard user={host} teams={app.state.teams}>{hostName}</PlayerHoverCard>
                  )}
                </>
              )}
              summary={<QueueRoomBoard post={post} lobby={lobby} />}
              actionLabel={roomStatus.actionLabel}
              onOpen={() => openSelectedPost(post.id)}
              onAction={() => openSelectedPost(post.id)}
            />
          );
        }) : queueListLoading ? (
          <EmptyState
            tone="loading"
            title="매치방 불러오는 중"
            description="선택한 지역과 날짜의 공개방을 확인하고 있습니다."
          />
        ) : !queueListError ? (
          <EmptyState
            title="조건에 맞는 매치방 없음"
            description="지역이나 날짜를 바꿔 찾아보세요. 직접 방을 만들 수도 있습니다."
            action={(
              <>
                <Button variant="secondary" onClick={openQueueFilters}><SlidersHorizontal className="ui-action-icon" aria-hidden="true" /> 조건 바꾸기</Button>
                <Button as={Link} to="/app/create"><PlusCircle className="ui-action-icon" aria-hidden="true" /> 방 만들기</Button>
              </>
            )}
          />
        ) : null}
      </section>

      {queueListError ? (
        <EmptyState
          tone="error"
          title="매치방을 불러오지 못했습니다"
          description={posts.length ? "기존 목록을 표시하고 있습니다. 같은 조건으로 다시 불러와 주세요." : "선택한 지역과 날짜를 유지한 채 다시 불러올 수 있습니다."}
          action={<Button variant="secondary" onClick={retryQueueList}>다시 시도</Button>}
        />
      ) : null}

      {!queueListError && !app.recruitingPagination?.exhausted ? (
        <div className="om-load-more">
          <button type="button" className="button ui-button button-secondary ui-button-secondary button-md ui-button-md" disabled={app.recruitingPagination?.loading} onClick={() => app.actions.loadMoreRecruiting?.()}>
            {app.recruitingPagination?.loading ? "불러오는 중" : "더 보기"}
          </button>
          {app.recruitingPagination?.loadMoreError ? <span>모집방을 더 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.</span> : null}
        </div>
      ) : null}

      {selectedPostDetailFailed ? (
        <RecruitingRoomLoadFailedView
          onClose={closeSelectedPost}
          onRetry={() => {
            selectedPostRefreshRef.current = "";
            requestSelectedPostDetail(selectedPostId);
          }}
        />
      ) : selectedPost && !selectedPostDetailLoading ? (
        <RecruitingRoomModal
          app={app}
          post={selectedPost}
          readOnly={readOnly}
          skipInitialDetailLoad
          onClose={closeSelectedPost}
          onOpenMatch={(matchId) => navigate(`/app/matches?match=${encodeURIComponent(matchId)}`, {
            state: { matchModalReturnTo: `${location.pathname}${location.search}` },
          })}
          onJoined={(postId) => {
            setSelectedPostId(postId);
            if (targetPostId !== postId) {
              navigate(`/app/recruiting?post=${encodeURIComponent(postId)}`, { replace: true });
            }
          }}
        />
      ) : selectedPostPending || selectedPostDetailLoading ? (
        <RecruitingRoomLoadingView onClose={closeSelectedPost} />
      ) : null}

    </div>
  );
}
