import HeroArtwork from "../components/common/HeroArtwork.jsx";
import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, ChevronUp, PlusCircle } from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import GuestAccessNotice from "../components/auth/GuestAccessNotice.jsx";
import Badge from "../components/common/Badge.jsx";
import BasketballLoader from "../components/common/BasketballLoader.jsx";
import Button from "../components/common/Button.jsx";
import Card from "../components/common/Card.jsx";
import PageFrame from "../components/common/PageFrame.jsx";
import EmptyState from "../components/common/EmptyState.jsx";
import SearchPicker from "../components/common/SearchPicker.jsx";
import MyNavigation from "../components/profile/MyNavigation.jsx";
import { getTierEmblemSrc } from "../components/rating/TierEmblem.jsx";
import TeamCard from "../components/team/TeamCard.jsx";
import TeamEmblem from "../components/team/TeamEmblem.jsx";
import TeamHoverCard from "../components/team/TeamHoverCard.jsx";
import { getTeamDiscoveryGroups } from "../data/teamMappers.js";
import { getTeamDetailNavigation } from "../lib/appNavigation.js";
import { MAX_TEAM_MEMBERSHIPS, MAX_TEAM_NAME_LENGTH, getTeamRoleLabel, isSameRegion } from "../lib/constants.js";
import { getCourtAddress, getCourtLayoutLabel, getCourtPickerResults, getCourtSearchText, getCourtSurfaceLabel, getRegisteredCourts, mergeCourtSearchCourts } from "../lib/courts.js";
import { getCourtHashtag, getTeamHashtag } from "../lib/handles.js";
import { getProfileRegionSelection, getRepresentativeTeam, inferRegionSelection, REGION_TREE } from "../lib/profileSetup.js";
import { DIRECTORY_TEAM_PAGE_LIMIT } from "../lib/queryPolicy.js";
import { getTierDivision } from "../lib/tier.js";

const TEAM_DISCOVERY_VIEW = "추천";
const TEAM_SEARCH_RESULT_LIMIT = 15;

function compareTeamRank(a, b) {
  const aWinRate = a.played ? a.wins / a.played : 0;
  const bWinRate = b.played ? b.wins / b.played : 0;
  return b.mmr - a.mmr || bWinRate - aWinRate || b.played - a.played || a.name.localeCompare(b.name);
}

function getStoredTeamRecord(team) {
  const wins = Number(team.wins ?? 0);
  const losses = Number(team.losses ?? 0);
  const draws = Number(team.draws ?? 0);
  return { wins, losses, draws, played: wins + losses + draws };
}

function isHashtagQuery(query = "") {
  return query.trim().startsWith("#");
}

export default function Teams({ app }) {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const readOnly = app.demoPreview === true;
  const loadDirectory = app.actions.loadDirectory;
  const directoryCourts = useMemo(() => getRegisteredCourts(app.state), [app.state]);
  const [discoveredCourts, setDiscoveredCourts] = useState([]);
  const registeredCourts = useMemo(() => mergeCourtSearchCourts(directoryCourts, discoveredCourts), [directoryCourts, discoveredCourts]);
  const defaultRegionSelection = useMemo(() => getProfileRegionSelection(app.currentUser), [app.currentUser.region, app.currentUser.regionDistrict, app.currentUser.regionSido]);
  const defaultTeamRegion = `${defaultRegionSelection.sido} ${defaultRegionSelection.district}`;
  const [draft, setDraft] = useState({ name: "", region: defaultTeamRegion, homeCourt: "", homeCourtId: "", captainId: app.currentUser.id, accent: "#58d2c0" });
  const [teamCreatePending, setTeamCreatePending] = useState(false);
  const teamCreatePendingRef = useRef(false);
  const [teamCreateExpanded, setTeamCreateExpanded] = useState(false);
  const teamNameInputRef = useRef(null);
  const [teamCreateError, setTeamCreateError] = useState("");
  const [representativeSavePendingId, setRepresentativeSavePendingId] = useState(""); const representativeSavePendingRef = useRef("");
  const [representativeSaveError, setRepresentativeSaveError] = useState("");
  const query = searchParams.get("q") ?? "";
  const requestedSido = searchParams.get("sido");
  const regionSido = REGION_TREE.some((item) => item.sido === requestedSido) ? requestedSido : TEAM_DISCOVERY_VIEW;
  const regionDistrict = searchParams.get("district") ?? defaultRegionSelection.district;
  const [courtQuery, setCourtQuery] = useState("");
  const [courtRegion, setCourtRegion] = useState(defaultTeamRegion);
  const directoryFilter = query.trim();
  const selectedRegionGroup = REGION_TREE.find((item) => item.sido === regionSido) ?? REGION_TREE[0];
  const regionDistrictOptions = selectedRegionGroup?.districts ?? [];
  const selectedRegionDistrict = regionDistrictOptions.includes(regionDistrict) ? regionDistrict : regionDistrictOptions[0] ?? "";
  const selectedRegion = regionSido === TEAM_DISCOVERY_VIEW ? "" : `${regionSido} ${selectedRegionDistrict}`;
  const directoryRegion = isHashtagQuery(query) ? "" : selectedRegion;
  const updateSearch = (changes) => {
    setSearchParams((current) => {
      const next = new URLSearchParams(current);
      for (const [key, value] of Object.entries(changes)) {
        if (value) next.set(key, value);
        else next.delete(key);
      }
      return next;
    }, { replace: true });
  };
  useEffect(() => {
    if (teamCreateExpanded) teamNameInputRef.current?.focus();
  }, [teamCreateExpanded]);
  useEffect(() => {
    const timer = window.setTimeout(() => {
      loadDirectory?.({
        kind: "teams",
        filter: directoryFilter,
        region: directoryRegion,
        limit: DIRECTORY_TEAM_PAGE_LIMIT,
        offset: 0,
        includeTeamMemberProfiles: true,
      });
    }, directoryFilter ? 250 : 0);
    return () => window.clearTimeout(timer);
  }, [directoryFilter, directoryRegion, loadDirectory]);
  const favoriteTeamIds = app.state.settings?.favoriteTeamIds ?? [];
  const representativeTeamId = app.state.settings?.representativeTeamId ?? "";
  const favoriteCourtIds = app.state.settings?.favoriteCourtIds ?? [];
  const teamName = draft.name.trim().replace(/\s+/g, " ");
  const teamNameInvalid = !teamName || teamName.length > MAX_TEAM_NAME_LENGTH;
  const homeCourtInvalid = !registeredCourts.some((court) => court.id === draft.homeCourtId && court.name === draft.homeCourt);
  const isFavoriteTeam = (team) => favoriteTeamIds.includes(team.id);
  const isFavoriteCourt = (court) => favoriteCourtIds.includes(court.id);
  const update = (patch) => setDraft((current) => ({ ...current, ...patch }));
  const teamCountByUser = useMemo(() => {
    const counts = new Map();
    app.state.teams.forEach((team) => {
      team.members.forEach((member) => counts.set(member.userId, (counts.get(member.userId) ?? 0) + 1));
    });
    return counts;
  }, [app.state.teams]);
  const selectedCaptainTeamCount = teamCountByUser.get(app.currentUser.id) ?? 0;
  const captainLimitReached = selectedCaptainTeamCount >= MAX_TEAM_MEMBERSHIPS;
  const teamCreateHint = teamCreatePending
    ? "팀을 만들고 있습니다. 잠시만 기다려 주세요."
    : teamCreateError || (captainLimitReached
      ? `최대 ${MAX_TEAM_MEMBERSHIPS}개 팀에 소속될 수 있어 새 팀을 만들 수 없습니다.`
      : teamNameInvalid
        ? "먼저 팀 이름을 입력해 주세요."
        : homeCourtInvalid
          ? "구장을 검색하고 목록에서 하나를 선택해 주세요."
          : "준비됐습니다. 팀을 만들면 팀 관리 화면으로 이동합니다.");
  const rankingTeams = useMemo(() => {
    return app.state.teams
      .map((team) => ({ ...team, ...getStoredTeamRecord(team) }))
      .sort(compareTeamRank)
      .map((team, index) => ({ ...team, rank: index + 1 }));
  }, [app.state.teams]);
  const myTeams = useMemo(() => {
    return rankingTeams
      .filter((team) => team.members.some((member) => member.userId === app.currentUser.id))
      .map((team) => ({ ...team, myRole: team.members.find((member) => member.userId === app.currentUser.id)?.role ?? "regular" }))
      .sort((a, b) => Number(b.myRole === "captain") - Number(a.myRole === "captain") || a.rank - b.rank);
  }, [app.currentUser.id, rankingTeams]);
  const representativeTeam = useMemo(() => getRepresentativeTeam(app.currentUser.id, myTeams, representativeTeamId), [app.currentUser.id, myTeams, representativeTeamId]);
  const heroTeam = readOnly ? rankingTeams[0] : representativeTeam;
  const teamDiscoveryGroups = useMemo(() => getTeamDiscoveryGroups({
    teams: rankingTeams,
    users: app.state.users,
    currentUser: app.currentUser,
    ownTeamIds: myTeams.map((team) => team.id),
    referenceTeam: representativeTeam,
  }), [app.currentUser, app.state.users, myTeams, rankingTeams, representativeTeam]);
  const teamDirectoryError = app.directoryStatus?.error ?? "";
  const teamDirectoryPending = !teamDirectoryError && (app.remoteReady === false || app.directoryStatus?.loading || app.directoryStatus?.loaded === false);
  const myTeamCountPending = teamDirectoryPending && !myTeams.length;
  const myTeamCountLabel = myTeamCountPending ? "..." : `${myTeams.length}/${MAX_TEAM_MEMBERSHIPS}`;
  const myTeamCountTone = myTeamCountPending ? "neutral" : myTeams.length > MAX_TEAM_MEMBERSHIPS ? "orange" : myTeams.length ? "green" : "neutral";
  const favoriteTeams = useMemo(() => {
    return rankingTeams
      .filter(isFavoriteTeam)
      .slice(0, 10);
  }, [favoriteTeamIds, rankingTeams]);
  const visibleCourts = useMemo(() => getCourtPickerResults(registeredCourts, {
    query: courtQuery,
    region: courtRegion,
    currentRegion: app.currentUser.region,
    favoriteCourtIds,
  }), [app.currentUser.region, courtQuery, courtRegion, favoriteCourtIds, registeredCourts]);
  const favoriteCourts = useMemo(() => {
    return registeredCourts
      .filter(isFavoriteCourt)
      .sort((a, b) => Number(b.region === app.currentUser.region) - Number(a.region === app.currentUser.region) || a.name.localeCompare(b.name))
      .slice(0, 10);
  }, [app.currentUser.region, favoriteCourtIds, registeredCourts]);
  const visibleTeams = useMemo(() => {
    const hashtagSearch = isHashtagQuery(query);
    return rankingTeams
      .filter((team) => hashtagSearch || !selectedRegion || isSameRegion(team.region, selectedRegion))
      .filter((team) => `${team.name} ${getTeamHashtag(team)} ${team.region} ${team.homeCourt}`.toLowerCase().includes(query.trim().toLowerCase()));
  }, [query, rankingTeams, selectedRegion]);
  const searchViewActive = Boolean(query.trim()) || regionSido !== TEAM_DISCOVERY_VIEW;
  const searchResultTeams = visibleTeams.slice(0, TEAM_SEARCH_RESULT_LIMIT);
  const currentRegionLabel = defaultTeamRegion || "내 지역";
  const discoverySections = (readOnly ? [
    { id: "public", title: "공개 팀", teams: rankingTeams.slice(0, DIRECTORY_TEAM_PAGE_LIMIT) },
  ] : [
    { id: "nearby", title: `${currentRegionLabel} 주변 팀`, teams: teamDiscoveryGroups.nearby },
    { id: "rivals", title: "라이벌 팀", teams: teamDiscoveryGroups.rivals },
    { id: "affiliation", title: "같은 소속 팀", teams: teamDiscoveryGroups.affiliation },
  ]).filter((section) => section.teams.length);
  const renderTeamSearchItem = (team) => (
    <Link
      key={team.id}
      {...getTeamDetailNavigation(team)}
      aria-label={`${team.name} 팀 상세 보기`}
      className="search-picker-result-row"
      onMouseDown={(event) => event.preventDefault()}
    >
      <strong>{team.name}</strong>
      <span>{team.region} · {team.mmr} MMR · {team.homeCourt}</span>
      <em>{getTeamHashtag(team)} · {isFavoriteTeam(team) ? "즐겨찾기" : "팀"}</em>
    </Link>
  );
  const selectCourt = (court) => {
    if (court?.id && !registeredCourts.some((item) => item.id === court.id)) {
      setDiscoveredCourts((current) => [...current.filter((item) => item.id !== court.id), court]);
    }
    update({ homeCourt: court.name, homeCourtId: court.id });
    setCourtQuery("");
    setCourtRegion(court.region);
  };
  const renderCourtSearchItem = (court) => (
    <button
      key={court.id}
      type="button"
      className={draft.homeCourt === court.name ? "search-picker-result-row selected" : "search-picker-result-row"}
      onMouseDown={(event) => event.preventDefault()}
      onClick={() => selectCourt(court)}
    >
      <strong>{court.name}</strong>
      <span className="court-search-result-address">{getCourtAddress(court)}</span>
      <span>{court.region} · {court.type} · {getCourtSurfaceLabel(court)} · {getCourtLayoutLabel(court)}</span>
      <em>{getCourtHashtag(court)} · {isFavoriteCourt(court) ? "즐겨찾기" : "구장"}</em>
    </button>
  );

  const submit = async (event) => {
    event.preventDefault();
    if (teamCreatePendingRef.current || teamCreatePending || teamNameInvalid || homeCourtInvalid) return;
    teamCreatePendingRef.current = true;
    setTeamCreatePending(true);
    setTeamCreateError("");
    try {
      const result = await app.actions.createTeam({ ...draft, captainId: app.currentUser.id });
      if (!result || result?.ok === false) {
        setTeamCreateError(
          (typeof result?.message === "string" && result.message.trim())
          || "팀을 만들지 못했습니다. 입력 내용을 확인한 뒤 다시 시도해 주세요.",
        );
        return;
      }
      setDraft({ name: "", region: defaultTeamRegion, homeCourt: "", homeCourtId: "", captainId: app.currentUser.id, accent: "#58d2c0" });
      setCourtQuery("");
      setCourtRegion(defaultTeamRegion);
      navigate(`/app/teams/${result}#team-control`);
    } catch (error) {
      setTeamCreateError("팀을 만들지 못했습니다. 입력 내용을 확인한 뒤 다시 시도해 주세요.");
    } finally {
      teamCreatePendingRef.current = false;
      setTeamCreatePending(false);
    }
  };

  const setRepresentativeTeam = async (event, teamId) => {
    event.preventDefault(); event.stopPropagation();
    if (!teamId || representativeSavePendingRef.current || representativeTeamId === teamId) return;
    representativeSavePendingRef.current = teamId;
    setRepresentativeSavePendingId(teamId); setRepresentativeSaveError("");
    try {
      const result = await app.actions.updateSettings({ representativeTeamId: teamId });
      if (!result || result.ok === false) setRepresentativeSaveError("대표팀을 설정하지 못했습니다. 다시 시도해 주세요.");
    } catch { setRepresentativeSaveError("대표팀을 설정하지 못했습니다. 다시 시도해 주세요.");
    } finally { representativeSavePendingRef.current = ""; setRepresentativeSavePendingId(""); }
  };

  return (
    <PageFrame
      className="teams-page"
      hero={(
        <section className="team-hub-hero ui-page-hero ui-design-app-hero">
          <div className="ui-page-hero__copy">
            <h1>팀</h1>
          </div>
          {heroTeam ? (
            <div className="team-hub-board ui-liquid-glass">
              <div className="team-hub-board-head">
                <span>{readOnly ? "1위 팀" : "대표팀"}</span>
                <b>#{heroTeam.rank}</b>
              </div>
              <div className="team-hub-board-identity">
                <div>
                  <TeamHoverCard team={heroTeam} as="span" className="team-hub-board-name">
                    <strong>{heroTeam.name}</strong>
                  </TeamHoverCard>
                  <em>{heroTeam.region} · {heroTeam.homeCourt}</em>
                </div>
              </div>
              <div className="team-hub-board-stats">
                <span><b>{heroTeam.mmr}</b><em>MMR</em></span>
                <span><b>{heroTeam.wins}승 {heroTeam.losses}패</b><em>전적</em></span>
                <span><b>{heroTeam.members.length}명</b><em>팀원</em></span>
              </div>
            </div>
          ) : null}
          <HeroArtwork motif="jersey" placement="panel" />
        </section>
      )}
      navigation={<MyNavigation />}
    >
      {teamDirectoryPending ? <BasketballLoader overlay label="팀 맞추는 중" /> : teamDirectoryError ? (
        <Card className="section-card"><div className="section-title-row"><span className="form-warning">팀 목록을 불러오지 못했습니다.</span><Button type="button" variant="secondary" onClick={() => void loadDirectory?.({ force: true, kind: "teams", filter: directoryFilter, region: directoryRegion, limit: DIRECTORY_TEAM_PAGE_LIMIT, offset: 0, includeTeamMemberProfiles: true })}>다시 시도</Button></div></Card>
      ) : <div className="team-workspace-grid">
        <section className="team-overview-grid">
        <Card className="section-card my-team-management-card">
          <div className="section-title-row">
            <div>
              <h2>내 팀 관리</h2>
            </div>
            <div className="ui-action-row">
              <Badge tone={readOnly ? "neutral" : myTeamCountTone}>{readOnly ? "로그인" : myTeamCountLabel}</Badge>
              {readOnly ? null : <Button size="sm" variant="secondary" aria-expanded={teamCreateExpanded} aria-controls="team-create-form" onClick={() => {
                setTeamCreateExpanded(true);
                teamNameInputRef.current?.focus();
              }}><PlusCircle size={18} /> 새 팀 만들기</Button>}
            </div>
          </div>
          <div className="my-team-list ui-design-borderless-list">
            {readOnly ? (
              <GuestAccessNotice title="내 팀은 로그인 후 확인할 수 있습니다" description="로그인하면 내 소속 팀과 초대를 불러옵니다." returnTo="/app/teams" showPublicMatches={false} showActions={false} />
            ) : myTeams.length ? myTeams.map((team) => {
              const winRate = team.played ? Math.round((team.wins / team.played) * 100) : 0;
              const isCaptain = team.myRole === "captain";
              const isRepresentative = representativeTeam?.id === team.id;
              const isExplicitRepresentative = representativeTeamId === team.id;
              return (
                <TeamHoverCard key={team.id} team={team} as="span" className="my-team-row" directNavigation to={`/app/teams/${team.id}${isCaptain ? "#team-control" : ""}`}>
                  <span className="team-rank-chip">#{team.rank}</span>
                  <TeamEmblem team={team} size="xs" />
                  <span className="my-team-copy">
                    <strong>{team.name}</strong>
                    <em>{getTeamRoleLabel(team.myRole)} · {team.mmr} MMR · {winRate}%</em>
                  </span>
                  <span className="ui-action-row my-team-actions">
                    <span className="my-team-tier ui-tier-label">
                      <img src={getTierEmblemSrc(team.mmr)} alt={`${getTierDivision(team.mmr)} emblem`} loading="lazy" />
                      <span>{getTierDivision(team.mmr)}</span>
                    </span>
                    <Button
                      className="my-team-representative-button"
                      disabled={isExplicitRepresentative || Boolean(representativeSavePendingId)}
                      size="sm"
                      variant={isRepresentative ? "primary" : "secondary"}
                      onClick={(event) => { void setRepresentativeTeam(event, team.id); }}
                    >
                      {representativeSavePendingId === team.id ? "저장 중" : isRepresentative ? "대표팀" : "대표 설정"}
                    </Button>
                    <b>{isCaptain ? "관리" : "상세"}</b>
                  </span>
                </TeamHoverCard>
              );
            }) : myTeamCountPending ? (
              <div className="ui-empty-state-compact">팀 정보 확인 중</div>
            ) : teamDirectoryError ? (
              <div className="ui-empty-state-compact">팀 정보를 불러오지 못했습니다.</div>
            ) : (
              <div className="ui-empty-state-compact">소속 팀이 없습니다. 새 팀을 만들거나 팀 모집에 지원해 주세요.</div>
            )}
          </div>
          {representativeSaveError ? <small role="status" className="form-warning">{representativeSaveError}</small> : null}
        </Card>

        <Card className="section-card team-search-card">
          <div className="section-title-row">
            <div>
              <h2>팀 찾기</h2>
            </div>
          </div>
          <div className="search-controls">
            <label>
              팀 보기
              <select
                aria-label="팀 지역 시도"
                value={regionSido}
                onChange={(event) => {
                  const nextSido = event.target.value;
                  updateSearch({
                    sido: nextSido === TEAM_DISCOVERY_VIEW ? "" : nextSido,
                    district: nextSido === TEAM_DISCOVERY_VIEW ? "" : REGION_TREE.find((item) => item.sido === nextSido)?.districts[0] ?? "",
                  });
                }}
              >
                <option value={TEAM_DISCOVERY_VIEW}>추천</option>
                {REGION_TREE.map((item) => <option key={item.sido} value={item.sido}>{item.sido}</option>)}
              </select>
            </label>
            <label>
              시군구
              <select
                aria-label="팀 지역 시군구"
                value={selectedRegionDistrict}
                disabled={regionSido === TEAM_DISCOVERY_VIEW}
                onChange={(event) => updateSearch({ district: event.target.value })}
              >
                {regionDistrictOptions.map((district) => <option key={district} value={district}>{district}</option>)}
              </select>
            </label>
            <div className="favorite-search-label ui-field-span-all">
              <span>팀 검색</span>
              <SearchPicker
                value={query}
                onChange={(value) => updateSearch({ q: value })}
                placeholder="팀명, 홈코트, 해시태그"
                items={visibleTeams}
                remoteSearchType="team"
                remoteSearchPublic={readOnly}
                remoteSearchContext={selectedRegion && !isHashtagQuery(query) ? { region: selectedRegion } : null}
                idleItems={favoriteTeams}
                idleTitle="즐겨찾기 팀"
                showIdleOnFocus
                floating
                closeOnResultClick
                renderItem={renderTeamSearchItem}
              />
            </div>
          </div>
        </Card>
        </section>

        <div className="content-grid">
        <div className="team-discovery-stack">
          {searchViewActive ? (
            <section className="team-discovery-section">
              <div className="section-title-row">
                <h2>{query.trim() ? "검색 결과" : `${selectedRegion} 팀`}</h2>
                <Badge tone="neutral">{searchResultTeams.length}</Badge>
              </div>
              {searchResultTeams.length ? (
                <div className="card-grid">
                  {searchResultTeams.map((team) => (
                    <TeamCard
                      key={team.id}
                      team={team}
                      users={app.state.users}
                      teams={app.state.teams}
                      rank={team.rank}
                    />
                  ))}
                </div>
              ) : (
                <EmptyState
                  title="조건에 맞는 팀이 없습니다."
                  description="검색 조건을 초기화하고 추천 팀을 확인해 보세요."
                  action={<Button type="button" variant="secondary" onClick={() => {
                    updateSearch({ q: "", sido: "", district: "" });
                  }}>검색 초기화</Button>}
                />
              )}
            </section>
          ) : discoverySections.length ? discoverySections.map((section) => (
            <section className="team-discovery-section" key={section.id}>
              <div className="section-title-row">
                <h2>{section.title}</h2>
                <Badge tone="neutral">{section.teams.length}</Badge>
              </div>
              <div className="card-grid">
                {section.teams.map((team) => (
                  <TeamCard
                    key={team.id}
                    team={team}
                    users={app.state.users}
                    teams={app.state.teams}
                    rank={team.rank}
                  />
                ))}
              </div>
            </section>
          )) : (
            <div className="ui-empty-state-compact">추천할 팀이 아직 없습니다.</div>
          )}
        </div>
        {readOnly ? null : <Card className="section-card team-create-panel">
          <div className="section-title-row">
            <div>
              <h2>새 팀 만들기</h2>
            </div>
            <Button
              variant="secondary"
              size="sm"
              className="button-icon section-disclosure-button"
              aria-expanded={teamCreateExpanded}
              aria-controls="team-create-form"
              aria-label={teamCreateExpanded ? "팀 만들기 접기" : "팀 만들기 펼치기"}
              title={teamCreateExpanded ? "팀 만들기 접기" : "팀 만들기 펼치기"}
              disabled={teamCreatePending}
              onClick={() => setTeamCreateExpanded((current) => !current)}
            >
              {teamCreateExpanded ? <ChevronUp size={18} strokeWidth={2.5} /> : <ChevronDown size={18} strokeWidth={2.5} />}
            </Button>
          </div>
          {teamCreateExpanded ? <form id="team-create-form" className="form-stack" onSubmit={submit}>
            <span className={captainLimitReached ? "form-warning" : "form-chip"}>
              팀장 {app.currentUser.name} · 소속 {selectedCaptainTeamCount}/{MAX_TEAM_MEMBERSHIPS}팀
              {captainLimitReached ? " · 소속 팀 한도에 도달했습니다." : " · 생성 후 팀장이 됩니다."}
            </span>
            <label>
              팀 이름 (필수)
              <input
                ref={teamNameInputRef}
                value={draft.name}
                aria-required="true"
                placeholder="팀 이름을 입력해 주세요"
                maxLength={MAX_TEAM_NAME_LENGTH}
                onChange={(event) => update({ name: event.target.value.slice(0, MAX_TEAM_NAME_LENGTH) })}
              />
              <span className="form-chip">
                {teamName.length}/{MAX_TEAM_NAME_LENGTH}자
              </span>
            </label>
            <label>
              활동 지역
              <select value={inferRegionSelection(draft.region).sido} onChange={(event) => {
                const nextSido = event.target.value;
                const nextDistrict = REGION_TREE.find((item) => item.sido === nextSido)?.districts[0] ?? "";
                const nextRegion = `${nextSido} ${nextDistrict}`;
                update({ region: nextRegion });
                setCourtRegion(nextRegion);
              }}>
                {REGION_TREE.map((item) => <option key={item.sido} value={item.sido}>{item.sido}</option>)}
              </select>
            </label>
            <label>
              시군구
              <select value={inferRegionSelection(draft.region).district} onChange={(event) => {
                const nextRegion = `${inferRegionSelection(draft.region).sido} ${event.target.value}`;
                update({ region: nextRegion });
                setCourtRegion(nextRegion);
              }}>
                {(REGION_TREE.find((item) => item.sido === inferRegionSelection(draft.region).sido)?.districts ?? []).map((district) => (
                  <option key={district} value={district}>{district}</option>
                ))}
              </select>
            </label>
            <label>
              주로 이용할 구장 (필수)
              <SearchPicker
                value={courtQuery}
                onChange={setCourtQuery}
                placeholder="구장 이름, 주소, 지역, 해시태그"
                items={visibleCourts}
                remoteSearchType="court"
                getSearchText={getCourtSearchText}
                idleItems={favoriteCourts.length ? favoriteCourts : visibleCourts.slice(0, 10)}
                idleTitle={favoriteCourts.length ? "즐겨찾기 구장" : "추천 구장"}
                showIdleOnFocus
                floating
                closeOnResultClick
                renderItem={renderCourtSearchItem}
              />
              {homeCourtInvalid ? <small>검색 후 목록에서 구장을 눌러 주세요.</small> : <span className="form-chip">{draft.homeCourt}</span>}
            </label>
            <label>
              팀 색상 (선택)
              <input type="color" value={draft.accent} onChange={(event) => update({ accent: event.target.value })} />
            </label>
            <small id="team-create-status" role="status" className={teamCreateError || captainLimitReached ? "form-warning" : undefined}>{teamCreateHint}</small>
            <Button type="submit" aria-describedby="team-create-status" disabled={captainLimitReached || teamNameInvalid || homeCourtInvalid || teamCreatePending}><PlusCircle size={18} /> {teamCreatePending ? "팀 만드는 중" : "팀 만들기"}</Button>
          </form> : null}
        </Card>}
        </div>
      </div>}
    </PageFrame>
  );
}
