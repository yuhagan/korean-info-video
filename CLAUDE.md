# CLAUDE.md — info-video 프로젝트 작업 규칙

## 핵심 원칙

**이 프로젝트는 ANTHROPIC_API_KEY 없이 운영한다.**

`generate-config.js`(Claude API 호출)는 기본 플로우에서 제외한다.
사용자가 주제를 주면 Claude Code가 `video-config.json`을 직접 수정한다.

---

## 기본 워크플로우

```
사용자: 주제 요청
  → Claude Code: video-config.json 직접 수정
  → npm run pipeline  (오디오 → duration 동기화 → 자막 → 렌더)
  → out/first-video.mp4 완성
```

### video-config.json 작성 규칙

**short 포맷 (~30초) 기준:**

| 씬 | narration 길이 | 목표 |
|---|---|---|
| hero | 1~2문장 | ~6~7초 |
| list | 3~4문장 (짧게) | ~12~14초 |
| stat | 2문장 | ~8~10초 |

- narration은 문장 끝을 반드시 마침표로 구분 (자막 분할 기준)
- 한 문장은 20자 이내가 이상적 (자막 1줄 기준)
- list.items는 2~5개 가능 (3개가 기본)
- durationInFrames는 임시값 — `sync:durations`가 MP3 길이 기준으로 덮어씀

**브랜드 컬러 (theme.ts 기준):**
- 다크 씬(hero/stat): `bgColor: "#1B2A4A"`, `accentColor: "#0A7E8C"`
- 라이트 씬(list):    `bgColor: "#F0F4F8"`, `accentColor: "#0A7E8C"`

---

## 스크립트 정리

| 스크립트 | 용도 | API 키 필요 |
|---|---|---|
| `npm run pipeline` | **기본 명령** — 오디오·자막·렌더 일괄 실행 | 불필요 |
| `npm start` | Remotion Studio 미리보기 | 불필요 |
| `npm run render` | 렌더만 단독 실행 | 불필요 |
| `npm run generate:config` | (보조) Claude API로 config 자동 생성 | **필요** |

`generate:config`는 API 키가 있을 때만 선택적으로 사용한다.
기본 플로우에는 포함하지 않는다.

---

## narration이 너무 길 때 대처법

`sync:durations` 결과에서 총합이 35초 초과 시:
1. list.narration을 먼저 줄인다 (가장 길어지기 쉬운 씬)
2. 각 문장을 15자 이내로 압축
3. `npm run generate:audio && npm run sync:durations`로 재확인
