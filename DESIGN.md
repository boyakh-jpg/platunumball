---
name: "BOXTIER"
description: "동네 농구의 팀명과 점수를 먼저 읽는 경기 기록 지면"
colors:
  primary: "#bf420f"
  primary-hover: "#a6380c"
  primary-pressed: "#94320c"
  court-print: "#ff692f"
  court-ink: "#191a1c"
  court-paper: "#fff4d8"
  paper: "#f8f7f2"
  text-dark: "#f6f4ed"
  text-light: "#1e1e1c"
  on-primary: "#ffffff"
  secondary-dark: "#303236"
  secondary-light: "#eae8e1"
  accent-dark: "#ff965f"
  orange-light: "#d4490b"
  danger: "#b53232"
typography:
  display:
    fontFamily: "\"BoxTier Sports Display\", \"KBL Jump Condensed\", \"Anton\", sans-serif"
    fontSize: "clamp(2.75rem, 5.5vw, 5.5rem)"
    fontWeight: 900
  headline:
    fontFamily: "\"BoxTier Sports Display\", \"KBL Jump Condensed\", \"Anton\", sans-serif"
    fontSize: "clamp(2rem, 3.15vw, 3.35rem)"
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
    textColor: "{colors.on-primary}"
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
    height: "32px"
    padding: "0 10px"
  badge:
    rounded: "{rounded.badge}"
    padding: "4px 8px"
    typography: "{typography.label}"
  card:
    rounded: "{rounded.md}"
    padding: "{spacing.space-6}"
  match-score:
    typography: "{typography.score}"
---

# Design System: BOXTIER

## Overview

**Creative North Star: "동네 농구 동호회 지면"**

경기 기록을 펴자마자 팀명과 점수가 눈에 들어온다. 먹색과 따뜻한 미색을 바탕으로, 좁고 힘 있는 제목과 숫자 사이에 차분한 한글 본문을 둔다.

첫 화면은 주황 판화 농구공 위에 세로 영상을 겹쳐 실제 기록 과정을 보여 준다. 경기 목록에선 짧은 행과 가지런한 점수 열이 같은 역할을 맡는다.

**Key Characteristics:**
- 판화의 굵은 선과 점 무늬
- 제목과 점수에 집중한 스포츠 서체
- 면의 밝기와 여백으로 나눈 기록

## Colors

### Primary

**The Court Print Rule.** 판화는 두 테마에서 같은 주황을 쓴다. 제목 강조와 선택 글자는 테마에 맞추고, 주 버튼에는 흰 글자가 읽히는 짙은 주황을 쓴다.

### Neutral

어두운 테마는 먹색 바탕에 미색 글자, 밝은 테마는 종이색 바탕에 먹색 글자를 쓴다. 설명과 부가 정보에는 `--rb-muted`를 쓴다.

## Typography

제목과 점수에는 한글 KBL Jump Condensed와 영문·숫자 BoxTier Sports Display를 쓴다. 본문과 조작 문구는 Pretendard Variable로 읽기 편하게 유지한다. 제목은 화면 폭에 따라 커지고 본문과 배지는 역할별 크기를 유지한다.

**The Center Score Rule.** 양쪽 팀명은 남은 너비에서 줄바꿈하고 가운데 점수는 한 줄로 유지한다.

## Layout

앱 본문은 최대 1440px 안에서 좌우 여백을 12~22px로 조절한다. 간격은 2px 단위로 잡는다. 첫 화면은 최대 1280px 안에서 문구와 영상을 두 열로 나누고 760px 이하에서 세로로 쌓는다.

## Elevation & Depth

기본 카드는 바탕과의 명도 차이로 묶는다. 모달에는 테마별 그림자를, 키보드 초점에는 주황색 테두리나 초점 링을 쓴다.

## Shapes

카드와 입력창, 버튼은 같은 곡률로 맞춘다. 짧은 상태 배지는 양끝을 둥글게 닫고 세로 영상은 카드보다 모서리를 크게 둥글린다.

## Components

- **버튼** 주 동작은 짙은 주황, 보조 동작은 중성색, 위험 동작은 빨강을 쓴다. 텍스트 버튼은 마우스를 올리면 밑줄이 생긴다.
- **입력창과 탭** 입력창은 초점이 오면 테두리가 바뀐다. 탭은 배경을 비우고 글자색과 굵기로 선택을 표시한다.
- **경기 카드** 두 팀 이름 사이에 점수를 놓고 보조 정보는 작은 배지로 구분한다.
- **첫 화면** 판화 농구공 앞에 9:16 제품 영상을 둔다. 동작 줄이기 설정에서는 공이 굴러 들어오는 효과를 생략한다.

## Do's and Don'ts

### Do:
- **Do** 판화와 버튼에 각각 `--court-print`와 `--action-primary-bg`를 연결한다.
- **Do** 경기 목록은 좁은 화면에서도 팀명과 점수의 대응을 유지한다.

### Don't:
- **Don't** 긴 설명이나 입력 문구에 스포츠 서체를 쓰지 않는다.
- **Don't** 첫 화면의 농구공과 영상 구도를 모든 페이지 머리말에 반복하지 않는다.
