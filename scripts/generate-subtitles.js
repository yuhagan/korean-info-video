// scripts/generate-subtitles.js
// narration 텍스트를 문장 단위로 분할하고, 실제 MP3 길이로 타이밍을 계산해
// 자막 데이터를 생성한다.
//
// 출력 1: public/subtitles/{scene}.json  (검토용 독립 파일)
// 출력 2: video-config.json 각 씬의 subtitles 필드 (Remotion이 사용)
//
// 타이밍 방식: 문자 수 비례 배분 (metadataStream 없이 동작)
//   totalSec × (문장 길이 / 전체 길이) = 문장 지속 시간
//
// 확장 포인트 (metadataStream 기반 정밀 타이밍):
//   generate-audio.js에서 wordBoundaryEnabled:true 로 재생성 후
//   word offset(100ns 단위) 을 초로 변환(÷10_000_000)해 startSec 교체

const fs = require("fs");
const path = require("path");

const CONFIG_PATH = path.resolve(__dirname, "../video-config.json");
const AUDIO_DIR   = path.resolve(__dirname, "../public/audio");
const SUB_DIR     = path.resolve(__dirname, "../public/subtitles");
const SCENES      = ["hero", "list", "stat"];

// ── 1. 텍스트를 문장 단위로 분할 ──────────────────────────────────────────
// 한국어 문장 구분: 마침표·물음표·느낌표 뒤의 공백 기준
// 쉼표는 분리하지 않아 2줄 이내를 자연스럽게 유지
function splitSentences(text) {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

// ── 2. 문자 수 비례로 각 문장의 시작·끝 시각 계산 ──────────────────────
// 구두점·공백을 제외한 실질 글자 수로 비율을 구한다.
// • MIN_DISPLAY: 짧은 문장도 최소 2초 노출 보장 (2-pass 알고리즘)
// • LAST_LINGER: 마지막 문장 0.4초 여운
const MIN_DISPLAY = 2.0;
const LAST_LINGER = 0.4;

function calcTimings(sentences, totalSec, leadIn = 0.15) {
  const lengths = sentences.map((s) =>
    Math.max(1, s.replace(/[.!?,\s]/g, "").length)
  );
  const totalChars = lengths.reduce((a, b) => a + b, 0);
  const usable = totalSec - leadIn;

  // pass 1: 비례 배분
  let durs = lengths.map((l) => (l / totalChars) * usable);

  // pass 2: 최소 노출 시간 보장 (오디오가 너무 짧으면 스킵)
  const canEnforce = sentences.length * MIN_DISPLAY <= usable;
  if (canEnforce) {
    const shortfall = durs.reduce((sum, d) => sum + Math.max(0, MIN_DISPLAY - d), 0);
    const surplus   = durs.reduce((sum, d) => sum + Math.max(0, d - MIN_DISPLAY), 0);
    if (shortfall > 0 && surplus >= shortfall) {
      const trimRatio = (surplus - shortfall) / surplus;
      durs = durs.map((d) =>
        d < MIN_DISPLAY ? MIN_DISPLAY : MIN_DISPLAY + (d - MIN_DISPLAY) * trimRatio
      );
    }
  }

  let cursor = leadIn;
  const result = sentences.map((text, i) => {
    const startSec = round(cursor);
    cursor += durs[i];
    const endSec = round(Math.min(cursor, totalSec));
    return { text, startSec, endSec };
  });

  // 마지막 문장 여운
  if (result.length > 0) {
    const last = result[result.length - 1];
    last.endSec = round(Math.min(last.endSec + LAST_LINGER, totalSec));
  }

  return result;
}

function round(n) {
  return Math.round(n * 1000) / 1000;
}

// ── 3. MP3 실제 길이 취득 (music-metadata ESM → dynamic import) ─────────
async function getAudioDuration(filePath) {
  const { parseFile } = await import("music-metadata");
  const meta = await parseFile(filePath);
  return meta.format.duration; // seconds (float)
}

// ── main ──────────────────────────────────────────────────────────────────
async function main() {
  const config = JSON.parse(fs.readFileSync(CONFIG_PATH, "utf-8"));
  fs.mkdirSync(SUB_DIR, { recursive: true });

  for (const scene of SCENES) {
    const narration = config[scene]?.narration;
    if (!narration) {
      console.warn(`⚠ ${scene}: narration 없음, 건너뜀`);
      continue;
    }

    const audioPath = path.join(AUDIO_DIR, `${scene}.mp3`);
    if (!fs.existsSync(audioPath)) {
      console.warn(`⚠ ${scene}.mp3 없음, 건너뜀 (generate:audio 먼저 실행)`);
      continue;
    }

    const totalSec = await getAudioDuration(audioPath);
    const sentences = splitSentences(narration);
    const subtitles = calcTimings(sentences, totalSec);

    // 출력 1: public/subtitles/{scene}.json
    const subPath = path.join(SUB_DIR, `${scene}.json`);
    fs.writeFileSync(subPath, JSON.stringify(subtitles, null, 2) + "\n");

    // 출력 2: video-config.json 에 subtitles 필드 병합
    config[scene].subtitles = subtitles;

    console.log(`✔ ${scene}: ${sentences.length}개 문장, ${round(totalSec)}s`);
    subtitles.forEach((s) =>
      console.log(`   [${s.startSec}s–${s.endSec}s] ${s.text}`)
    );
  }

  fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2) + "\n");
  console.log("\n✔ video-config.json 업데이트 완료");
  console.log("✔ public/subtitles/*.json 생성 완료");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
