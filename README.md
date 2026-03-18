# korean-info-video

한국어 정보형 숏폼 영상 생성기 (Remotion 기반)

---

## 기본 워크플로우

```
1. 주제 요청 (Claude Code에게)
2. video-config.json 자동 수정
3. npm run pipeline
4. out/first-video.mp4 확인
```

**API 키 불필요.** `video-config.json`을 직접 수정하는 방식으로 운영한다.

---

## 씬 구성

| ID | 씬 | 설명 |
|---|---|---|
| `HeroScene` | 제목 | 배지 → 제목 spring → 부제 순차 등장 |
| `ListScene` | 불릿 리스트 | 카드 2~5장 좌측 슬라이드인, 항목 수에 따라 크기 자동 조정 |
| `StatScene` | 숫자 강조 | 대형 숫자 spring + 펄스 링 + 자막 |

---

## 스크립트

```bash
npm run pipeline        # 기본 명령 — 오디오·자막·렌더 일괄 실행
npm start               # Remotion Studio 미리보기
npm run render          # 렌더만 단독 실행

# 개별 단계
npm run generate:audio     # TTS narration → public/audio/*.mp3
npm run sync:durations     # MP3 길이 → video-config.json durationInFrames 업데이트
npm run generate:subtitles # 자막 JSON 생성 → video-config.json + public/subtitles/

# 보조 (ANTHROPIC_API_KEY 필요)
npm run generate:config    # Claude API로 video-config.json 자동 생성
```

---

## video-config.json 구조

```json
{
  "hero": {
    "durationInFrames": 150,
    "narration": "내레이션 텍스트. 문장은 마침표로 구분.",
    "props": {
      "title": "제목\n부제목",
      "subtitle": "한 줄 설명",
      "badge": "배지",
      "bgColor": "#1B2A4A",
      "accentColor": "#0A7E8C"
    }
  },
  "list": {
    "durationInFrames": 300,
    "narration": "내레이션.",
    "props": {
      "title": "섹션 제목",
      "items": [
        { "icon": "🔄", "label": "항목명", "desc": "설명" }
      ],
      "bgColor": "#F0F4F8",
      "accentColor": "#0A7E8C"
    }
  },
  "stat": {
    "durationInFrames": 240,
    "narration": "내레이션.",
    "props": {
      "value": "숫자",
      "unit": "%",
      "label": "통계 설명",
      "context": "부연 설명",
      "source": "출처 연도",
      "bgColor": "#1B2A4A",
      "accentColor": "#0A7E8C"
    }
  }
}
```

`durationInFrames`는 임시값. `sync:durations`가 MP3 길이 기준으로 자동 덮어씀.

---

## 브랜드 토큰 (`src/theme.ts`)

| 용도 | 값 |
|---|---|
| 다크 배경 | `#1B2A4A` |
| 라이트 배경 | `#F0F4F8` |
| 포인트 컬러 | `#0A7E8C` |
| 폰트 | Pretendard, Noto Sans KR |
