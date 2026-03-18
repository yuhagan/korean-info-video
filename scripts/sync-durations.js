// scripts/sync-durations.js
// public/audio/{scene}.mp3의 실제 재생 길이를 읽어
// video-config.json의 durationInFrames를 자동으로 덮어쓴다.
//
// 계산식: durationInFrames = ceil(오디오 길이(초) * fps)
// 파이프라인: npm run generate:audio && npm run sync:durations && npm run render

const fs = require("fs");
const path = require("path");

const CONFIG_PATH = path.resolve(__dirname, "../video-config.json");
const AUDIO_DIR = path.resolve(__dirname, "../public/audio");
const SCENES = ["hero", "list", "stat"];

async function getAudioDuration(filePath) {
  // music-metadata는 ESM 전용(v8+)이므로 dynamic import 사용
  const { parseFile } = await import("music-metadata");
  const meta = await parseFile(filePath);
  return meta.format.duration; // 초 단위 (소수)
}

async function main() {
  const config = JSON.parse(fs.readFileSync(CONFIG_PATH, "utf-8"));
  const fps = 30; // video-config.json에 fps 필드가 없으므로 VIDEO_CONFIG와 동일하게 고정

  console.log(`fps: ${fps}`);
  console.log("─".repeat(40));

  for (const scene of SCENES) {
    const audioPath = path.join(AUDIO_DIR, `${scene}.mp3`);

    if (!fs.existsSync(audioPath)) {
      console.warn(`⚠ ${scene}.mp3 없음, 건너뜀 (generate:audio 먼저 실행)`)
      continue;
    }

    const seconds = await getAudioDuration(audioPath);
    const frames = Math.ceil(seconds * fps);
    const prev = config[scene].durationInFrames;

    config[scene].durationInFrames = frames;
    console.log(`${scene}: ${prev}f → ${frames}f  (${seconds.toFixed(2)}s)`);
  }

  fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2) + "\n", "utf-8");
  console.log("─".repeat(40));
  console.log(`✔ video-config.json 업데이트 완료`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
