---
name: "BOXTIER"
description: "동네 농구의 팀명과 점수를 먼저 읽는 경기 기록 지면"
colors:
  primary: "#ff922e"
  primary-hover: "#ffac50"
  primary-pressed: "#f88321"
  court-print: "#ff692f"
  court-ink: "#191a1c"
  court-paper: "#fff4d8"
  paper: "#f8f7f2"
  text-dark: "#f6f4ed"
  text-light: "#1e1e1c"
  on-primary: "#201507"
  secondary-dark: "#303236"
  secondary-light: "#eae8e1"
  accent-dark: "#ff965f"
  orange-light: "#d4490b"
  danger: "#b53232"
  white: "#ffffff"
  selection-ink-dark: "#131416"
  accent-light: "#94320c"
typography:
  display:
    fontFamily: "\"BoxTier Sports Display\", \"KBL Jump Condensed\", \"Anton\", sans-serif"
    fontSize: "clamp(2.75rem, 5.5vw, 5.5rem)"
    fontWeight: 900
  headline:
    fontFamily: "\"BoxTier Sports Display\", \"KBL Jump Condensed\", \"Anton\", sans-serif"
    fontSize: "clamp(2rem, 3.25vw, 3.4rem)"
    fontWeight: 900
    lineHeight: 1.06
  title:
    fontFamily: "\"Pretendard Variable\", Pretendard, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, \"Segoe UI\", sans-serif"
    fontSize: "1.25rem"
    fontWeight: 780
  body:
    fontFamily: "\"Pretendard Variable\", Pretendard, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, \"Segoe UI\", sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 560
  control:
    fontFamily: "\"Pretendard Variable\", Pretendard, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, \"Segoe UI\", sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 660
  label:
    fontFamily: "\"Pretendard Variable\", Pretendard, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, \"Segoe UI\", sans-serif"
    fontSize: "0.75rem"
    fontWeight: 560
  score:
    fontFamily: "\"BoxTier Sports Display\", \"KBL Jump Condensed\", \"Anton\", sans-serif"
    fontSize: "clamp(20px, 1.8vw, 28px)"
    fontWeight: 1000
    lineHeight: 0.9
rounded:
  xs: "4px"
  sm: "6px"
  md: "8px"
  lg: "12px"
  xl: "16px"
  badge: "999px"
spacing:
  space-1: "2px"
  space-2: "4px"
  space-3: "6px"
  space-4: "8px"
  space-5: "10px"
  space-6: "12px"
  space-7: "14px"
  space-8: "16px"
  space-9: "18px"
  space-10: "20px"
  space-11: "22px"
  space-12: "24px"
  space-14: "28px"
  space-16: "32px"
  space-24: "48px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.md}"
    typography: "{typography.control}"
    height: "40px"
    padding: "0 12px"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
  button-primary-active:
    backgroundColor: "{colors.primary-pressed}"
  button-secondary:
    backgroundColor: "{colors.secondary-dark}"
    textColor: "{colors.text-dark}"
    rounded: "{rounded.md}"
    typography: "{typography.control}"
    height: "40px"
    padding: "0 12px"
  button-secondary-light:
    backgroundColor: "{colors.secondary-light}"
    textColor: "{colors.text-light}"
  button-danger:
    backgroundColor: "{colors.danger}"
    textColor: "{colors.white}"
    rounded: "{rounded.md}"
    typography: "{typography.control}"
    height: "40px"
    padding: "0 12px"
  button-text:
    rounded: "{rounded.md}"
    typography: "{typography.control}"
    height: "40px"
    padding: "0 12px"
  input:
    rounded: "{rounded.md}"
    height: "40px"
    padding: "0 12px"
  folder-tabs:
    typography: "{typography.control}"
    height: "40px"
    padding: "0 10px"
    rounded: "{rounded.md}"
  badge:
    rounded: "{rounded.badge}"
    padding: "4px 8px"
    typography: "{typography.label}"
  card:
    rounded: "{rounded.md}"
    padding: "{spacing.space-6}"
  match-score:
    typography: "{typography.score}"
  folder-tabs-selected:
    backgroundColor: "{colors.text-dark}"
    textColor: "{colors.selection-ink-dark}"
  folder-tabs-selected-light:
    backgroundColor: "{colors.text-light}"
    textColor: "{colors.white}"
  schedule-entry:
    rounded: "{rounded.md}"
---

# Design System: BOXTIER

## Overview

**Creative North Star: "동네 농구 동호회 지면"**

동네 농구 소식지처럼 팀명과 점수가 먼저 눈에 들어온다. 차콜과 아이보리 바탕에 힘 있는 제목과 숫자를 놓고 한글 본문은 차분하게 읽히도록 한다.

랜딩에서는 판화 농구공과 세로 영상으로 기록 과정을 소개한다. 로그인한 홈에는 하프톤으로 그린 슛 장면을 싣는다.

**Key Characteristics:**
- 판화의 굵은 선과 점 무늬
- 제목과 점수에 집중한 스포츠 서체
- 면의 밝기와 여백으로 나눈 기록

## Colors

### Primary

**The Court Print Rule.** 랜딩 판화는 두 테마에서 같은 주황을 쓴다. 주 버튼에는 따뜻한 주황 바탕과 짙은 먹색 글자를 쓴다.

### Neutral

어두운 테마는 차콜 바탕에 미색 글자, 밝은 테마는 아이보리 바탕에 먹색 글자를 쓴다. 선택한 탭과 필터는 면과 글자의 명도를 반전한다.

## Typography

큰 제목과 점수에는 한글 KBL Jump Condensed와 영문·숫자 BoxTier Sports Display를 쓴다. 본문, 버튼, 배지에는 Pretendard Variable을 쓴다.

**The Center Score Rule.** 양쪽 팀명은 남은 너비에서 줄바꿈하고 가운데 점수는 한 줄로 유지한다.

## Layout

앱 본문은 최대 1440px, 좌우 여백은 12~22px다. 페이지 머리말은 양끝에서 같은 간격으로 들여 왼쪽에 주황 사선 두 개와 제목을, 오른쪽에 버튼을 둔다. 좁은 화면에서는 필터가 여러 줄로 이어진다.

랜딩은 최대 1280px 안에 문구와 영상을 두 열로 놓고 760px 이하에서 세로로 쌓는다. 홈의 슛 그림은 오른쪽에 두고 본문 폭이 720px 이하면 제목 위 중앙으로 옮긴다.

## Elevation & Depth

기본 패널은 바탕에 본문색을 2% 섞어 은은하게 구분한다. 일정 행은 8%로 대비를 높인다. 모달에는 테마별 그림자를, 키보드 초점에는 테두리나 초점 링을 쓴다.

## Shapes

카드와 입력창, 버튼은 같은 곡률로 맞춘다. 짧은 상태 배지는 양끝을 둥글게 닫고 세로 영상은 카드보다 모서리를 크게 둥글린다.

## Components

- **버튼** 주 동작은 주황, 보조 동작은 중성색으로 표시한다. 위험 동작은 빨간 바탕에 흰 글자를 쓴다.
- **일정 행** 최소 높이는 68px다. 팀명 사이에 점수를 두고 짧은 상태 배지와 좁은 여백으로 행을 간결하게 유지한다.
- **홈** 공이 회전하며 포물선을 그려 골망을 흔드는 하프톤 그림을 14초 주기로 재생한다. 동작 줄이기 설정에서는 정지 화면을 보여 준다.
- **랜딩** 판화 농구공 앞에 9:16 제품 영상을 둔다. 동작 줄이기 설정에서는 공이 굴러 들어오는 효과를 생략한다.

## Do's and Don'ts

### Do:
- **Do** 판화와 버튼에 각각 `--court-print`와 `--action-primary-bg`를 연결한다.
- **Do** 좁은 화면에서는 필터를 다음 줄로 넘기고 점수는 한 줄로 둔다.

### Don't:
- **Don't** 긴 설명이나 입력 문구에 스포츠 서체를 쓰지 않는다.
- **Don't** 일정 행에 상태를 나타내는 세로선을 넣지 않는다.
