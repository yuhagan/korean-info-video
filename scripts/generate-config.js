// scripts/generate-config.js
// Claude API로 주제 한 줄 → video-config.json 자동 생성
//
// 사용법:
//   node scripts/generate-config.js "주제" [short|standard|explainer]
//   npm run generate:config -- "주제" short
//
// 형식:
//   short      ~30초  (씬당 1~2문장, list 2~3 항목)
//   standard   ~45초  (씬당 2~4문장, list 3 항목)  ← 기본값
//   explainer  ~90초  (씬당 4~8문장, list 4~5 항목)

const Anthropic = require("@anthropic-ai/sdk");
const fs = require("fs");
const path = require("path");

// src/theme.ts의 미러 — CommonJS 환경에서 TS import 없이 동일 값 참조
const THEME = {
  bgDark:  "#1B2A4A",
  bgLight: "#F0F4F8",
  accent:  "#0A7E8C",
};

const CONFIG_PATH = path.resolve(__dirname, "../video-config.json");

const FORMATS = {
  short: {
    narrationGuide: "씬당 1~2 짧은 문장. 전체 30초 목표.",
    listItems: "2~3개",
    frames: { hero: 90, list: 120, stat: 90 },
  },
  standard: {
    narrationGuide: "씬당 2~4 문장. 전체 45초 목표.",
    listItems: "3개",
    frames: { hero: 135, list: 270, stat: 180 },
  },
  explainer: {
    narrationGuide: "씬당 4~8 문장, 충분히 설명. 전체 90초 목표.",
    listItems: "4~5개",
    frames: { hero: 180, list: 540, stat: 360 },
  },
};

function buildPrompt(topic, format) {
  const f = FORMATS[format];
  return `
너는 한국어 숏폼 정보영상 콘텐츠 기획자다.
아래 주제로 Remotion 영상 제작용 video-config.json을 생성해라.

[입력]
주제: ${topic}
형식: ${format} — ${f.narrationGuide}

[브랜드 테마]
- 다크 씬(hero/stat): bgColor "${THEME.bgDark}", accentColor "${THEME.accent}"
- 라이트 씬(list):    bgColor "${THEME.bgLight}", accentColor "${THEME.accent}"

[list.props.items 개수]
${f.listItems} (각 항목: icon 이모지, label 짧은 제목, desc 한 줄 설명)

[JSON 스키마 — 이 구조 그대로 출력]
{
  "hero": {
    "durationInFrames": ${f.frames.hero},
    "narration": "내레이션 텍스트. 문장 끝은 마침표로 구분.",
    "props": {
      "title": "제목\\n부제목 (줄바꿈 포함 가능)",
      "subtitle": "한 줄 설명",
      "badge": "배지 텍스트 (2~5자)",
      "bgColor": "${THEME.bgDark}",
      "accentColor": "${THEME.accent}"
    }
  },
  "list": {
    "durationInFrames": ${f.frames.list},
    "narration": "내레이션 텍스트.",
    "props": {
      "title": "섹션 제목",
      "items": [
        { "icon": "이모지", "label": "항목명", "desc": "설명" }
      ],
      "bgColor": "${THEME.bgLight}",
      "accentColor": "${THEME.accent}"
    }
  },
  "stat": {
    "durationInFrames": ${f.frames.stat},
    "narration": "내레이션 텍스트.",
    "props": {
      "value": "숫자만",
      "unit": "단위 (%, 명, 배 등)",
      "label": "통계 설명 한 줄",
      "context": "부연 설명 한 줄",
      "source": "출처 기관 연도",
      "bgColor": "${THEME.bgDark}",
      "accentColor": "${THEME.accent}"
    }
  }
}

JSON만 출력하라. 마크다운 코드블록, 주석, 설명 텍스트 없이 순수 JSON만.
`.trim();
}

async function main() {
  const topic = process.argv[2];
  const format = process.argv[3] || "standard";

  if (!topic) {
    console.error("사용법: node scripts/generate-config.js \"주제\" [short|standard|explainer]");
    process.exit(1);
  }
  if (!FORMATS[format]) {
    console.error(`형식 오류: "${format}" — short / standard / explainer 중 선택`);
    process.exit(1);
  }
  if (!process.env.ANTHROPIC_API_KEY) {
    console.error("ANTHROPIC_API_KEY 환경변수가 설정되지 않았습니다.");
    process.exit(1);
  }

  console.log(`주제: "${topic}"  형식: ${format}`);
  console.log("Claude API 호출 중...");

  const client = new Anthropic.default();
  const response = await client.messages.create({
    model: "claude-opus-4-6",
    max_tokens: 2048,
    messages: [{ role: "user", content: buildPrompt(topic, format) }],
  });

  const raw = response.content[0].text.trim();

  // JSON 파싱 — 코드블록이 포함된 경우 제거
  const jsonStr = raw.replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "").trim();

  let config;
  try {
    config = JSON.parse(jsonStr);
  } catch {
    console.error("JSON 파싱 실패. 원본 응답:\n", raw);
    process.exit(1);
  }

  // 필수 키 검증
  for (const key of ["hero", "list", "stat"]) {
    if (!config[key]) {
      console.error(`응답에 "${key}" 키가 없습니다.`);
      process.exit(1);
    }
  }

  fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2) + "\n");
  console.log(`✔ video-config.json 생성 완료`);
  console.log(`  hero: "${config.hero.props.title.replace(/\n/, " ")}"`);
  console.log(`  list: ${config.list.props.items.length}개 항목`);
  console.log(`  stat: ${config.stat.props.value}${config.stat.props.unit}`);
  console.log("\n다음 단계: npm run pipeline");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
