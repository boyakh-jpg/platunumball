export { REFEREE_RULEBOOK_EASY_SECTIONS } from "./refereeRulebookEasySections.js";
import { REFEREE_RULEBOOK_DETAILED_SECTIONS_A } from "./refereeRulebookDetailedSectionsA.js";
import { REFEREE_RULEBOOK_DETAILED_SECTIONS_B } from "./refereeRulebookDetailedSectionsB.js";

export const REFEREE_RULEBOOK_SECTIONS = [...REFEREE_RULEBOOK_DETAILED_SECTIONS_A, ...REFEREE_RULEBOOK_DETAILED_SECTIONS_B];

export const REFEREE_RULEBOOK_FORMATS = {
  "3x3": {
    label: "3×3 하프코트",
    title: "3×3 공식 대회 규칙",
    clockNote: "공식 3×3의 12초 제한을 적용하려면 별도 샷클락이 필요합니다. BOXTIER 모바일 전광판에는 12초 설정이 없습니다.",
    source: "https://fiba3x3.com/docs/fiba-3x3-basketball-rules-interpretations-yellow-version.pdf",
    sourceLabel: "FIBA 3×3 경기규칙·판정 사례",
    summary: "한 골대에서 팀당 3명이 뛰고 교체 선수는 1명입니다. 동전 던지기에서 이긴 팀이 정규 시간과 연장 중 언제 먼저 공격할지 고릅니다.",
    facts: [
      {
        label: "경기 시간",
        value: "10분 · 21점 선승",
        text: "정규 시간 안에 21점 이상을 먼저 내면 즉시 끝납니다. 동점이면 연장에서 먼저 2점을 내는 팀이 이깁니다.",
        detail: "20대20에서 아크 밖 슛이 들어가면 22대20으로 종료됩니다. 연장에는 21점 기준을 적용하지 않습니다.",
      },
      {
        label: "득점",
        value: "아크 안 1점 · 밖 2점",
        text: "아크를 밟은 슛은 1점입니다. 자유투는 한 개에 1점입니다.",
        detail: "팀 파울 6개까지 일반 슛 파울로 슛을 놓치면 안쪽은 자유투 1개, 바깥쪽은 2개입니다. 슛이 들어가면 득점과 추가 자유투 1개를 줍니다.",
      },
      {
        label: "공격 제한",
        value: "12초",
        text: "체크볼을 받거나 실점한 팀이 골밑에서 공을 잡으면 12초가 시작됩니다.",
        detail: "제한 시간 안에 슛이 손을 떠나야 하고, 이후 공이 림에 닿거나 들어가야 합니다. 림을 맞고 공격팀이 다시 잡으면 새로 12초를 줍니다.",
      },
      {
        label: "실점 후",
        value: "골밑에서 바로 시작",
        text: "실점한 팀이 코트 안 골밑에서 드리블이나 패스로 공을 아크 밖으로 빼고 공격합니다.",
        detail: "수비 리바운드나 스틸 뒤에도 공을 가진 선수가 두 발을 모두 아크 밖에 둬야 합니다. 공격 리바운드는 바로 슛할 수 있습니다.",
      },
      {
        label: "경기 재개",
        value: "아크 정면 체크볼",
        text: "아웃 등으로 경기가 멈추면 아크 밖 정면에서 수비가 공격에 공을 건네 재개합니다.",
        detail: "헬드볼로 점프볼 상황이 되면 수비팀이 공격권을 얻습니다. 교체는 공이 죽은 동안 체크볼이나 자유투 전에 골대 반대편 끝선 뒤에서 합니다.",
      },
      {
        label: "팀 파울",
        value: "7개부터 자유투 2개",
        text: "수비팀의 7~9번째 파울은 자유투 2개, 10번째부터는 자유투 2개와 공격권을 줍니다.",
        detail: "팀 파울은 연장에도 이어집니다. 일반 공격자 파울에는 팀 파울 누적에 따른 자유투를 주지 않습니다.",
      },
    ],
  },
  "5x5": {
    label: "5대5 풀코트",
    title: "5대5 공식 대회 규칙",
    clockNote: "BOXTIER 모바일 전광판에서 24초를 선택할 수 있습니다. 공격 리바운드 후 14초 재설정은 현장에서 따로 관리합니다.",
    source: "https://about.fiba.basketball/en/services/resource-hub/downloads",
    sourceLabel: "FIBA 5대5 경기규칙 2026",
    summary: "두 골대를 쓰고 팀당 5명이 뜁니다. 1쿼터는 센터 서클에서 점프볼로 시작하며 이후 점프볼 상황에는 교대 소유 화살표를 따릅니다.",
    facts: [
      {
        label: "경기 시간",
        value: "10분씩 4쿼터",
        text: "4쿼터 종료 때 동점이면 승부가 날 때까지 5분씩 연장합니다.",
        detail: "2·3·4쿼터와 연장전은 교대 소유에 따라 기록석 맞은편 중앙선 연장선에서 스로인으로 시작합니다.",
      },
      {
        label: "득점",
        value: "3점선 안 2점 · 밖 3점",
        text: "3점선을 밟으면 2점입니다. 자유투는 한 개에 1점입니다.",
        detail: "일반 슛 파울로 슛을 놓치면 슛 구역에 따라 자유투 2개 또는 3개입니다. 슛이 들어가면 득점과 추가 자유투 1개를 줍니다. 실수로 자기 골대에 넣으면 상대 코트 위 주장에게 2점을 기록합니다.",
      },
      {
        label: "공격 제한",
        value: "24초 · 공격 리바운드 14초",
        text: "공격권이 바뀌면 24초입니다. 상대 림에 맞은 공을 공격팀이 다시 잡으면 14초입니다.",
        detail: "프런트코트에서 수비 파울로 같은 팀이 스로인할 때 13초 이하면 14초로 맞추고, 14초 이상이면 남은 시간을 유지합니다.",
      },
      {
        label: "코트 이동",
        value: "8초 안에 전방 진입",
        text: "백코트에서 공을 컨트롤하면 8초 안에 프런트코트로 넘겨야 합니다.",
        detail: "프런트코트에서 공을 컨트롤한 팀이 마지막으로 공을 건드리고 같은 팀이 백코트에서 먼저 건드리면 위반입니다. 수비가 마지막으로 건드렸다면 공격팀이 다시 잡을 수 있습니다.",
      },
      {
        label: "경기 재개",
        value: "실점 후 끝선 스로인",
        text: "실점한 팀이 골대 뒤 끝선 밖에서 공을 넣습니다. 스로인은 공을 사용할 수 있게 된 뒤 5초 안에 해야 합니다.",
        detail: "아웃이면 마지막으로 공을 건드린 팀의 상대가 공이 나간 지점과 가장 가까운 경계선 밖에서 스로인합니다.",
      },
      {
        label: "팀 파울",
        value: "쿼터당 5개째부터",
        text: "쿼터의 5번째 팀 파울부터 슛 동작이 아닌 선수에게 범한 일반 수비 파울에도 자유투 2개를 줍니다.",
        detail: "공격팀의 일반 공격자 파울에는 이 벌칙을 적용하지 않습니다. 연장의 팀 파울은 4쿼터에 합산합니다.",
      },
    ],
  },
};
