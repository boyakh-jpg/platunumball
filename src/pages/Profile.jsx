import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Badge from "../components/common/Badge.jsx";
import Button from "../components/common/Button.jsx";
import Card from "../components/common/Card.jsx";
import PageFrame, { PageHeader } from "../components/common/PageFrame.jsx";
import { PersonalRecordMetaLabels } from "../components/match/MatchRecordMeta.jsx";
import RecentMatchRow from "../components/match/RecentMatchRow.jsx";
import ProfileBasicsFields from "../components/profile/ProfileBasicsFields.jsx";
import ProfileEmblem from "../components/profile/ProfileEmblem.jsx";
import ProfileIconDialog from "../components/profile/ProfileIconDialog.jsx";
import ProfileNavigation from "../components/profile/ProfileNavigation.jsx";
import MyNavigation from "../components/profile/MyNavigation.jsx";
import AffiliationEditor from "../components/profile/AffiliationEditor.jsx";
import { PROFILE_AFFILIATION_ID } from "../lib/appNavigation.js";
import ProgressionChecklist from "../components/rating/ProgressionChecklist.jsx";
import RatingCard from "../components/rating/RatingCard.jsx";
import ShareCard from "../components/share/ShareCard.jsx";
import { BASKETBALL_POSITIONS, PLAYER_STAT_FIELDS } from "../lib/constants.js";
import { getUserHashtag, hasReservedOperatorIdentity } from "../lib/handles.js";
import { getMatchSideScore as getSideScore, getPlayerMatchResult, getPlayerRecentRecordMatches, getPlayerSideName, hasVerifiedPlayerStats, isPersonalRecordMatch } from "../lib/matchUtils.js";
import { canChangeProfileName, formatProfileDate, getNextNameChangeDate, getRegionDistrictOptions, inferRegionSelection, normalizeProfileName, PROFILE_NAME_MAX_LENGTH } from "../lib/profileSetup.js";
import { isPlacementComplete } from "../lib/rating.js";
import { MatchRoomModal } from "./Matches.jsx";

function getUserRecordLine(match, userId) {
  const sideName = getPlayerSideName(match, userId) ?? "teamA";
  const otherSide = sideName === "teamA" ? "teamB" : "teamA";
  return {
    side: match[sideName],
    opponent: match[otherSide],
    score: getSideScore(match, sideName),
    opponentScore: getSideScore(match, otherSide),
    result: getPlayerMatchResult(match, userId),
  };
}

function getAverageFouls(matches = [], userId) {
  const confirmed = matches.filter((match) => match.status === "confirmed" && match.result && match.refereeId && !isPersonalRecordMatch(match) && getPlayerSideName(match, userId));
  if (!confirmed.length) return 0;
  const total = confirmed.reduce((sum, match) => sum + Number(match.result?.playerStats?.[userId]?.fouls ?? 0), 0);
  return total / confirmed.length;
}

function getProfileAverageFouls(user = {}, matches = []) {
  const summaryAverage = Number(user.matchSummary?.averageFouls);
  if (user.matchSummary && Number.isFinite(summaryAverage)) return summaryAverage;
  return getAverageFouls(matches, user.id);
}

function RecentRecordCard({ records, userId, teams, onOpenRecord, loading = false, loadError = "", onRetry }) {
  return (
    <Card className="section-card profile-record-card">
      <div className="section-title-row">
        <div>
          <h2>최근 기록</h2>
        </div>
        <Button as={Link} variant="secondary" size="sm" to="/app/profile/records">기록 더보기</Button>
      </div>
      {loading ? (
        <div className="ui-empty-state-compact">기록 정리 중</div>
      ) : loadError ? (
        <div className="ui-empty-state-compact">
          <span>경기 기록을 불러오지 못했습니다.</span>
          <Button type="button" variant="secondary" size="sm" onClick={onRetry}>다시 시도</Button>
        </div>
      ) : records.length ? (
        <div className="recent-match-list">
          {records.map((match) => {
            const line = getUserRecordLine(match, userId);
            return (
              <RecentMatchRow
                key={match.id}
                record={match}
                result={line.result}
                side={line.side}
                opponent={line.opponent}
                score={line.score}
                opponentScore={line.opponentScore}
                teams={teams}
                to={`/app/matches?match=${match.id}`}
                onOpen={() => onOpenRecord(match.id)}
                afterCourt={isPersonalRecordMatch(match) ? <PersonalRecordMetaLabels visibility={match.visibility} /> : null}
              />
            );
          })}
        </div>
      ) : (
        <div className="ui-empty-state-compact">확정된 경기 기록이 없습니다.</div>
      )}
    </Card>
  );
}

export default function Profile({ app }) {
  const location = useLocation();
  const navigate = useNavigate();
  const user = app.currentUser;
  const inferredRegion = inferRegionSelection([user.regionSido, user.regionDistrict, user.region].filter(Boolean).join(" "));
  const [draft, setDraft] = useState({
    name: user.name ?? "",
    position: BASKETBALL_POSITIONS.includes(user.position) ? user.position : "PG",
    regionSido: inferredRegion.sido,
    regionDistrict: inferredRegion.district,
  });
  const [profileError, setProfileError] = useState("");
  const [profileSavePending, setProfileSavePending] = useState(false);
  const [profileSaveStatus, setProfileSaveStatus] = useState("");
  const profileSavePendingRef = useRef(false);
  const [selectedRecordMatchId, setSelectedRecordMatchId] = useState("");
  const [recordsLoading, setRecordsLoading] = useState(false);
  const [emblemFeedback, setEmblemFeedback] = useState("");
  const [iconDialogOpen, setIconDialogOpen] = useState(() => location.hash === "#icons");
  const recordsLoadKeyRef = useRef("");
  const summaryLoadKeyRef = useRef("");
  const districtOptions = getRegionDistrictOptions(draft.regionSido);
  const update = (patch) => setDraft((current) => ({ ...current, ...patch }));

  useEffect(() => {
    setIconDialogOpen(location.hash === "#icons");
    if (location.hash === `#${PROFILE_AFFILIATION_ID}`) {
      const editor = document.getElementById(PROFILE_AFFILIATION_ID);
      editor?.focus({ preventScroll: true });
      editor?.scrollIntoView({ block: "center" });
    }
  }, [location.hash]);

  const closeIconDialog = () => {
    setIconDialogOpen(false);
    if (location.hash === "#icons") {
      navigate({ pathname: location.pathname, search: location.search, hash: "" }, { replace: true });
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    if (profileSavePendingRef.current) return;
    const name = normalizeProfileName(draft.name);
    if (!name) {
      setProfileError("닉네임을 입력해 주세요.");
      setProfileSaveStatus("");
      return;
    }
    if (name !== user.name && hasReservedOperatorIdentity({ name })) {
      setProfileError("boxtier와 박스티어는 운영자 전용입니다.");
      setProfileSaveStatus("");
      return;
    }
    if (name !== user.name && !canChangeProfileName(user)) {
      setProfileError(`닉네임은 월 1회만 변경할 수 있습니다. 다음 변경 가능일: ${formatProfileDate(getNextNameChangeDate(user))}`);
      return;
    }
    profileSavePendingRef.current = true;
    setProfileSavePending(true);
    setProfileError("");
    setProfileSaveStatus("저장 중");
    const district = districtOptions.includes(draft.regionDistrict) ? draft.regionDistrict : districtOptions[0];
    try {
      const result = await app.actions.updateProfile({
        name,
        position: draft.position,
        region: `${draft.regionSido} ${district}`,
        regionSido: draft.regionSido,
        regionDistrict: district,
      });
      if (!result || result.ok === false) {
        setProfileError(result?.error === "reserved_operator_identity"
          ? "boxtier와 박스티어는 운영자 전용입니다."
          : result?.error === "profile_identity_blocked"
            ? "사용할 수 없는 닉네임 또는 해시태그입니다."
            : "프로필을 저장하지 못했습니다. 입력 내용을 확인한 뒤 다시 시도해 주세요.");
        setProfileSaveStatus("");
        return;
      }
      setProfileSaveStatus("저장되었습니다.");
    } catch (error) {
      setProfileError(error?.message === "reserved_operator_identity"
        ? "boxtier와 박스티어는 운영자 전용입니다."
        : error?.message === "profile_identity_blocked"
          ? "사용할 수 없는 닉네임 또는 해시태그입니다."
          : "프로필을 저장하지 못했습니다. 입력 내용을 확인한 뒤 다시 시도해 주세요.");
      setProfileSaveStatus("");
    } finally {
      profileSavePendingRef.current = false;
      setProfileSavePending(false);
    }
  };
  const myRecords = getPlayerRecentRecordMatches(app.state.matches, user.id, { limit: 6 });
  useEffect(() => {
    if (!app.remoteReady || user.matchSummary || !app.actions.refreshCurrentProfile) return;
    if (summaryLoadKeyRef.current === user.id) return;
    summaryLoadKeyRef.current = user.id;
    void app.actions.refreshCurrentProfile();
  }, [app.actions.refreshCurrentProfile, app.remoteReady, user.id, user.matchSummary]);
  useEffect(() => {
    const shouldLoadRecords = !app.actions.profileRecordsLoaded;
    if (!app.remoteReady || !app.actions.loadProfileRecords || !shouldLoadRecords) return;
    const loadKey = user.id;
    if (recordsLoadKeyRef.current === loadKey) return;
    recordsLoadKeyRef.current = loadKey;
    setRecordsLoading(true);
    const request = app.actions.loadProfileRecords({ force: app.actions.profileRecordsLoaded && myRecords.length === 0 });
    if (!request?.then) {
      if (!request) recordsLoadKeyRef.current = "";
      setRecordsLoading(false);
      return;
    }
    request.then((count) => {
      if (count === false) recordsLoadKeyRef.current = "";
    }).catch(() => {
      recordsLoadKeyRef.current = "";
    }).finally(() => {
      setRecordsLoading(false);
    });
  }, [app.actions, app.remoteReady, myRecords.length, user.id]);
  const averageFouls = getProfileAverageFouls(user, app.state.matches);
  const matchSummary = user.matchSummary ?? null;
  const fallbackMatches = myRecords.filter((match) => !isPersonalRecordMatch(match));
  const fallbackStatMatches = fallbackMatches.filter((match) => hasVerifiedPlayerStats(match, user.id));
  const fallbackTotals = Object.fromEntries(PLAYER_STAT_FIELDS.map((field) => [
    field.id,
    fallbackStatMatches.reduce((sum, match) => sum + Number(match.result?.playerStats?.[user.id]?.[field.id] ?? 0), 0),
  ]));
  const matchCount = Number(matchSummary?.matchCount ?? fallbackMatches.length);
  const statMatchCount = Number(matchSummary?.statMatchCount ?? fallbackStatMatches.length);
  const matchWins = Number(matchSummary?.wins ?? fallbackMatches.filter((match) => getPlayerMatchResult(match, user.id) === "W").length);
  const matchLosses = Number(matchSummary?.losses ?? fallbackMatches.filter((match) => getPlayerMatchResult(match, user.id) === "L").length);
  const matchDraws = Number(matchSummary?.draws ?? fallbackMatches.filter((match) => getPlayerMatchResult(match, user.id) === "D").length);
  const matchWinRate = matchCount ? Math.round((matchWins / matchCount) * 100) : 0;
  const matchTotals = matchSummary?.totals ?? fallbackTotals;
  const recordsLoadError = !myRecords.length ? app.recordArchives?.profile?.error ?? "" : "";
  const recordsPending = !recordsLoadError && (!app.actions.profileRecordsLoaded || recordsLoading) && !myRecords.length;
  const retryRecords = async () => {
    if (recordsLoading || !app.actions.loadProfileRecords) return;
    recordsLoadKeyRef.current = "";
    setRecordsLoading(true);
    try {
      await app.actions.loadProfileRecords({ force: true });
    } finally {
      setRecordsLoading(false);
    }
  };
  return (
    <PageFrame
      className="profile-page"
      hero={(
        <PageHeader
          motif="jersey"
          title="프로필"
          actions={(
            <>
              <Button as={Link} className="ui-liquid-glass" variant="secondary" to={`/app/players/${user.id}`}>내 프로필 페이지</Button>
              <Button as={Link} className="ui-liquid-glass" variant="secondary" to="/app/signup">가입 정보 설정</Button>
            </>
          )}
        />
      )}
      navigation={<MyNavigation><ProfileNavigation app={app} /></MyNavigation>}
    >
      <div className="content-grid profile-overview-grid">
        <div className="page-stack profile-main-stack">
          <Card className="section-card profile-emblem-card">
            <div className="section-title-row">
              <div>
                <h2>프로필 아이콘</h2>
              </div>
              <div className="profile-icon-card-tools">
                <ProfileEmblem user={user} className="hero-avatar" />
                <div className="ui-action-row ui-action-row-equal profile-icon-card-actions">
                  <Button type="button" size="sm" onClick={() => setIconDialogOpen(true)}>아이콘 변경</Button>
                  <Button as={Link} variant="secondary" size="sm" to="/app/profile/achievements">업적 보기</Button>
                </div>
              </div>
            </div>
            {emblemFeedback ? <small className="profile-icon-card-feedback">{emblemFeedback}</small> : null}
          </Card>
          <Card className="section-card">
            <div className="section-title-row">
              <div>
                <p className="eyebrow">내 정보</p>
                <h2>{getUserHashtag(user)}</h2>
              </div>
            </div>
            <form className="form-grid profile-form-grid" onSubmit={submit}>
              <label>
                닉네임
                <input required maxLength={PROFILE_NAME_MAX_LENGTH} value={draft.name} onChange={(event) => update({ name: event.target.value })} />
              </label>
              <ProfileBasicsFields
                position={draft.position}
                regionSido={draft.regionSido}
                regionDistrict={draft.regionDistrict}
                onPositionChange={(position) => update({ position })}
                onRegionChange={(regionSido, regionDistrict) => update({ regionSido, regionDistrict })}
              />
              {profileError ? <p className="form-warning">{profileError}</p> : null}
              {profileSaveStatus ? <small role="status">{profileSaveStatus}</small> : null}
              <Button type="submit" disabled={profileSavePending}>{profileSavePending ? "저장 중" : "저장"}</Button>
            </form>
          </Card>
          <AffiliationEditor user={user} affiliations={app.state.affiliations} actions={app.actions} />
          <section className="profile-rating-grid">
            <RatingCard className="profile-rating-primary" title="통합" mmr={user.ratings.integrated} ratings={user.ratings} />
            {isPlacementComplete(user.ratings) ? Object.entries(user.ratings.modes).map(([mode, mmr]) => (
              <RatingCard className="profile-rating-mode" key={mode} title={mode} mmr={mmr} ratings={user.ratings} mode={mode} />
            )) : null}
          </section>
          <Card className="section-card rank-record-card">
            <div className="section-title-row">
              <div>
                <h2>프로필 통계</h2>
              </div>
              <Badge tone={matchCount ? "green" : "neutral"}>{matchSummary ? `${matchCount}경기` : `최근 ${matchCount}경기`}</Badge>
            </div>
            <div className="rank-stat-grid">
              <span><strong>{matchWins}</strong>승</span>
              <span><strong>{matchLosses}</strong>패</span>
              <span><strong>{matchDraws}</strong>무</span>
              <span><strong>{matchWinRate}%</strong>승률</span>
            </div>
            {statMatchCount ? (
              <>
                <h3>심판 검증 개인 기록 평균</h3>
                <div className="rank-stat-grid">
                  {PLAYER_STAT_FIELDS.map((field) => (
                    <span key={field.id}><strong>{(Number(matchTotals[field.id] ?? 0) / statMatchCount).toFixed(1)}</strong>평균 {field.label}</span>
                  ))}
                </div>
              </>
            ) : (
              <div className="ui-empty-state-compact">심판이 확정한 개인 기록이 없습니다.</div>
            )}
          </Card>
          <RecentRecordCard records={myRecords} userId={user.id} teams={app.state.teams} onOpenRecord={setSelectedRecordMatchId} loading={recordsPending} loadError={recordsLoadError} onRetry={retryRecords} />
        </div>
        <aside className="page-stack profile-side-grid">
          <ProgressionChecklist user={user} matches={app.state.matches} />
          <ShareCard user={user} />
          <Card className="section-card">
            <div className="contract-grid single ui-design-borderless-list">
              <div>
                <span>신뢰도</span>
                <strong>{user.trustScore}</strong>
              </div>
              <div>
                <span>지역</span>
                <strong>{user.region}</strong>
              </div>
              <div>
                <span>평균 파울</span>
                <strong>{averageFouls.toFixed(1)}</strong>
              </div>
              <div>
                <span>소속</span>
                <strong>{user.affiliationName || "없음"}</strong>
              </div>
            </div>
          </Card>
        </aside>
      </div>
      {iconDialogOpen ? (
        <ProfileIconDialog
          user={user}
          actions={app.actions}
          onClose={closeIconDialog}
          onSaved={() => setEmblemFeedback("프로필 아이콘을 저장했습니다.")}
        />
      ) : null}
      <MatchRoomModal app={app} matchId={selectedRecordMatchId} onClose={() => setSelectedRecordMatchId("")} />
    </PageFrame>
  );
}
