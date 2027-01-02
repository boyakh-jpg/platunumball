# RankBall 데이터 저장 모델

## 업로드 이미지 저장 원칙

| 미디어 종류 | canonical storage | 접근 |
| --- | --- | --- |
| 게시판 사진과 DB row 수명주기에 결합된 사용자 첨부 | Supabase Storage | 공개 또는 사용자 권한 기반 |
| 팀 엠블럼·프로필 업로드 등 고조회 이미지 | Cloudflare R2 public bucket | 공용 asset base |
| 구장 등록·운영 증거 | Cloudflare R2 private bucket | 권한 검사 서버 API |

- 미디어 종류별 provider와 bucket은 공용 서버 정책·환경 설정에서 결정한다. 개별 파일이나 화면이 저장소를 선택하지 않는다.
- DB에는 공개 URL이나 바이너리가 아닌 object key와 검증 메타데이터를 저장한다. 이관 중 provider가 혼재할 때만 row에 provider 원본을 추가한다.
- 저장소 이관은 종류 전체의 복사·해시 검증·DB 전환·읽기 검증 뒤 기존 객체를 정리하는 비파괴 순서를 따른다.

## 2026-08-05 회원 탈퇴

- `account_withdrawals`는 Google 계정 식별자의 SHA-256 해시와 7일 차단 만료 시각만 service-role 전용으로 보관한다.
- 탈퇴 프로필은 공유 경기 FK 정합성을 위해 익명 row로 남기되 `withdrawn_at`을 기록하고 `public_profiles`에서 제외한다.
- 개인 요약·아이콘·커뮤니티·즐겨찾기·알림·Discord 전달·팀 소속 데이터는 탈퇴 RPC에서 삭제한다.

## 2026-07-25 대회 심판·지역 승인 원본

| 원본 | 필드 | 역할 |
| --- | --- | --- |
| `tournaments` | `referee_ids` | 대회에 섭외된 심판 ID 목록 |
| `tournaments` | `referee_statuses`, `referee_approvals` | 심판별 초대·승인·거절 상태와 승인자·시각 |
| `tournaments` | `sanction_status` | `pending`, `regional_pending`, `regional_rejected`, `approved`, `community` 결재 상태 |
| `tournaments` | `sanction_reviewed_by`, `sanction_reviewed_at`, `sanction_review_note` | 지역관리자 결재 원본 |
| `tournaments.rules` | `governanceVersion`, `sanctionFactor`, `ratingScale` | 신규 권위 흐름 버전과 공식 1·지역 비승인 0.8 MMR 계수 |
| `matches` | `referee_id` | 해당 대진에 실제 배정된 승인 중립 심판 |

- 심판 최소 인원, 자격·신뢰도, 모든 가능한 대진의 중립 커버리지, 팀장·심판 승인 완료 여부는 service-role 전용 tournament RPC가 원본이다.
- 대진 생성 함수는 승인 상태를 확인한 뒤 승인 중립 심판을 자동 배정한다. 일정 저장은 같은 심판의 같은 날짜·시간 중복을 거부하고 경기 시작 함수는 승인 상태·심판 자격·중립성을 다시 검사한다.
- 기존 대회 row는 필드 기본값을 받지만 `rules.governanceVersion=2`가 없으면 신규 시작 차단을 소급 적용하지 않는다.

## 2026-07-20 프로필 아이콘·팀 엠블럼 확장

| 원본 | 필드 | 역할 |
| --- | --- | --- |
| `profiles` | `avatar_key`, `avatar_source`, `avatar_icon_key`, `avatar_updated_at` | 프로필 아이콘 원본. UI는 `initial`/`discord`/`icon`을 사용하고 기존 업로드 key는 보존 |
| `profiles` | `avatar_color`, `avatar_border_enabled`, `avatar_border_color` | 프로필 기본 글자 배경과 테두리 스타일 |
| `profiles` | `discord_avatar_url` | `avatar_source='discord'`일 때 표시하는 연결 프로필 사진 |
| `teams` | `emblem_key`, `emblem_source` | 팀 사진 object key와 `initial`/`upload` 표시 선택 |
| `teams` | `emblem_uploaded_at`, `emblem_upload_count` | 처음 2회 이후 30일 팀 사진 업로드 제한 원본 |
| `teams` | `emblem_color`, `emblem_border_enabled`, `emblem_border_color` | 팀 기본색과 테두리 스타일 |
| `teams` | `emblem_text_mode`, `emblem_abbreviation`, `emblem_font` | 팀 기본값의 첫 글자/팀명/약칭 기준과 공백 제외 1~4자·최대 2줄 약칭, 글꼴 프리셋 |
| `teams` | `emblem_violation_count`, `emblem_upload_blocked_until`, `emblem_moderated_at`, `emblem_moderation_reason` | 인정 위반 누적, 업로드 제한 종료, 최근 운영 조치 원본 |
| `reports` | `type='team_emblem'`, `payload.emblemKey` | 팀 엠블럼 신고와 접수 당시 object key snapshot |
| R2 | `team-emblems/{teamId}/{sha256-24}.webp` | 팀 직접 업로드 결과 |
| `match_player_competitive_snapshots` | `match_id`, `profile_id`, `side`, `age_group`, `mode_mmr`, `mmr_eligible` | 확정 직전 실제 출전자의 연령군·모드 MMR. 교차 연령·언더독 업적 판정 원본 |
| Vercel/R2 public asset | `/assets/profile-icons/{icon-key}.png` | 활성 340개 검수 프로필 아이콘. `221~225`는 심판 시험 채점 완료 횟수 아이콘이며 DB에는 확장자 없는 key만 저장 |

- `/api/profile/emblem`은 프로필 기본값 스타일, `initial`/`discord` 원본 전환, 검수된 `icon` 선택만 허용한다. 직접 사진 업로드는 거부한다.
- `rankball_select_profile_icon()`은 서버 allowlist와 `profile_icon_unlocks`를 모두 통과한 icon key만 저장한다. 기본 지급 5개는 가입 시 해금 row를 만들고, 나머지는 업적 달성 뒤 해금 row가 있어야 한다.
- `221~225`는 `referee_exam_attempts`에서 `passed` 또는 `failed`로 채점이 끝나고 `finished_at`이 저장된 본인 시험만 세어 1·3·5·10·20회에 해금한다. 시작만 한 시험은 세지 않는다.
- `rankball_match_finalize_locked()`은 MMR 계산 전 실제 출전자 snapshot을 저장한다. 기존 확정 경기는 경기 날짜 기준 연령군만 소급하며 과거 MMR 언더독 기록은 추정하지 않는다.
- `rankball_update_team_emblem()`은 팀 row와 팀장 권한을 검사하고 이미지 업로드 횟수·30일 제한을 처리한다.
- `rankball_update_team_emblem_source()`는 팀장 권한으로 표시 원본만 바꾸며 저장된 object key를 보존한다.
- `rankball_update_team_emblem_design()`은 팀장 권한으로 색상·테두리·팀명/약칭·글꼴을 함께 바꾸며 이미지 업로드 횟수를 변경하지 않는다.
- `rankball_moderate_team_emblem_guarded()`는 report와 team row를 lock하고 신고 snapshot key를 확인한 뒤 `rankball_moderate_team_emblem()`의 기본값 전환, 누적 제한, audit, 알림을 같은 transaction으로 처리한다. R2 삭제는 DB 커밋 뒤 server action이 수행한다.
- `public_profiles`에는 공개 표시에 필요한 프로필 아이콘 필드와 Discord 이미지 URL만 노출한다. Discord 사용자 ID와 전체 연결 payload는 계속 제외한다.

## 2026-06-30 profile match summary

- `profile_match_summaries`는 확정 경기 기준 선수 누적 통계 캐시다.
- key는 `profile_id` 1 row다. 저장 값은 경기 수, 승/패/무, 기본 박스스코어 합계, 마지막 경기 참조다.
- 갱신 경로는 DB trigger다:
  - `matches` status/confirmed/score 변경
  - `match_results` 변경
  - `match_players` 변경
  - `player_match_stats` 변경
- trigger는 확정 경기일 때만 summary를 재집계한다. page load, 검색, 목록 응답에서 전체 match scan을 하지 않는다.
- `/api/profile/me`는 현재 사용자 summary만 읽는다. 다른 프로필, 팀, 심판 summary는 별도 설계 후 추가한다.

## 현재 전환 원칙

- Supabase가 설정된 환경에서는 `mockData` / `localStorage`를 앱 데이터 원천으로 쓰지 않는다.
- `src/lib/mockData.js`는 비-Supabase 개발과 seed 생성용으로만 남긴다.
- 프론트 `repository.js`는 `mockData.js`를 정적으로 import하지 않는다. `useAppData`는 개발 빌드의 비-Supabase local/demo 모드에서만 demo state를 동적으로 로드한다.
- 원격 로드 실패 시 데모 state로 fallback하지 않고 빈 원격 shell state를 유지한다.
- 실제 프로필 생성/수정은 `POST /api/profile/upsert` service-role server action을 통과한다.
- `POST /api/profile/upsert`는 일반 프로필 저장에서 `trust_score`, `ratings`, `streak` 클라이언트 변경을 무시하고 DB 기존값 또는 기본값만 유지한다.
- Supabase 환경의 모집·경기·토너먼트 mutation은 operation-only server action과 authoritative DB RPC로 커밋한다. 브라우저 snapshot은 저장 원본으로 받지 않는다.

## 지금 적용한 최소 보안 패치

- legacy `rankball_state` 테이블은 production DB에 없고 런타임에서도 사용하지 않는다.
- `tournaments`는 public read만 유지한다. public insert/update 정책은 제거한다.
- `tournament_teams`는 public read만 유지한다. public insert/update 정책은 제거한다.
- `recruiting_applications` read는 authenticated related-user로 제한한다:
  - 신청자 `player_id`
  - 신청 row의 `player_ids`에 포함된 유저
  - 방장 `recruiting_posts.player_id`
  - 방 row의 `recruiting_posts.player_ids`에 포함된 유저
  - 방 row의 `room_state.ownerId`, `room_state.invitations` 관련 유저, `referee_id`
- `recruiting_posts` raw table read는 anon/public 전체 공개가 아니다. authenticated 현재 프로필이 `player_id`, `player_ids`, `room_state.ownerId`, `room_state.invitations`, `referee_id` 중 하나와 관련될 때만 허용한다.

## Production migration baseline (historical)

- Discord 연동은 로그인 수단이 아니라 프로필 부가 연동으로 둔다.
- 프로필에는 `discordConnection`을 저장한다. normalized Supabase에서는 `profiles.discord_connection` JSONB와 unique용 `profiles.discord_user_id`에 보존한다.
- 알림은 앱 내부 `notifications`를 원본으로 두고, Discord DM은 `discordNotificationDeliveries` 같은 발송 큐에서 서버 Bot이 처리한다.
- Discord DM 큐에는 `webPath`, `webUrl`, `actions`를 저장한다. `actions.customId`는 `rankball:invite:{accept|decline}:{postId}:{invitationId}` 형식이다.
- 백엔드는 `POST /api/discord/interactions`에서 Discord signature를 검증하고, 초대 수락/거절 버튼 요청을 같은 초대 서버 액션으로 연결한다.
- `/api/auth/discord/start`와 `/api/auth/discord/callback`은 Discord OAuth `identify` 결과를 프론트로 돌려보내고, 프론트가 OAuth state에 기록된 profile state의 `discordConnection`에 저장한다.
- 같은 `discord_user_id`는 프로필 하나에만 연결한다. 중복이 있으면 앱 로직은 새 연동을 거절하고, DB는 중복 정리 후 unique index로 막는다.
- 프로필 저장 서버 액션도 `discord_user_id` 중복을 다시 확인한다. `discordConnection: null`은 명시적 연결 해제로 처리한다.
- OAuth 승인 직후 원격 state가 늦게 hydrate되더라도 로컬에 이미 붙은 `discordConnection`은 원격 저장 전까지 보존한다. 단, 원격 state에 같은 Discord ID가 다른 프로필에 이미 연결돼 있으면 보존하지 않는다.
- Bot DM 발송은 브라우저 localStorage 큐를 직접 신뢰하지 않는다. 배포용으로는 서버가 DB의 미발송 `discordNotificationDeliveries`를 읽고 성공/실패 상태를 커밋해야 한다.
- 홈의 해야 할 일은 별도 로직을 중복하지 말고 `notifications` 중 `actionRequired` 성격의 항목을 요약하는 방향으로 통합한다.
- 방 채팅과 Discord 채팅 양방향 연동은 `room_discord_links` 매핑과 `room_chat_messages.external_message_id` 중복 방지 키를 사용한다. 웹 채팅은 서버가 Discord REST로 전송하고, Discord 채팅은 `scripts/discord-room-chat-bridge.mjs`가 Gateway 이벤트를 받아 인증된 `/api/discord/room-chat` bridge로 넣는다. Discord thread 메시지는 Gateway `channel_id`가 thread id로 들어와도 `room_discord_links` 기준 parent channel/thread id로 정규화해 저장한다.

- 심판 시험 문제 추첨, 채점, 주 1회 응시 제한은 서버 함수/DB 정책으로 이동. 클라이언트 번들에는 정답 bank를 두지 않는다.

- 소유권 기준을 Supabase Auth ID로 이전:
  - `profiles.auth_user_id = auth.users.id`
  - `profiles.auth_user_id`는 unique이며 Google/Supabase 계정 하나는 프로필 하나에만 연결한다.
  - `profiles.hashtag`는 unique이며 `handle_locked_at` 이후 수정하지 않는다.
  - `profiles.birth_year`는 `birth_year_locked_at` 이후 수정하지 않는다.
  - `profiles.name_updated_at`으로 닉네임 월 1회 변경 제한을 건다.
  - match participants, recruiting posts, applications, notifications, favorites, reports는 `auth.users.id` 기준으로 연결
- public write 정책을 owner/captain/referee/recorder 정책으로 교체.
- 현재 app-state 동기화 방식을 normalized table read와 좁은 write로 분리.
- service-role 전용 bulk import/export 경로와 browser client write 경로 분리.
- RLS 테스트 추가:
  - 관련 없는 유저는 application을 읽을 수 없음
  - 방장은 자기 방 application을 읽을 수 있음
  - 신청자는 자기 application을 읽을 수 있음
  - public은 tournament를 insert/update 할 수 없음
  - legacy `rankball_state`는 앱 경로에서 쓰지 않으며 production DB에도 존재하지 않음
- 공개 demo login은 `VITE_DEMO_LOGIN=true`여도 localhost 비프로덕션 런타임에서만 허용한다. 배포 환경의 설정 전환은 현재 JWT와 서버 관리자 레벨 또는 정확한 테스트 Auth identity를 다시 검증한다.

## 2026-06-24 구장 등록 배포 TODO

- Naver Maps JavaScript Client ID는 frontend public env로만 둔다: `VITE_NAVER_MAP_CLIENT_ID`.
- Naver Client Secret은 browser bundle에 넣지 않는다.
- `court_requests` server action은 제출 직전에 신뢰도, 정지 상태, 승인/대기 중복, 핀 역지오코딩 주소와 좌표 존재를 다시 검사한다. 새 `pending` 요청은 `lat/lng`가 없으면 DB constraint에서 거부한다.
- `court_requests.public_access`와 `approved_courts.public_access`는 이용 방식과 분리된 `public`, `private`, `unknown` enum이다. 신청 원문인 `court_requests.payload.publicAccess`는 유지하지만 승인 구장은 관계형 `public_access`만 원본으로 쓴다.
- 승인된 구장은 정규화한 `road_address`, `jibun_address`, `address_text`, `zonecode` 기준 unique constraint 또는 unique index로 중복을 막는다.
- 허위 구장 신고 접수는 report 생성, 요청의 `reported` 전환, 판정 전 무차감 알림을 하나의 transaction으로 커밋한다. 관리자 인정 transaction에서만 요청별 1회 신뢰도 차감과 `rejected` 전환을 적용한다.

- 공공 구장 대량 등록 RPC만 함수 범위 `statement_timeout=60s`를 사용한다. 일반 앱 쿼리와 역할·DB 전역 timeout은 바꾸지 않는다.
- 신규 `public_import` 구장은 연결된 모집글·경기가 없으므로 `approved_courts` INSERT의 빈 feed dependency refresh만 생략한다. 이후 UPDATE·DELETE 갱신은 그대로 실행한다.
- 서비스 역할 전용 `rankball_import_public_courts_fast()`는 내부 RPC 전수 검증이 끝난 같은 transaction에서만 identity·legacy sync 트리거의 중복 재검사를 생략한다. 일반 구장신청·승인과 기본 import RPC는 기존 트리거를 그대로 탄다.

## 2026-06-24 normalized persistence tables

- `matches`에 출석, 심판 미출석, 이의 draft, 후보/사후 기록 필드를 저장할 수 있는 컬럼을 추가했다.
- `notifications`, `reports`, `court_requests`, `approved_courts`, `referee_requests`, `referee_exam_attempts`, `admin_appointments`, `referee_appointments`, `admin_audit_log`, `admin_disciplinary_actions`, `discord_notification_deliveries` 테이블을 배포용 정규 테이블로 추가했다.
- 신청·알림·신고처럼 원문/이벤트 snapshot이 필요한 일부 테이블만 `payload` JSONB를 함께 저장한다. `approved_courts`의 화면 데이터는 관계형 칼럼이 원본이다.
- `repository.js`는 선택 테이블이 없거나 RLS로 막혀도 전체 원격 로드를 실패시키지 않는다.
- 선택 테이블 write도 core profile/team/match 저장을 망가뜨리지 않게 optional write로 둔다.
- 이 작업은 서버 권한화 완료가 아니다. 관리자 처리, 구장 승인, 허위 구장 신고, Discord DM 발송은 아직 server action/transaction/service role 경로가 필요하다.

## 2026-06-26 dedicated server action write

- `reports_self_read` RLS는 신고자, 대상자, `reported_user_ids` 포함 사용자만 본인 관련 신고 row를 읽게 한다. 전체 신고 큐는 관리자 정책 또는 server action 경로만 사용한다.

- Supabase 설정 환경이면 browser가 전체 app state를 자동 저장하지 않는다.
- `/api/supabase/bridge`, `VITE_ENABLE_SERVER_BRIDGE_WRITE`, `VITE_ENABLE_BULK_REMOTE_WRITE` 경로는 제거했다.
- 신고 생성은 `POST /api/reports/submit`, 구장요청 신고는 `POST /api/court-requests/report`만 사용한다.
- `reports`, `court_requests`, `approved_courts`, `court_reviews`, `matches`, 경기 하위 테이블, `recruiting_posts`, `recruiting_applications`는 browser role의 insert/update/delete/truncate/trigger/reference grant와 browser write policy를 두지 않는다. 브라우저는 scoped RLS `select`만 사용하고 write는 server action/RPC만 사용한다.
- 심판 시험/요청은 `POST /api/referee/sync`만 사용한다.
- Discord DM 발송 큐는 `POST /api/discord/sync-deliveries`가 현재 프로필의 `discord_user_id` 기준으로만 저장한다.
- `court_requests` write는 `POST /api/court-requests/submit`, `approve`, `report` server action으로 처리한다.
- `approved_courts`, 관리자 임명, 심판 임명, audit log, 징계 row는 전용 server action/RPC만 사용한다.
- 서버 API에는 `SUPABASE_SERVICE_ROLE_KEY`가 필요하다. 프론트 env에 넣으면 안 된다.
- 최초 최고관리자도 DB의 유효한 `status='active'` `admin_appointments`로만 지정한다. 서버 env, 이메일, frontend seed는 관리자 권한 근거가 아니다.
- Supabase 설정 환경이면 구장 등록요청 제출/신고/승인은 local state 갱신과 함께 서버 transaction API도 호출한다. 끄려면 `VITE_ENABLE_SERVER_ACTIONS=false`를 명시한다.
- `POST /api/court-requests/approve`는 `rankball_approve_court_request()` RPC로 승인 구장 생성, 요청 상태 변경, audit log, 알림을 한 transaction으로 처리한다.
- `POST /api/court-requests/report`는 `rankball_report_court_request()` RPC로 신고 생성, 요청의 `reported` 전환, 판정 전 무차감 알림을 한 transaction으로 처리한다. 신뢰도 차감은 관리자 신고 인정 시 reports 상태 전환 trigger가 처리한다.
- `POST /api/court-requests/submit`은 `rankball_submit_court_request()` RPC로 구장 등록요청 제출 직전 신뢰도와 승인/대기 중복을 서버에서 다시 검사한다.
- 일반 관리자 신고 처리, 임명/징계 처리, Discord DM worker API, Discord 초대 버튼 interaction은 분리된 server action이다.

## 2026-06-25 Supabase-only frontend bootstrap

- `loadState({ includeDemo: false })`는 localStorage를 읽지 않고 빈 Supabase shell state를 만든다.
- `normalizeState(..., { includeDemo: false })`는 `initialState`의 유저, 팀, 경기, 모집방, 신고, 즐겨찾기를 병합하지 않는다.
- Supabase hydration은 `loadRemoteState(authUserId, authEmail)`로 현재 auth profile을 우선 선택한다.
- 현재 auth profile이 아직 없으면 `createProfileShell()`로 `/app/signup`이 깨지지 않게 하고, 저장 시 `POST /api/profile/upsert`가 실제 `profiles.auth_user_id` row를 만든다.
- Supabase 모드에서는 `rankball_state` localStorage 저장을 하지 않는다.
- 프로필 저장 실패는 로컬 optimistic profile 상태를 되돌려 `/app/signup`에서 다시 수정 가능하게 한다.

## DB 정리 기준

- `recruiting_posts`는 모집방 원본이다. `room_state`는 초대, 파티장, 슬롯 포지션 같은 방 내부 상태 snapshot으로만 둔다.
- `recruiting_applications`는 모집방 참여자 원본이다. 참여/포지션 유지 여부는 이 테이블과 `recruiting_posts.room_state.slotPositions`를 함께 본다.
- `matches`는 확정 경기 본체와 빠른 카드 표시용 snapshot을 같이 가진다.
- `match_record_archives`는 확정 경기의 service-only JSON snapshot이고, `match_record_participants`와 `match_record_teams`는 개인·팀 5년 목록용 fact index다. 향후 검증된 원본 정리 뒤에도 기록이 남도록 archive의 `match_id`는 `matches` FK로 묶지 않는다. core row trigger는 `match_record_refresh_queue`에 경기당 1건만 넣고 transaction 종료 시 archive를 한 번 갱신한다.
- `match_players`, `match_results`, `player_match_stats`, `match_player_competitive_snapshots`는 프로필 요약·업적·구장 지표·대회 감사가 archive-aware가 되기 전까지 삭제하지 않는다. 6개월 초과 기록도 이번 1단계에서는 원본을 유지한다.
- FK처럼 쓰는 text 컬럼은 빈 문자열을 저장하지 않는다. 없으면 `null`이다.
- `profileBindings` localStorage는 Supabase 모드의 프로필 선택 기준으로 쓰지 않는다. 실제 기준은 `profiles.auth_user_id`다.
- 테스트 시나리오 데이터는 프론트가 직접 읽지 않고 `npm run seed:supabase`로 normalized Supabase tables에 넣는다.
- `seed:supabase`는 `SUPABASE_SERVICE_ROLE_KEY`와 `SUPABASE_URL` 또는 `VITE_SUPABASE_URL`이 필요하다.
- 테스트 계정 쓰기는 Supabase Auth bearer token을 서버가 `profiles.auth_user_id`로 매핑할 때만 허용한다.
- `profiles.test_login_id`는 seed/login handle이며 소유권 검증에 쓰지 않는다.
- 프로필 저장은 가입 필수 경로라 `VITE_ENABLE_SERVER_ACTIONS`가 꺼져도 `/api/profile/upsert`를 시도하고, 실패하면 화면에 오류를 보여준다.

## 2026-06-25 Vercel Hobby API consolidation

- Hobby serverless function 한도를 피하기 위해 실제 Vercel API route는 `api/index.js` 하나로 둔다.
- 기존 API handler 파일들은 `server/api/` 아래로 이동하고 `api/index.js`가 path 기준으로 dispatch한다.
- `vercel.json`은 `/api/:path*`를 `/api?path=:path*`로 먼저 rewrite하고, 그 다음 SPA fallback을 `/index.html`로 보낸다.

## 2026-06-24 admin server actions

- `POST /api/admin/review-action`은 `rankball_commit_admin_review_action()` RPC로 신고 상태 변경, audit log, 징계 row, 신고자/대상자 알림을 한 transaction으로 처리한다.
- `POST /api/admin/appointment-action`은 `rankball_commit_admin_appointment_action()` RPC로 관리자/심판 임명과 회수, audit log, 대상자 알림을 한 transaction으로 처리한다.
- `POST /api/admin/disciplinary-action`은 `rankball_commit_admin_disciplinary_action()` RPC로 직접 징계, audit log, 대상자 알림을 한 transaction으로 처리한다.
- 브라우저는 `admin_audit_log`, `admin_disciplinary_actions`, `admin_appointments`, `referee_appointments`를 직접 insert/update/delete 하지 않는다.
- 해당 admin 테이블들은 browser role의 direct table 권한을 모두 제거한다. RLS의 관리자 read policy는 방어 계층으로 유지하되 실제 UI 조회는 검증된 server action만 사용한다.
- 관리자 server action은 bearer를 `auth.getUser()`로 검증한 뒤 `profiles.auth_user_id`와 유효한 `admin_appointments`를 매 요청 확인한다. 클라이언트가 보낸 관리자 ID·level은 권한 판정에 쓰지 않는다.
- `rankball.auth.profileCache.v2`는 현재 인증 사용자 한 명의 공개 프로필 필드와 theme만 저장하고 기존 v1 캐시는 삭제한다.
- Supabase 운영 부팅 시 과거 로컬 데모 상태 `rankball.mvp.state.v3`와 데모 프로필 바인딩 `rankball.auth.profile.v1`도 삭제한다.
- Supabase 설정 환경에서 관리자 UI는 local state를 먼저 갱신하고 같은 draft를 server action에 전달한다. 배포 전에는 server action 성공 결과 기준으로 재조회/동기화해야 한다.
- Supabase 설정 환경의 프론트 bootstrap에서는 `localStorage/mockData` 앱 데이터 fallback을 제거했다. 방/경기 reducer의 authoritative RPC 이전은 2026-07-13 operation boundary에서 완료됐다.

## 관리자 운영 현황 조회

- `POST /api/admin/dashboard`는 검증된 관리자 level 50 이상만 사용할 수 있는 서버 조회 경로다. `rankball_admin_dashboard()` 집계 RPC는 `service_role`에만 실행 권한을 부여하고 `public`, `anon`, `authenticated` 실행 권한을 제거한다. 서버는 검증한 현재 프로필을 전달하며 RPC도 DB의 유효한 관리자 권한을 다시 검증한다. 기존 level 30 이상 신고 현황·검토 조회 권한은 유지한다.
- 집계 원본은 `profiles`, `teams`, `matches`, `tournaments`, `tournament_teams`다. 회원·비삭제 팀(`deleted_at is null`)·경기·대회의 전체 수와 각 `created_at` 기준 한국 시간(`Asia/Seoul`) 오늘 신규 수를 정확히 계산한다. 사용자 관련 목록, 클라이언트 상태, 제한된 표본의 길이로 전체 수를 계산하지 않는다.
- 요청 body는 `{ kind, search, status, limit, offset }`이다. `kind`는 `members`, `teams`, `matches`, `tournaments` 중 하나이며 기본값은 `tournaments`다. `status`는 `all`, `active`, `completed` 중 하나이며 기본값은 `all`이다. 회원·팀 목록은 `all`로 제한한다. 선택 종류의 검색·상태 필터 적용 후 전체 일치 수와 현재 페이지를 반환하며 기본 30건·최대 60건, `offset` 0~10,000으로 제한한다. 상단 전체 통계는 목록 검색·필터·페이지와 독립적이다.
- 회원 목록은 `id`, 표시 이름, 해시태그, 지역, 생성 시각 등 목록에 필요한 최소 projection만 반환한다. 이메일, 전화번호, 인증 제공자 식별자, 개인 설정, 채팅·신고 원문이나 전체 프로필 row를 반환하지 않는다. 팀·경기·대회도 제목·상태·일정·집계값·상세 이동에 필요한 필드만 반환한다.
- 경기 진행 중은 `started_at is not null`, `ended_at is null`이며 `status`가 `approval`, `disputed`, `confirmed`, `cancelled`, `canceled`, `void`, `voided`, `closed`가 아닌 canonical `live` 단계로 집계한다. `live`는 저장 상태가 아니며 목록의 `status`는 저장값을 유지한다. `status='confirmed'`인 결과 확정과 취소·무효를 구분하고 종료·확정 시각만으로 확정을 추정하지 않는다. 대회 상태는 `tournaments.status` 원본을 사용하고, 대회별 참가·승인팀은 `tournament_teams`의 승인 상태를 따르며 거절한 팀은 참가팀 수에서 제외한다.
- 대회 경기 집계는 `matches.tournament_id`가 원본이다. `tournaments.match_ids`나 현재 브라우저 목록만으로 집계하지 않는다. 생성 경기, 결과 확정 경기, 취소·무효 경기 수를 각각 반환하며, 후속 라운드가 순차 생성되므로 현재 생성 경기 대비 확정 경기 비율을 전체 대회 진행률(%)로 표시하지 않는다.

## 2026-07-21 admin user operations

- `POST /api/admin/user-operations`의 `load`는 `rankball_admin_user_operations()` RPC 한 번으로 최근 30일 사용자 활동, 신고, 제재, 검토 신호를 집계하고 검색·위험 신호 필터·30건 페이지네이션을 적용한다.
- 집계 원본은 `profiles`, `profile_match_summaries`, `match_players`, `matches`, `recruiting_posts`, `room_chat_messages`, `reports`, `admin_disciplinary_actions`, `admin_audit_log`다. 원본 전체 row는 브라우저로 내려보내지 않는다.
- `commit`은 `rankball_commit_admin_manual_user_action()`에서 관리자 level 50, 대상 프로필, 자기 조치 금지, 동급 이상 관리자 보호, 허용 액션·기간·문자 길이를 다시 검사한다.
- 수동 경고는 `admin_audit_log.type='manual_user_warning'`과 `notifications.type='admin_warning'`을 같은 transaction에 저장한다. 공개방/전체 제재는 여기에 `admin_disciplinary_actions`를 함께 저장한다.
- 두 RPC는 `service_role`만 execute할 수 있고 `anon`, `authenticated`, `public` 실행 권한은 제거한다.

## 2026-06-24 Discord DM worker

- `POST /api/discord/dm-worker` 또는 `GET /api/discord/dm-worker`는 `discord_notification_deliveries.status=queued`, `sent_at is null`, `send_at <= now()` row를 `sending`으로 claim한 뒤 Discord Bot DM을 발송한다.
- 성공하면 delivery row를 `sent`로 커밋하고 `sent_at`과 Discord message/channel ID를 남긴다. 실패하면 `queued`로 되돌리고 `last_error`를 남겨 다음 worker 호출에서 재시도한다.
- worker 호출은 `Authorization: Bearer <CRON_SECRET>`가 일치할 때만 허용한다.
- 필요한 env는 `DISCORD_BOT_TOKEN`이다. 값은 가능하면 `Bot ` prefix 없이 순수 Bot token만 넣는다.
- Vercel Hobby Cron은 알림 worker에 쓰지 않는다. Supabase Cron이 Vault의 `rankball_app_base_url`, `rankball_cron_secret`을 사용해 1분마다 `/api/discord/dm-worker`를 호출한다. 외부 `cron-job.org`는 사용하지 않는다.
- Push worker도 같은 Vault secret을 사용하는 별도 Supabase Cron이 1분마다 `/api/notifications/push-worker`를 호출한다. Vercel Cron과 외부 `cron-job.org`는 사용하지 않는다.
- Discord interaction 버튼 수락/거절 처리는 `/api/discord/interactions`가 담당한다. 방 채팅 동기화는 `room_discord_links`와 `/api/discord/room-chat` bridge를 사용한다.
- 수동 테스트 DM은 `/api/discord/dm-worker` `POST`에서만 Discord username을 받을 수 있다. 서버는 봇이 들어간 Discord 서버 멤버 검색으로 숫자 `discord_user_id`를 찾은 뒤 발송한다. 자동 발송 큐와 프로필 저장 원본은 계속 숫자 `discord_user_id`다. username 테스트에는 봇이 같은 서버에 있어야 하고 Discord Bot의 Server Members Intent가 필요할 수 있다.
- `/api/discord/dm-worker` `POST`에 `botCheck: true`를 보내면 Bot token 설정, 봇 계정, 참여 서버 수를 토큰 노출 없이 점검한다.
- Match server action은 앱 웹 알림을 원본으로 시작 1시간 전 참가자·심판 안내, 시작 20분·10분 전 미출석 선수 QR 안내, 시작 10분 전 현재 방관리자 출석 현황, 경기 종료, 설정된 이의신청 마감 5분 전 안내를 만든다. Discord 연결·수신 설정을 통과한 대상에게만 같은 알림 ID의 delivery row를 추가하며 경기 전 delivery는 예약시각에서 90초 이상 늦으면 취소한다. worker는 발송 직전 현재 Discord 연결 ID도 다시 확인해 연결 해제·변경 뒤 예전 ID로 보내지 않는다. 이의신청 안내 시각은 10분·15분·20분 창에 맞춰 종료 5분·10분·15분 뒤로 계산한다.
- 일정·실제 참여 명단·방관리자가 바뀌면 미발송 경기 전 웹 알림과 Discord delivery를 현재 대상자 기준으로 재생성한다. 전원 출석 시 방관리자 웹 알림은 고유 ID로 한 번만 만들고, 경기 시작·취소·무효 시 남은 경기 전 예약 row를 정리한다.
- 같은 경기 안내는 Discord 연결 여부와 무관하게 `notifications` row도 만든다. 홈은 `payload.sendAt`이 지난 unread 알림만 별도 `알림` 카드에 보여주고, 서버가 만든 예약 알림은 `skipDiscordSync`로 클라이언트 중복 Discord delivery 생성을 막는다.
- 경기 종료, 점수 제출, 이의신청, 승인 처리, 이의 판정이 일어나면 미발송 시작 전 리마인더, 방관리자 안내, 경기 종료 점수 입력 안내, 설정된 마감 5분 전 이의신청 안내 row는 삭제한다.
- 경기 취소 또는 무효 처리 시 해당 경기의 미발송 Discord delivery row를 삭제한다.
- 경기 리마인더 stale 삭제는 현재 snapshot에 참가자/방관리자 대상자가 없어도 먼저 실행한다. 대상자 없음은 새 row 생성을 막는 조건이지 기존 예약 row 삭제를 막는 조건이 아니다.
- Recruiting server action은 방 생성 자체로 알림을 만들지 않는다. 수동·자동 취소는 참가자별 `방 취소` 웹 알림을 원본으로 만들고, Discord 연동·수신 설정이 켜진 참가자에게 delivery row도 만든다.

## 2026-06-24 RLS hardening

- `tournaments`, `tournament_teams`의 anon read는 `visibility='public'`만 허용한다.
- 비공개 tournament read는 생성자, 참가 팀 멤버, 승인자, 관리자만 허용한다.
- `profiles.auth_user_id`는 `uuid references auth.users(id)`로 강제하며 중복, non-uuid, orphan 값이 있으면 migration을 실패시킨다.
- 클라이언트는 `profiles.auth_user_id`를 insert/update 할 수 없다. 서버/service-role만 설정한다.
- `notifications` 직접 update는 막고 `rankball_mark_notification_read()` RPC로 `read_at`만 바꾼다.
- `reports`는 브라우저 직접 insert를 허용하지 않고 `POST /api/reports/submit` service-role 경로만 사용한다. 읽기는 신고자/대상자 self-read와 관리자 read policy만 허용한다.
- `referee_requests` 소유자 컬럼은 `requested_by`다.
- 관리자/심판 임명, audit, 징계, 승인 구장 write는 client 정책을 만들지 않는다. server/service-role만 처리한다.
- `approved_courts`는 authenticated read만 허용한다. 목록·검색·즐겨찾기는 payload를 select하지 않고 관계형 칼럼만 읽는다.
- `affiliations`, `seasons` public read는 public-safe 데이터만 넣는 전제다.

## 2026-06-25 recruiting server sync

- `POST /api/recruiting/sync-post`를 추가했다.
- 생성/참여/초대/초대 수락/거절/READY/배치/파티/채팅/방닫기 후 `operation` payload가 있으면 서버가 현재 DB 상태를 로드하고 중앙 reducer를 다시 실행한 결과를 upsert한다.
- 서버는 Supabase bearer를 검증하고 `profiles.auth_user_id`에 매핑된 `profileId`가 방장, 참여자, 초대 발신자, 초대 대상자 중 하나인지 확인한다.
- 서버는 `recruiting_posts`, `recruiting_applications`, 관련 `notifications`를 갱신한다.
- `recruiting_posts` 저장/로드 매핑에 `title`, `visibility`, `rules`, `official`, `preRegistered`, 구장예약, 연령 제한, `sourceTeamId/sourceEntryId`를 보존한다.
- operation을 지원하지 않는 legacy 경로는 기존 snapshot 검증/upsert fallback만 허용한다.
- 모집방 확정은 recruiting server action이 `recruiting_posts`와 생성된 `matches`를 같은 요청 안에서 저장한다.
- 이 당시 단계는 전체 state 저장 브리지 제거 이후의 전용 server action sync였다. 이후 모집 reducer, transaction lock, 확정 저장은 authoritative DB RPC로 이전됐다.

## 2026-06-25 match server sync

- `POST /api/matches/sync-match`를 추가했다.
- 경기 생성, 동의, 출석, 심판 미출석, 경기 시작/종료, 기록 제출, 승인, 이의, 룰/슬롯 수정 후 `operation` payload가 있으면 서버가 현재 DB 상태를 로드하고 중앙 reducer를 다시 실행한 결과를 upsert한다.
- 서버는 Supabase bearer를 검증하고 현재 `profileId`가 경기 참가자, 심판, 기존 생성자 중 하나인지 확인한다.
- 서버는 `matches`, `match_players`, `match_results`, `player_match_stats`, `match_agreements`, `match_approvals`, `match_disputes`, 관련 `notifications`를 갱신한다.
- operation을 지원하지 않는 legacy 경로는 기존 snapshot 검증/upsert fallback만 허용한다.
- 이 당시 단계는 전체 state 저장 브리지 제거 이후의 전용 server action sync였다. 이후 경기 reducer, transaction lock, MMR commit은 authoritative DB RPC로 이전됐다.

## 2026-06-26 match rating commit RPC

- `approveMatch`가 양쪽 승인으로 `confirmed`가 되면 서버 reducer가 변경된 profile/team 경쟁 수치만 `ratingCommit` payload로 만든다.
- `POST /api/matches/sync-match`는 `rankball_commit_match_rating()` RPC를 호출해 match row를 `for update`로 잠근 뒤 `profiles.ratings/trust_score/streak`, `teams.mmr/wins/losses`, `matches.rating_result/team_rating_result/confirmed_at`을 한 transaction으로 커밋한다.
- 이미 `matches.rating_result`가 있으면 RPC는 `alreadyCommitted=true`로 반환하고 MMR을 다시 적용하지 않는다.
- MMR 커밋 후 서버 응답은 영향받은 `profiles`/`teams`를 DB에서 다시 읽어 `state.users`/`state.teams`로 내려주며, 프론트는 reducer 추정값이 아니라 DB 권위값을 즉시 병합한다.
- 따봉/심판 미출석처럼 MMR 확정과 분리된 신뢰도 변경은 `rankball_apply_profile_trust_deltas()`가 `profiles.trust_score`만 0~100으로 커밋한다.
- `npm run simulate:backend -- --full` includes `ranked_mmr_commit_1v1`, which verifies `ratingCommitted=true`, returned DB profile state, and cleanup restoration of test profile rating snapshots.
- 이 당시에는 경기 생성/기록 제출/출석/이의/룰 수정이 기존 server action 저장 경로를 썼다. 현재 production mutation은 operation-only locked DB RPC가 원본이다.

## 2026-06-25 report submit server action

- `POST /api/reports/submit`을 추가했다.
- 경기 신고 생성 후 새 `report`와 신고 접수 `notifications`를 서버에 저장한다.
- 서버는 Supabase bearer를 검증하고 신고자 `user_id`를 현재 `profileId`로 강제한다.
- `match` 신고는 경기 참가자/후보/출전 이력/방장/심판만 가능하고 7일 신고 기한을 서버에서도 확인한다.
- `player` 신고는 사용자가 선택한 `sourceMatchId`의 공동 참가 여부와 7일 신고 기한을 서버에서 확인하고 자기신고를 금지한다.
- 신고 `created_at`은 클라이언트 값이 아니라 서버 접수 시각으로 고정한다.
- 신고 사유는 서버에서 최대 500자로 제한한다.
- `court_request` 신고는 중복 신고, 신뢰도 차감, 상태 변경이 묶인 기존 `POST /api/court-requests/report`만 사용한다.
- 아직 신고 생성만 server action화한 단계다. 신고 판정/징계/피드백은 기존 관리자 RPC가 처리한다.

## 2026-07-25 시뮬레이션 산출물 정리

- 자동 시뮬레이션 종료는 현재 실행이 추적한 `sim_m_*` 경기와 현재 DB에서 추적 `sim_trn_*` 대회에 연결된 경기·대회 ID만 `rankball_cleanup_simulation_artifacts_exact()`로 정리한다. DB에 없는 일반 경기 ID는 정리 대상으로 인정하지 않는다.
- 경기 ID는 한 호출당 10개로 제한하고, `sim_m_*`, `sim_q_*` 모집방 연계 경기, `sim_trn_*` 대회 경기만 삭제할 수 있다.
- 파생 갱신은 삭제 트랜잭션에서 잠시 억제하고 영향 선수·코트만 배치 종료 후 한 번씩 재계산한다.
- 전체 `sim_*` 광역 정리는 자동 종료 경로에서 사용하지 않고 운영자가 잔여물을 감사한 뒤 수행하는 복구 도구로만 남긴다.

## 2026-06-25 team sync server action

- `POST /api/teams/sync-team`을 추가했다.
- 팀 생성, 삭제, 팀원 추가, 역할 변경, 팀원 제거 후 `teams`, `team_members`, 관련 `notifications`를 서버에 저장한다.
- 서버는 Supabase bearer를 검증하고 기존 팀은 현재 `profileId`가 주장일 때만 변경한다.
- 새 팀은 현재 `profileId`가 주장 멤버로 포함된 경우만 생성한다.
- 서버는 팀명 14자 제한, 멤버 프로필 존재 여부, 1인 3팀 제한을 다시 검사한다.
- 삭제는 `deleted_at` soft delete로 처리하고 `team_members`, 팀 즐겨찾기, 해당 팀 모집방 상태를 함께 정리한다.
- 아직 완전한 team authority engine은 아니다. 클라이언트 reducer 결과를 서버에 커밋하는 과도기 브리지다.

## 2026-06-25 tournament sync server action

- `POST /api/tournaments/sync-tournament`를 추가했다.
- 토너먼트/리그 생성과 팀 승인 후 `tournaments`, `tournament_teams`, 관련 `notifications`를 서버에 저장한다.
- 서버는 생성자는 전체 sync를 허용하고, 팀장은 `action=approveTeam`으로 자기 팀 승인 sync만 허용한다.
- 초대팀 존재 여부와 토너먼트 최소 2팀 조건을 서버에서도 확인한다.
- 승인 완료로 자동 생성된 경기는 기존 `POST /api/matches/sync-match`로 같이 저장한다.
- 토너먼트 경기 일정 변경은 match snapshot 변경이므로 기존 match sync 경로를 사용한다.
- 아직 완전한 tournament authority engine은 아니다. 팀 승인, 대진 생성, 경기 생성 계산은 클라이언트 reducer 결과를 커밋한다.

## 2026-06-25 referee request server action

- `POST /api/referee/sync`를 추가했다.
- 심판 시험 시작/종료는 `referee_exam_attempts`에 저장한다.
- 시험 문제 추첨과 채점은 `/api/referee/sync` 서버에서 처리하고, 클라이언트는 공개 문제와 서버 채점 결과만 받는다.
- 심판 등록요청은 `referee_requests`와 관련 `notifications`에 저장한다.
- 서버는 `user_id`, `requested_by`를 현재 `profileId`로 강제하고 신뢰도 90점 조건을 다시 확인한다.
- 시험 시작은 서버에서 `available_after` 쿨다운을 확인한다.
- 커뮤니티 심판 등록요청은 같은 사용자/시험버전의 passed attempt가 있어야 저장된다.
- `referee_exam_attempts`, `referee_requests` 브라우저 write grant/policy는 제거하고, self-read만 브라우저에 남긴다.
- 심판 임명, 등급 부여, 회수는 기존 관리자 임명 server action 영역으로 남긴다.

Referee exam verification update:
- Backend flow simulation verifies `/api/referee/sync` start/finish/request, server grading, cooldown rejection, and public-question-only response.

## 2026-06-25 favorites sync server action

- `POST /api/favorites/sync`를 추가했다.
- 선수, 팀, 구장 즐겨찾기 토글 후 `favorites` row를 서버에 upsert/delete한다.
- 서버는 `user_id`를 현재 `profileId`로 강제한다.
- 선수, 팀, 구장 즐겨찾기는 대상 존재 여부를 확인한다.
- 구장 즐겨찾기는 `courts` 또는 `approved_courts`에 존재하는 id만 허용한다.

## 2026-06-25 notification read server action

- `POST /api/notifications/read`를 추가했다.
- 단일 알림 읽음은 `notificationId`, 전체 읽음은 `all=true`로 처리한다.
- 서버는 현재 `profileId`가 `user_id` 또는 `target_user_id`인 row만 `read_at`, `updated_at`으로 갱신한다.
- 브라우저의 직접 `notifications` update는 계속 금지한다.

## 2026-06-25 court review server action

- `court_reviews`는 구장별 리뷰 평균을 만들기 위한 서버 테이블이다.
- `POST /api/courts/submit-review`는 `rankball_submit_court_review()` RPC로 경기 참가자만 리뷰를 제출하게 한다.
- 같은 경기에서 같은 사용자는 리뷰 1개만 유지한다. 재제출은 수정으로 처리한다.
- 프론트는 `court_reviews`를 읽어 `getRegisteredCourts()`에서 `reviewSummary`, `rating`, `reviewCount`를 붙인다.
- 구장 hover 카드의 별점 표시는 기존 UI를 재사용하며 `court_reviews.rating` 평균과 리뷰 수를 보여준다.
- 경기방 postgame 보조 카드에서 참가자가 구장 리뷰를 작성하고 `POST /api/courts/submit-review`로 서버 저장한다.
- 구장 리뷰 신고는 `reports.type = 'court_review'`로 관리자 큐에 연결한다.

## 2026-06-25 abuse/integrity scenario seed

- `scripts/seed-demo-flow.mjs`는 기존 `reports`, `settings.courtRequests`, `settings.adminAuditLog`, `settings.adminDisciplinaryActions`, `notifications`, `matches`, `users` shape만 사용해 abuse/integrity 시나리오를 추가한다.
- 신고 status는 현재 관리자 UI/server action이 처리하는 `open`, `resolved`, `dismissed`만 사용한다.
- 구장 신고 seed는 아직 `type="court_request"` 중심이다. 신규 `court`, `court_review`, hidden 시나리오 seed 보강은 별도 남았다.
- 나이 관련 seed는 `profiles.birth_year`, `profiles.age_group`, `recruiting_posts.ageRestriction`, `recruiting_posts.allowedAgeGroups`에 맞춘다. `claimed_birth_year`, `verified_birth_year`, `verification_status`는 현재 schema가 없어 만들지 않는다.
- 완료된 경기의 사기 의심은 최종 결과를 직접 바꾸지 않고 `status="disputed"` match와 `reports`로 표현한다.
- fraud report는 자동 ranking 변경을 만들지 않는다. 확정 제재 시나리오는 `adminDisciplinaryActions`와 낮은 `trustScore`로만 표현한다.

Scenario map:

| scenario | related rows | expected behavior |
| --- | --- | --- |
| `reported_court_wrong_location` | `cr_reported_court_wrong_location`, `r_reported_court_wrong_location` | 관리자 구장별 큐에 open 신고로 노출 |
| `reported_court_closed` | `cr_reported_court_closed`, `r_reported_court_closed` | 폐쇄 구장 신고가 구장요청 기준으로 묶임 |
| `reported_court_unsafe` | `cr_reported_court_unsafe`, `r_reported_court_unsafe`, `r_reported_court_broken_hoop` | 같은 구장요청에 여러 신고자 신고 누적 |
| `age_fraud_u13_to_open` | `u32`, `r_age_fraud_u13_to_open` | 플레이어별 open 신고로 노출, ranking 자동 변경 없음 |
| `age_fraud_u20_to_open` | `u35`, `r_age_fraud_u20_to_open` | resolved 신고와 active suspension row 노출 |
| `age_verification_pending` | none | backend gap: verification status 없음 |
| `age_verification_rejected` | none | backend gap: verification status 없음 |
| `age_fraud_match_dispute` | disputed match, `r_age_fraud_match_dispute` | 경기별 큐에 이의/신고 같이 노출 |
| `admin_resolved_age_fraud` | `aa_admin_resolved_age_fraud`, `n_admin_resolved_age_fraud` | 신고자 피드백 알림과 audit row 존재 |
| `low_trust_after_confirmed_fraud` | `u35`, `ad_low_trust_after_confirmed_fraud` | 신뢰도 낮은 유저와 제재 row 존재 |
| `blocked_user_wrong_division` | recruiting server action | join/invite accept sync rejects users outside `allowedAgeGroups` |

Backend gaps:

- `reports`는 `target_type/reporter_id`가 아니라 `type/user_id` 구조다. seed와 server action은 이 구조를 따라야 한다.
- 승인 구장(`approved_courts`) 신고는 `reports.type = 'court'`로 연결한다.
- 구장 hidden moderation status와 구장 리뷰 soft hide action은 있다. restore/hard delete 운영 도구는 없다.
- `profiles`에는 birth year와 age group만 있고 나이 인증 상태, 신고 전 주장 나이, 관리자 검증 나이를 분리 저장할 컬럼이 없다.
- 방 생성자는 연령 제한 밖이면 생성이 막히지만, recruiting 참여/초대 수락 시점의 연령 차단은 아직 authoritative server logic이 아니다.
- abuse/integrity seed는 demo state 생성기에 들어갔다. Supabase Auth user 150명 이상을 만드는 service-role bulk script는 `npm run seed:supabase:auth-bulk`, cleanup은 `npm run seed:supabase:auth-bulk:cleanup`이다. 둘 다 dry-run 기본이며 실제 실행은 `RANKBALL_CONFIRM_AUTH_BULK=rankball`이 필요하다.

## 2026-06-26 server hydration guard

- Supabase 설정 환경에서 remote hydration이 끝나기 전에는 방/경기/팀/토너먼트 생성과 방/경기/팀 변경을 막는다.
- 이 차단은 임시 shell profile로 생성한 로컬 방이 서버 권한 검사에서 거부된 뒤 새로고침 때 사라지는 문제를 막기 위한 것이다.
- server action이 실패하거나 비활성 상태면 `서버 저장 실패` 알림을 띄운다.
- 테스트계정은 Supabase Auth bearer token과 `profiles.auth_user_id`가 매핑될 때만 백엔드 계정으로 본다.

## 2026-06-26 server state hydration

- Screen-specific endpoints are the preferred Supabase hydration path.
- `POST /api/state/load` is retired. Profile fallback uses `POST /api/profile/me`; match, recruiting, tournament, and directory hydration use their own endpoints.
- The endpoint maps Supabase Auth users on the server.
- It returns public rows plus private rows related to the current profile.
- Direct `loadRemoteState()` Supabase reads are fallback only.
- Test accounts use real Supabase Auth JWTs and follow the same RLS/auth path as Google users.

## 2026-06-26 backend migration TODO status

Done:

- Supabase schema/RLS hardening: `profiles.auth_user_id` uuid FK, duplicate hard failure, client write guard, admin/report/court/referee policy hardening.
- RLS read hardening: recruiting permissive read policies are dropped, profile directory reads use `public_profiles`, and match tables read through `matches.visibility` plus participant/admin checks.
- `/api/system/schema-health` includes `rankball_rls_policy_health()` so deployment checks fail on permissive raw read policy regressions for reports, court, matches, recruiting, feed, admin tables, direct browser grants on `room_feed_cards`, missing admin read policies, admin anon read grants, and browser write grants/policies on admin/reports/court/matches/recruiting raw tables.
- `/api/system/schema-health`는 `rankball_rpc_grant_health()`와 `rankball_authoritative_rpc_grant_health()`가 읽는 `rankball_rpc_contract_registry`를 RPC 존재·signature·lifecycle·실행권한의 단일 원본으로 사용한다. 호환 응답 `rpcChecks`도 active registry 결과에서 투영하며, 존재 확인을 위해 mutation RPC에 빈 인자를 보내지 않는다.
- 스키마 상태 API가 직접 호출하는 RPC는 점수 권한, 경기 중복, 이의 시간, RLS, 피드 트리거, 프로필 identity, 대회 초대·시작 알림처럼 반환값 자체를 판정해야 하는 무상태 health probe로 제한한다.
- `/api/system/schema-health` includes `rankball_profile_identity_health()` so profile auth/Discord/hashtag identity constraints, lock columns, client `auth_user_id` write guards, and `public_profiles` private-column hiding stay enforced.
- `/api/system/schema-health` checks `room_chat_messages` Discord sync columns and `room_discord_links` so room chat bridge schema drift fails deployment health checks.
- Vercel Hobby API consolidation: one `api/index.js` function dispatches the server routes.
- Server action paths exist for profile upsert, court request submit/approve/report, admin review, admin/referee appointment, disciplinary action, Discord DM worker, Discord delivery queue sync, reports, recruiting, matches, teams, tournaments, referee requests, favorites, notification read, court reviews.
- Team membership save/delete now commits through `rankball_sync_team_membership()` / `rankball_delete_team()` DB RPC transactions.
- Tournament create/approve uses `rankball_tournament_operation_action()` for bracket validation, first-round generation, and atomic persistence.
- Supabase frontend tournament create calls send operation-only draft payloads; `sync-tournament` returns the persisted tournament and generated matches for client merge.
- Tournament follow-up rounds are generated by the confirmed-match DB trigger when both source winners are available.
- Tournament follow-up `sync-match` responses now return the DB-created follow-up matches and tournament snapshot in `state`, and the client replaces same-round optimistic duplicates by tournament round/fixture key.
- `npm run simulate:backend -- --full` includes a 4-team `tournament_followup_round` scenario that verifies team approvals, first-round confirmation, DB-persisted follow-up final match creation, and tournament `match_ids` update.
- The same full simulation includes a 3-team `tournament_bye_round` scenario that verifies one first-round bye and automatic final creation after the remaining first-round match is confirmed.
- Tournament snapshot persistence now goes through `rankball_persist_tournament_snapshot_locked()`, which takes a per-tournament advisory transaction lock before calling the existing snapshot RPC.
- Recruiting and match action persistence now takes a per-room/per-match advisory transaction lock inside `rankball_recruiting_action()` / `rankball_match_action()` before branch reducers or snapshot persistence run.
- Missing or unsupported production SQL reducers do not fall back to JS snapshot replay. Mutation APIs return `503` for missing RPCs and `409` for rejected reducer fallbacks.
- Historical/retired: `rankball_match_roster_move_action()` once committed recorder handoff and active/reserve substitution. Its external entry point is now removed; current roster changes use `rankball_match_roster_transition_action()`.
- `rankball_match_approval_action()` calculates non-final and final participant approvals in the locked DB transaction; final match and MMR changes commit atomically.
- `rankball_match_thumbs_action()` commits match thumbs and affected profile trust deltas in one DB transaction.
- `rankball_match_star_toggle_action()` wraps the thumbs RPC for single-target star toggles and enforces trust-feedback limits in DB.
- `agreeMatch` and `checkInMatchPlayer` now use direct operation-only SQL reducer calls when `matchId`, `sideName`, and `playerId` are present, without sending a client match snapshot.
- `setMatchRecordParticipants` uses `rankball_match_record_participants_action(text,text,jsonb)` to commit participant/team setup, agreements, approval reset, and setup notifications atomically. The server no longer replays this mutation in JS or writes a full match snapshot.
- Supabase frontend `createMatch` calls send operation-only draft payloads; the server replays `createMatch` and returns the persisted match as the source of truth.
- `startMatch`, `endMatch`, referee-absence, attendance, room-rule, roster, removal, result, dispute, dispute-item resolution, and approval flows use operation-only locked SQL reducers.
- Backend flow simulation seeds pending app/Discord match notice rows and verifies stale cleanup for `startMatch`, `cancelMatch`, `approveMatch`, and `voidMatch`.
- Match rating commit responses now reload affected profiles/teams from DB and return them in `state.users` / `state.teams`, so MMR UI merges DB-authoritative values after approve/auto-confirm.
- Final match confirmation and profile/team MMR changes now commit in one `rankball_match_action_with_rating()` transaction.
- Recruiting confirmation now commits the closed recruiting room and created match in one `rankball_confirm_recruiting_match_action()` transaction.
- Historical/retired: host, individual, team, party, and pinned-reserve recorder assignment used `rankball_recruiting_stat_recorder_action()`. Its external entry point is now removed.
- Mutable profile rows are not retained in the 30-second auth context cache. Auth user verification remains cached while trust/rating/profile reads reload the current DB row.
- Room, match, and tournament frontend callers send `{ operation }` only and merge the returned authoritative row without running the production local reducer first.
- The frontend sends completed match lifecycle/roster/result/trust mutations as operation-only. The server routes them to authoritative SQL reducers and reloads the committed match before responding.
- Backend flow simulation includes `match_record_roster_operation`, which creates a team `match_record` room, updates both side rosters via operation-only `setMatchRecordTeamRoster`, and verifies wrong-side captain rejection.
- Backend flow simulation includes `match_agree_sql_reducer`, which creates a 2v2 room, records one non-final `agreeMatch` operation-only call, and verifies the `rankball_match_agree_action()` SQL reducer path.
- Backend flow simulation includes `home_alert_notifications`, which seeds due/future unread app notifications and verifies `/api/home/load` includes due alerts while hiding future alerts.
- Backend flow simulation now runs `/api/system/schema-health` in local handler mode too when `CRON_SECRET` is available, so RLS/RPC grant/profile identity checks are part of normal full verification without requiring a remote base URL.
- Backend referee exam simulation clears only stale `sim_rea_%` cooldown rows for the selected test profile before starting, so interrupted simulations can be rerun without weakening real referee exam cooldowns.
- Recruiting create, invite/decision, rules, applicant/reserve placement, team/party roster, detach/remove/kick, confirmation, and close mutations are operation-only. Recorder assignment is a retired historical branch. Management branches commit through locked recruiting SQL reducers. Legacy READY RPCs remain compatibility-only; the current recruiting flow has no separate READY step.
- Recruiting confirmation and match creation composition commits through one DB transaction RPC; normal room/match/tournament changes do not accept client snapshots.
- Remote normalization preserves DB-authoritative match lifecycle/result values even when a scheduled time is in the future. Future-state repair remains local/demo-only.
- Remote hydration guard blocks local room/match/team/tournament actions before backend state is ready.
- Test account server mapping uses `profiles.auth_user_id` with Supabase Auth JWTs.
- Client `u1` owner fallback is removed. Admin menu authority now comes from server context or DB `admin_appointments`.

Retained compatibility paths:

- Frontend local reducers remain only for non-Supabase demo behavior. Production room/match/tournament mutations are thin server calls.
- 경기 이의 처리는 명시적인 `disputeId`를 받는 `resolveMatchDispute`만 유지한다. 구형 `resumeMatchApproval`, 일괄 `rejectMatchDispute`와 대응 RPC는 제거한다.
- 공개 팀전의 `interestRecruitingPost` team 참가 payload는 DB에서 팀장 1명·후보 없음으로 정규화한다. 같은 사이드의 다른 팀과 일반 팀원의 대표 참가를 거부한다.
- 자동 확정은 실제 출전자 중 `player_match_stats`가 없는 선수에게만 `record_source='auto_finalize'` 0 통계 row를 추가한다. 기존 통계 row는 `ON CONFLICT DO NOTHING`으로 보존한다.
- exact simulation cleanup은 삭제와 프로필·구장 파생 집계 갱신을 같은 transaction에서 끝내며, 이미 삭제된 ID의 동일 요청은 멱등 no-op으로 처리한다.
- `room_remake_events`는 직접 mutation 권한을 열지 않고 schema health가 컬럼을 검증할 수 있도록 `service_role`에 `select`만 부여한다.
- Match creation and recruiting confirmation still use server-side composition for cross-entity payload construction, then commit through one locked DB RPC transaction.
- `mockData.js` and generated demo flow remain for non-Supabase local dev and seed generation, not production source of truth.
- Admin review and appointment UI waits for the server action and reloads `scope=admin` before changing visible state. Local-first admin state remains only in non-Supabase demo mode.
- Env owner support uses `POST /api/admin/context` to expose only the current user's admin level to the client.
- Discord OAuth/profile badge/DM queue, invite button interactions, room chat bridge path, Gateway bridge script, and room-channel link provisioning script exist. Real deployment still needs Bot token, bridge secret, channel/thread links, and a long-running bridge process.
- Backend flow simulation covers Discord-origin room chat import, duplicate Discord message protection, bot echo skip, web-origin room chat to Discord dry-run delivery, and room detail visibility.
- Court reviews exist, `court` / `court_review` reports submit through `/api/reports/submit`, and admin review actions can soft-hide approved courts and court reviews.

Remaining:

- Configure production Discord Bot token, bridge secret, room channel/thread links, and a long-running bridge worker.
- Add hard delete/restore tools for court moderation only if operational policy later requires it.

## 2026-06-26 Supabase test seed scripts

- `npm run seed:supabase` now maps seeded demo profiles to backend test login ids.
- Mapping rule: `u1 -> rankball-001`, `u2 -> rankball-002`, and so on.
- Test login uses a server-generated one-time magic-link token for `rankball-001@rankball.test`, `rankball-002@rankball.test`, and so on. No shared test password is bundled in the browser.
- Test seed profiles link `profiles.auth_user_id` to `auth.users.id`; Google accounts use the same ownership path.
- Test seed profiles are saved as onboarding-complete rows. If older `profiles.test_login_id` rows lack onboarding lock fields, the client maps them as completed test profiles until the seed is rerun.
- `npm run seed:supabase:cleanup` is dry-run by default.
- Actual cleanup requires `RANKBALL_CONFIRM_CLEANUP=rankball npm run seed:supabase:cleanup`.
- Cleanup deletes only ids derived from the current demo seed state plus `seed-owner-u1`.
- `npm run seed:supabase:auth-bulk` creates/updates the separate `rankball-integrity-001..150` Auth/Profile set for abuse/integrity simulations. It does not touch the basic `rankball-001..050` test set unless the prefix env is changed.
- `npm run seed:supabase:auth-bulk:cleanup` removes only ids derived from the current bulk prefix/range and is also dry-run until `RANKBALL_CONFIRM_AUTH_BULK=rankball`.
- Bulk Auth/Profile seed rows use deterministic seed-only display labels and regions (`Integrity Test ###`, `Seoul Mapo`) so encoding drift does not block abuse/integrity simulations.
- This finishes the basic backend test-account seed/cleanup path, but not the authoritative room/match RPC migration.

## 2026-06-28 public data and court fallback

- 농구장 원천 데이터는 공공데이터포털 `전국체육시설표준데이터`, `전국공공시설개방정보표준데이터`, OpenStreetMap contributors 데이터를 기반으로 가공한다.
- OpenStreetMap 기반 데이터는 ODbL 출처·라이선스 고지를 유지한다. 공개 화면의 공용 푸터와 `/data-sources`가 해당 고지를 제공한다.
- 시설 운영 여부, 이용시간, 요금, 예약 조건, 출입 가능 여부는 원천 데이터와 현장 사이에 시차가 있을 수 있으므로 확정 운영 정보로 취급하지 않는다. 오류·폐쇄·이용 제한은 기존 구장 신고 경로로 접수한다.
- `public_profiles`는 공개 프로필 표시용 컬럼만 제공한다. `school`, `company`, `club`, `test_login_id`, `discord_connection`, `discord_user_id`, `auth_user_id`는 공개 view에 넣지 않는다.
- `user_room_feed` 직접 RLS read는 `feed_scope='profile'`인 현재 프로필 row만 허용한다. `feed_scope='public'` 지역 공개 feed는 서버 API/service-role 경로에서만 읽는다. `profile_id='*'`는 legacy 저장키/fallback일 뿐 공개 feed 의미 기준이 아니다.
- 구장 표시 fallback은 `court_id` 기준 legacy `courts` -> active `approved_courts` -> 기존 `court_name` 순서다. 목록/상세 API는 `courts`와 `approved_courts`를 병합하되 hidden/disabled approved court는 공개 fallback에서 제외한다.
- `matches.court_id`, `recruiting_posts.court_id`, `tournaments.court_id`가 비어 있고 `court_name`이 단일 구장으로만 매칭되면 DB guard가 `court_id`를 채운다. 중복 이름은 수동 정리 전까지 문자열 fallback으로 둔다.
- 2026-07-04: `approved_courts.region_key`는 승인 구장의 구/군/시 필터 원본이다. `sigungu`/`sido`/주소에서 자동 계산하고, `user_room_feed.region_key`는 구장 snapshot 기준으로 다시 만든다.
- 공개 SPA 경로 `/`, `/login`, `/data-sources`, `/privacy`, `/terms`와 인증 경로 `/app`, `/app/*`는 Vercel에서 `index.html`로 rewrite한다.
- SPA fallback은 `/assets/*`에 적용하지 않는다. 오래된 hashed JS asset 요청은 `index.html`이 아니라 404가 되어야 한다.
## 2026-06-27 경기 유지보수 worker

- `/api/system/maintenance`는 `CRON_SECRET`으로 보호되는 서버 전용 경기 유지보수 endpoint다.
- `/api/discord/dm-worker`는 Discord delivery만 처리한다. 경기 유지보수는 `/api/system/maintenance`의 매일 1회 Cron과 분리한다.

## 2026-06-30 cleanup audit

### 안전 삭제

- `src/data/repository.js`의 `getRecruitingParticipantEntry`는 참조 0개라 제거했다.
- `src/lib/recruiting.js`의 `clampIndex`는 참조 0개라 제거했다.
- `src/pages/Recruiting.jsx`의 `getEntryTitle`, `getReadyTitle`은 참조 0개라 제거했다.

### 호환 유지

- `src/lib/mockData.js`, `src/lib/demoFlowState.js`는 비-Supabase dev/seed 경로라 즉시 삭제하지 않는다. production source of truth는 아니다.
- legacy `courts` 테이블 fallback은 `approved_courts` 이전 데이터 보정용이라 즉시 삭제하지 않는다.
- legacy `rankball_state`는 production DB에서 제거 완료됐다. 과거 schema guard만 재실행 호환용으로 남는다.
- `PublicPartyPicker`는 생성 플로우 확인 후 제거 완료됐다.

### DB table/column 참조표

| table | 주요 columns | 현재 참조 | 처리 |
| --- | --- | --- | --- |
| `user_room_feed` | `profile_id`, `feed_scope`, `entity_type`, `entity_id`, `relation`, `status`, `sort_at`, `is_active`; `card_json`은 빈 호환 필드 | `server/api/matches/list.js`, `server/api/recruiting/list.js`, `server/api/system/maintenance.js`, feed trigger/RPC | 유지 |
| `room_feed_cards` | `entity_type`, `entity_id`, `card_json` jsonb thin list projection, `updated_at` | `server/api/matches/list.js`, `server/api/recruiting/list.js`, feed trigger/RPC | 유지 |
| `matches` | `id`, `status`, `visibility`, `created_by`, `scheduled_at`, `team_a_id`, `team_b_id`, `room_state`, `rating_result` | match list/detail/sync, report, maintenance | 유지 |
| `match_players` | `match_id`, `user_id`, `side`, `slot_order`, `role` | match list/sync/detail, record flow | 유지 |
| `match_results` | `match_id`, `score_a`, `score_b`, `stat_submissions`, `submitted_by` | match sync, maintenance, feed trigger | 유지 |
| `match_approvals` | `match_id`, `user_id`, `side`, `approved_at` | match sync, maintenance, feed trigger | 유지 |
| `match_disputes` | `id`, `match_id`, `user_id`, `reason`, `created_at` | match sync, feed trigger | 유지 |
| `player_match_stats` | `match_id`, `user_id`, `points`, `rebounds`, `assists`, `steals`, `blocks`, `turnovers`, `fouls` | match sync/detail, feed trigger | 유지 |
| `match_record_archives` | `match_id`, `record_date`, `occurred_at`, `archive_version`, `payload` | `/api/records/list`, archive refresh trigger | service-only 유지 |
| `match_record_participants` | `match_id`, `profile_id`, 개인 기록 compact columns, `stats` | 개인 5년 기록 목록 | 유지 |
| `match_record_teams` | `match_id`, `team_id`, 팀 기록 compact columns | 팀 5년 기록 목록 | 유지 |
| `match_record_refresh_queue` | `match_id`, `queued_at` | 같은 transaction의 archive refresh 중복 제거 | transaction 종료 시 비움 |
| `recruiting_posts` | `id`, `status`, `visibility`, `player_id`, `player_ids`, `room_state`, `scheduled_date`, `scheduled_time` | recruiting list/sync, match schedule bridge | 유지 |
| `recruiting_applications` | `post_id`, `player_id`, `player_ids`, `team_id`, `side`, `status`, `reserve`, `position` | recruiting list/sync, feed trigger | 유지 |
| `profiles` | `id`, `auth_user_id`, `test_login_id`, `hashtag`, `ratings`, `trust_score`, `app_settings` | auth/profile/server validation/settings | 유지 |
| `public_profiles` | `id`, `name`, `hashtag`, `avatar_color`, `position`, `ratings`, `trust_score` | list/search/card display | 유지 |
| `teams` | `id`, `name`, `captain_id`, `mmr`, `deleted_at` | team list/search/sync, room cards | 유지 |
| `team_members` | `team_id`, `user_id`, `role` | team roster/profile/search/feed dependency | 유지 |
| `favorites` | `user_id`, `target_type`, `target_id` | settings/search/favorites sync | 유지 |
| `notifications` | `id`, `user_id`, `target_user_id`, `type`, `payload`, `read_at` | home/invite/action notices, Discord queue source | 유지 |
| `discord_notification_deliveries` | `id`, `notification_id`, `target_user_id`, `discord_user_id`, `status`, `send_at` | Discord DM worker | 유지 |
| `approved_courts` | `id`, `name`, 주소·지역·시설·접근·유료·검증 칼럼, `status`; `payload`는 import/simulation 호환 메타만 유지 | court search/favorites/feed/경기·모집 참조의 단일 원본 | 유지 |
| `courts` | 과거 `id`, `name`, `address`, `region` snapshot | service-role 감사용 read-only legacy archive; runtime/FK/fallback 금지 | archive 보존 |
| `rankball_state` | legacy snapshot | production DB에 없음 | 제거 완료 |

- `user_room_feed.is_active=false` row는 비활성 전환 후 7일 보존하고 maintenance RPC가 삭제한다.
- `room_feed_cards`는 7일 이상 갱신되지 않았고 활성 feed가 없으며 같은 entity의 최근 feed도 7일이 지난 경우에만 삭제한다. 원본 모집방·경기 row는 보존한다.
- 운영 health의 retention 경고도 위 삭제 조건을 모두 충족한 overdue row만 센다. 7일 보존 중인 row는 경고가 아니다.

## 2026-07-13 atomic match confirmation and rating commit

- Final `approveMatch` persistence uses `rankball_match_action_with_rating()`.
- Match snapshot, final confirmation, profile/team rating updates, and `confirmed_at` commit in one database transaction.
- A failure in either snapshot persistence or rating application rolls back the entire final approval.
- Maintenance backfill may continue to call `rankball_commit_match_rating()` for already-persisted matches.
## 2026-07-13 recruiting room control RPC

- Historical/retired: simple individual reserve recorder assignment used `rankball_recruiting_stat_recorder_action()` with recruiting room locks.
- Historical/retired: team/party reserve recorder assignment used the locked recruiting recorder RPC. Neither path is available to current runtime callers.
- Room closing uses `rankball_recruiting_close_action()` so status, invitations, host trust penalty, notification, and Discord room-link disable commit atomically.
- Repeated close requests are idempotent and do not apply the host penalty twice.
## 2026-07-13 auth context cache split

- Supabase Auth user verification keeps the 30-second cache.
- Full profile context caching is limited to immutable `id/auth_user_id` selects.
- Mutable profile reads containing trust, ratings, streak, or settings always reload the database row.
## 2026-07-13 atomic recruiting confirmation

- `confirmRecruitingMatch` prepares validated recruiting and match snapshots on the server.
- `rankball_confirm_recruiting_match_action()` commits the closed room, applications, match, players, agreements, and notifications in one transaction.
- Match creation failure rolls back the recruiting room close instead of leaving a closed room without a match.

## 2026-07-13 authoritative operation boundary

- Recruiting, match, and tournament mutation endpoints require `{ operation }`; raw client snapshots are rejected.
- The frontend mutation repository sends operation-only payloads. Local reducers remain only for non-Supabase demo mode.
- Recruiting management mutations use `rankball_recruiting_management_action()` or their dedicated locked RPC. Missing reducers return `503` instead of replaying a client snapshot.
- Match result/stat merge, referee absence, room/record roster edits, player removal, dispute resume, final approval, and MMR use locked DB RPCs. Final rating changes commit in the same transaction as match confirmation.
- Tournament validation, first-round creation, and follow-up generation use `rankball_tournament_operation_action()` and the confirmed-match advance trigger.
- Discord invitation button decisions call the same recruiting management DB RPC as web decisions, including team and party invitations.
- Production Discord still requires real Bot token, bridge secret, per-room channel/thread links, and a continuously running bridge worker.
- Court hard delete/restore remains deferred until the moderation retention policy is fixed.

## 2026-07-19 deferred-work audit

- Recruiting, match, tournament, MMR, profile identity, admin write, RLS, referee exam, reminder cleanup, and notification retention migrations are complete and covered by schema health or backend simulation.
- League completion is authoritative: the final confirmed fixture closes the league under tournament lock and stores the champion, completion time, and standings snapshot.
- Tournament schedule, roster, and room-manager mutations rebuild pending app/Discord reminders from the committed match snapshot.
- Missing required maintenance RPCs are operational failures. `/api/system/maintenance` and the Discord worker return HTTP `503` instead of reporting a skipped cleanup as success.
- Remote full simulation uses a `60s` request timeout by default; local in-process simulation keeps `20s`. This prevents transient remote latency from being misreported as a reducer failure.
- Remaining external operation work is Discord room channel/thread linking and a continuously supervised bridge worker. Court hard delete/restore stays intentionally deferred until retention policy is fixed.

## 2026-08-05 security hardening

- Public alpha login now requires localhost, the explicit flag, and a non-production runtime. Settings switching still requires a fresh Supabase Auth/profile binding.
- A regular test account cannot switch into a test profile with an active administrator appointment. Only a server-verified level 100 session may target one.
- Test referee IDs no longer bypass qualification, search, favorites, match creation, or trust revocation. Demo referees remain usable through their ordinary active referee appointments.
- Production schema health can no longer seed privileged demo actors. The legacy `rankball-001` region-manager bootstrap appointment is revoked with an audit row; demo player data remains intact.
- Court database updates require a 4–160 character audit reason from every administrator; the temporary `boyakh` exception was removed.
- Supabase, React Router, Vite, and PostCSS were moved past applicable Auth routing, open-redirect/XSS, dev-server path traversal, and source-map disclosure advisories.
- The remaining React Router audit alert affects only unstable RSC APIs. This SPA imports none, and `api-security.test.mjs` blocks adding an RSC action path. Upgrade to the patched RSC release when it is published.

## 2026-07-13 Discord bridge worker hardening

- The long-running Gateway worker reconnects when heartbeat ACK is missing and resumes valid Discord sessions with the last sequence.
- Fatal authentication, sharding, and intent close codes stop the process so the runtime supervisor can surface a failed deployment instead of reconnecting forever.
- Discord-to-web delivery uses a request timeout and bounded retries for network errors, `408`, `425`, `429`, and `5xx`; DB `external_message_id` uniqueness keeps retries idempotent.
- Production still requires the real Bot token, dedicated bridge secret, per-room link rows, and an always-on process host.

## 2026-07-13 DB function lint cleanup

- Feed card JSON normalization functions are `STABLE`, matching their called expression volatility.
- The court region-key function no longer declares a shadowed loop variable.
- Production `rankball_state` absence was rechecked; no destructive cleanup was executed.

## 2026-07-21 organization affiliation model

- `affiliations.type='organization'` is the editable school/company replacement. Legacy `region`, `school`, and `company` rows remain readable for compatibility.
- Active organization rows store `normalized_name`, `member_count`, `created_by`, `status`, `merged_into_id`, `created_at`, and `updated_at`. A partial unique index prevents duplicate active normalized names.
- `profiles.affiliation_id` references the selected affiliation. `profiles.affiliation_updated_at` is private cooldown state; `public_profiles` exposes only `affiliation_id`.
- The migration backfills `profiles.school` first, then `profiles.company`, without clearing either legacy column. Backfilled users keep `affiliation_updated_at = null` so their first explicit change is allowed.
- `rankball_set_profile_affiliation(text,text,text)` is the only production mutation path. It locks the profile, resolves or creates the normalized affiliation, and enforces the 30-day interval.
- Profile insert/delete/affiliation changes refresh cached `member_count`. Search orders active organizations by `member_count desc, name asc` and never treats the count as verification.
- Name reports use `team_name` or `affiliation_name`. `rankball_moderate_reported_name(text,integer,text,text,text,text,text,text)` allows level 50+ administrators to rename or merge under one transaction and writes report resolution, notification, and audit rows.
- Both affiliation RPCs are revoked from `public`, `anon`, and `authenticated`; only `service_role` can execute them after server-side auth and authority checks.

## 2026-07-22 OSM court name evidence

- `court_source_records`는 제공자 원본과 OSM 코트 객체 추적용이다. `court_name_evidence`는 `approved_courts.court_id` FK에 연결된 최신 공간결합 판정만 저장한다.
- `court_name_evidence`에는 provider, decision, application status, spatial relation, reference object name/type/URL, 80m 이하 거리, proposed/applied facility name, source snapshot date, inference version, run ID만 둔다. 주변 객체 전체 태그나 중복 payload는 저장하지 않는다.
- 30m 이하 인접 시설만 자동 이름 근거가 된다. 30~80m 객체는 검수 후보이며 자동 반영명은 OSM 행정구역 또는 저장된 읍면동 fallback만 허용한다. 80m 초과 근거는 DB constraint와 RPC에서 거부한다.
- 이 테이블과 적용 RPC는 `service_role` 전용이다. 공개 구장 목록은 `approved_courts` 관계형 칼럼을 읽고, 관리자 DB view만 파생 근거를 조인한다.
- 관리자 검수 수정은 기존 근거 행의 decision, application status, proposed/applied facility name만 허용한다. `rankball_admin_update_court_name_evidence()`가 enum·길이·권한을 검증하고 `court_database_update` 감사 로그를 남기며, 일괄 저장 RPC가 일반 구장 patch와 같은 transaction에서 처리한다.

## 2026-07-29 current RPC grant registry

- `rankball_rpc_contract_registry` is the canonical active/retired signature registry for `rankball_rpc_grant_health()` and `rankball_authoritative_rpc_grant_health()`.
- The table has RLS enabled and no runtime table grants. Only the service-role health RPC wrappers expose its computed checks.
- New RPC migrations upsert one registry row instead of replacing a copied full function list.
- Active signatures require service-role-only execution. Retired signatures are healthy only when absent or denied to `service_role`, `anon`, and `authenticated`.
- Current replacements are `rankball_match_roster_transition_action(text,text,text,text,text,text,text,text)` and `rankball_match_finalize_locked(text,text,text,boolean)`. Former late-player, roster-move, stat-recorder, and three-argument finalizer entry points are absent.
- Dispute resolution, terminal match actions, and match-list reads use their current five-, four-, and four-argument signatures. Their former four-, three-, and three-argument overloads are absent.
- Literal `server/**/*.js` RPC calls must resolve to an active service-only registry signature. `rankball_can_access_recruiting_room_chat(text,text)` is the single browser-RPC exception because authenticated room-chat RLS also calls it.
- `20260729171000_remove_retired_match_rpc_entrypoints.sql` physically removes the retired late-player, roster-move, stat-recorder, dispute, terminal, match-list, scorekeeper, takeover, and substitution external entry points while preserving registry tombstones and the takeover request audit table. It never deletes a table or row and intentionally omits `CASCADE`.
- `20260730016000_remove_internal_legacy_rpc_wrappers.sql` changes the four-argument manual finalizer and the remaining automatic-finalization, dispute-resolution, and admin void-restoration internal callers to call the owner-only live finalizer directly, verifies catalog dependencies, and drops the three-argument overload without `CASCADE`. Match-record finalization keeps its distinct threshold policy path.
- The same migration folds the current host-side, lineup-deadline, representative-roster-snapshot, and 0..3 bench policy into `rankball_tournament_match_roster_action(text,text,jsonb)`, then removes `rankball_tournament_match_roster_action_legacy(text,text,jsonb)`.
- `20260730017000_match_record_participants_operation.sql` registers `rankball_match_record_participants_action(text,text,jsonb)` as an active service-role-only RPC. Tournament eligibility snapshots, competitive MMR snapshots, immutable record archives, and trusted server-created match persistence remain separate storage concepts.
- `20260729170500_retire_match_action_roster_move_branch.sql` removes only the obsolete recorder-handoff/old-substitution dispatch from `rankball_match_action()` before the roster-move entry point is dropped. It aborts on an unexpected function shape.
- `20260730010000_remove_unused_legacy_rpc_entrypoints.sql` removes the uncalled `rankball_current_recruiting_post_ids`, `rankball_recruiting_ready_action`, and `rankball_update_team_emblem_style` exact signatures. Their replacements are `user_room_feed` with a bounded PostREST fallback, the current recruiting management action set, and `rankball_update_team_emblem_design`.

## 2026-07-29 삭제된 가짜 구장 경계

- `c1..c12`는 canonical 구장 ID가 아니다. 운영 데이터, 로컬 상수, demo 즐겨찾기, 구장 상세 fallback에서 복원하지 않는다.
- 운영 구장 목록은 활성 `approved_courts`가 원본이다. 구장 상세의 `courts` fallback은 실제 legacy row가 존재할 때만 허용한다.
- `practice-court`는 연습 경기의 비저장 fixture다. 운영 승인 구장이나 삭제된 가짜 구장의 대체 row로 저장하지 않는다.
## 2026-07-29 브라우저·서버 공용 경기 상수 경계

1. 경기 모드, 모드 인원, 기본 MMR, 분·시간·일 단위는 `shared/lib/matchConstants.js`가 원본이다.
2. `src/lib/constants.js`는 기존 클라이언트 API 호환을 위해 같은 binding을 재노출한다.
3. 서버 rating·권위 상태·프로필 생성은 프런트 `src/lib/constants.js` 대신 shared 모듈을 직접 읽는다.

## 2026-07-30 잔여 조회·설정 projection 경계

1. `server/lib/roomFeedSources.js`는 `user_room_feed`의 모집·경기 ID를 타입별 원본 테이블 row로 조회해 `entityType:entityId` Map으로 만드는 작업만 담당한다. 감사의 invalid/orphan 판정과 maintenance의 stale/repair 판정은 서로 의미가 달라 각 API에 유지한다.
2. `shared/lib/settingsMappers.js`의 `projectProfileSettings()`는 기본 설정, 허용된 `app_settings`, 관계형 즐겨찾기, 호출자별 추가 설정의 덮어쓰기 순서를 소유한다. 즐겨찾기 row를 요청하지 않은 profile partial load만 기존 설정 fallback을 사용한다.
3. 경기방과 추천 패널의 마감 시각은 `formatMatchWindowTime()`, 모집과 팀 화면의 사용자 기본 지역은 `getProfileRegionSelection()`을 사용한다. 팀 row 자체의 지역 판독은 별도 입력이므로 `inferRegionSelection(team.region)`을 유지한다.

## 2026-07-29 경기 저장 직렬화 경계

1. 운영 경기 mutation의 권위 저장 경로는 `server/api/matches/sync-match.js`다. `src/data/repository.js`의 `saveNormalizedRemoteState()`는 demo seed/import 전용이며 운영 actor·권한 판정을 대신하지 않는다.
2. 두 경로에서 의미가 완전히 같은 일정 DB shape, 폐기된 `statRecorders`·`dualScoreRecorderSide` 제거, 출전·후보·MMR 제외·익명 선수 snapshot, 공통 개인 stat DB 필드만 `shared/lib/matchPersistence.js`를 사용한다.
3. `anonymous_players[].linkedProfileId`는 유효 프로필 참조 메타데이터로 보존한다. `played_player_ids`에는 실제 프로필 ID가 아니라 사후 개인기록의 익명 slot ID를 유지한다.
4. 운영 서버는 `match_record`의 입력 시작시각을 법정 시작시각으로 확정하고 종료시각을 30분 뒤로 계산한다. seed/import 경로는 입력된 `startedAt`·`endedAt`을 그대로 보존한다.
5. 운영 서버는 `createdBy`, canonical `rules.playedPlayerIds`·`rules.mmrExcludedPlayerIds`, actor/roster/stat 검증을 적용한다. seed/import 경로의 최초 팀원 actor fallback과 원본 rules snapshot은 호환 경계로 유지하며 억지로 통합하지 않는다.
6. `recorded_by`, `record_source`, `turnovers`를 포함한 개인 stat row의 순수 필드 투영은 두 경로가 동일하지만, 해당 기록자가 실제로 쓸 수 있는지는 운영 서버와 DB 권한 검증이 최종 판단한다.

## 2026-07-30 프런트 데이터 계층 물리 경계

1. `src/data/repository.js`는 현재 127개 공개 export를 유지하는 호환 배럴이다. 사용자가 없는 broad directory/match-detail 원격 loader export는 제거했다. 구현은 `src/data/repository/` 아래 원격 조회·직렬화, 로컬 저장소, 수명주기, 경기, 모집, 대회, 구장, 신고, 설정, 계정 도메인으로 분리한다.
2. 운영 mutation 권위는 계속 서버 action과 DB RPC에 있다. `repository/`의 reducer는 로컬·demo 호환 경계이며 이번 분리는 저장 형식, 권한, 상태 전이, DB schema를 바꾸지 않는다.
3. `src/hooks/useAppData.js`는 `mergeMatchesById`, `mergeRecruitingPostsById`, `useAppData`만 노출하는 호환 배럴이다.
4. `src/hooks/appData/`는 record archive 상태, 서버 operation 판독, 원격 병합, 원격 메타데이터, 서버 상태 정규화, 초기 bootstrap/cache, mutation action 조립, React query 오케스트레이션을 각각 소유한다. action은 조회·경기·설정·프로필·모집·팀 단위 빌더, 오케스트레이터는 runtime·관리자·서버 action·loader 훅으로 나눈다.
5. `server/lib/repositoryAdapter.js`는 클라이언트 호환 배럴을 읽지 않는다. 서버 생성 replay에 필요한 2개 reducer, rating authority 설정, scoped loader의 소유 모듈 4개만 직접 재노출한다. 브라우저 데이터 모듈은 `server/`를 역참조하지 않으며 두 모듈 그래프는 순환 의존을 허용하지 않는다.
6. `scripts/data-layer-module-boundary.test.mjs`가 호환 export 수, 배럴 크기, 재귀 책임 모듈 목록, 모든 구현 파일 500줄 상한, 순환 의존, 브라우저→서버 역참조, 서버 adapter 경계를 고정한다.

## 2026-07-30 경기 공용 도메인 물리 경계

1. `shared/lib/matchUtils.js`는 경기 도메인 공용 API를 재노출하는 호환 배럴이다. 공개 API 목록과 개수는 `scripts/shared-match-module-boundary.test.mjs`로 검증한다.
2. 참가자 투영, 명단, 일정 시간, 방 단계, 권한, 결과 입력, 사후 기록 검증, 이의 요청, 판정 상태를 `shared/lib/match*.js` 책임 모듈로 분리한다.
3. 책임 모듈은 `matchUtils.js`를 역참조하지 않는다. 내부 구현은 소유 모듈을 직접 import하고 화면·서버의 기존 import는 호환 배럴을 계속 사용할 수 있다.
4. `scripts/shared-match-module-boundary.test.mjs`가 공개 export 수, 배럴 크기, 책임 모듈 최대 크기와 순환 의존을 감시한다.

## 2026-07-30 모집 종료 RPC canonical 정리

1. `rankball_recruiting_close_action(text,text)`가 공개 service-role 진입점이며 pre-cancel policy helper는 owner-only 내부 함수다.
2. helper는 public, anon, authenticated, service_role 모두 직접 실행할 수 없다.
3. schema snapshot의 모집 종료 helper와 wrapper는 각각 하나의 최종 정의만 유지한다. 과거 migration 이력은 수정하거나 삭제하지 않는다.
4. 취소 신뢰도 알림 문구는 UTF-8 한글, KST 일정 해석, 2시간 취소 lock, 변경안 거절·동의 만료 waiver를 현재 정책과 맞춘다.
5. inactive feed와 quarantine card는 기존 7일 retention을 지난 row만 cleanup RPC로 정리한다.

## 2026-07-30 서버 목록·모집 저장 물리 경계

1. `server/api/recruiting/sync-post.js`, `server/api/recruiting/list.js`, `server/api/matches/list.js`는 기존 공개 export와 기본 handler만 유지하는 호환 진입점이다.
2. 모집 저장은 공통 오류, row projection, 정책 검증, SQL action, 응답 timing, 채팅, snapshot 저장, handler 모듈로 분리한다.
3. 모집 목록은 projection, bounded query, 응답 loader, handler 모듈로 분리한다. 경기 목록은 여기에 feed 보강 모듈을 별도로 둔다.
4. 쿼리 순서, 권한 판정, fallback 조건, 응답 shape는 진입점 분리 전과 동일하다. DB와 RPC가 계속 권위 원본이다.
5. 브라우저 코드는 `server/`를 import하지 않고, 서버 모듈은 `src/`를 import하지 않는다. 공통 도메인은 `shared/`만 사용한다.
6. `scripts/server-list-module-boundary.test.mjs`가 공개 export, 얇은 진입점, 모듈 크기, 파일 목록, 순환 참조, 브라우저·서버 역참조를 고정한다.

## 운영 업무함 조회 경계

1. `operations` scope의 원본은 인증 사용자가 `created_by` 또는 `referee_id`인 `matches` row다. 미확정·진행 상태를 먼저 읽고 확정·취소·무효 상태를 이어 읽으며 `closed`는 제외한다. 개인·사후 기록방 제외와 상세 접근 권한은 기존 서버 projection을 유지한다.
2. 각 응답은 최대 80개로 제한하며 상태 구간과 offset을 담은 cursor를 반환한다. 모든 페이지에서 동일한 인증 사용자 조건을 다시 적용하고 정렬은 `updated_at`, `id` 내림차순을 사용한다. 전체 경기를 무제한 읽거나 별도 운영 상태 테이블을 만들지 않는다.
3. 브라우저의 scope별 목록 상태가 cursor와 불러온 ID를 소유한다. 추가 조회는 ID 중복을 제거해 병합하고 실패 시 이전 ID·cursor를 유지한다. 새로고침은 cursor를 초기화하고 첫 페이지로 교체한다.

## 모바일 전광판 구간 점수 저장

1. 구간 점수의 원본은 `match_results.period_scores`의 순서 있는 `[{label, scoreA, scoreB}]`다. 별도 전광판 점수 테이블이나 브라우저 저장 원본을 만들지 않는다. 규칙의 1·2·4구간 라벨과 단일 연장 `OT`를 사용한다.
2. `20260908052745_match_live_period_score_deltas.sql`의 내부 helper와 기존 점수 증감·결과 제출 RPC가 canonical 총점 변경과 현재 구간 누적을 같은 트랜잭션으로 저장한다. 내부 helper는 외부 실행 권한을 열지 않는다. 진행 중 수동 `periodScores`는 무시하며 종료 후에는 기존 제출 권한과 합계 검증을 적용한다.
3. 서버 경기시계가 없거나 유효하지 않거나, 이전 구간 합계 불일치·과거 구간 회귀·음수 구간이 생기면 총점 저장을 유지하고 구간 배열만 `[]`로 만든다. 총점이 그대로면 기존 구간 배열을 보존한다. JS 공용 helper와 SQL helper는 같은 경계값을 검증한다.
4. 경기시계 API는 canonical `score.periodScores`와 파생된 `periodScoresNeedReview`를 반환한다. 브라우저는 이 응답으로 읽기 전용 요약을 갱신하며 확인 상태를 별도 DB 값으로 저장하지 않는다.

## 홍보 캠페인 유입 집계
- `campaign_landing_daily`에는 허용된 캠페인명, 한국 날짜, 누적 유입 건수, 첫/마지막 집계 시각만 저장한다. 방문자 식별자, URL 원문, 경기 데이터는 저장하지 않는다.
- 영수증 페이지는 고정 캠페인명만 같은 출처의 `/api/analytics/campaign-landing`에 전송한다. 기존 공개 API 제한을 적용하고 원자적 집계 RPC는 service role만 실행한다. 검증용 캠페인은 실집계와 분리한다.
- 같은 탭에서 새로고침한 경우 sessionStorage 플래그로 중복 집계를 막는다. 스토리지 차단 시 현재 문서 안에서만 중복을 막는다. 집계 값은 배포 이후의 기록된 유입 건수이며 고유 방문자, 배너 클릭, 영수증 생성 성공 건수가 아니다. 등록되지 않은 태그나 일반 방문은 집계하지 않는다.
