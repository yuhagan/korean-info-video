// scripts/generate-audio.js
// video-config.json의 narration 필드를 읽어 씬별 MP3를 생성한다.
// 출력: public/audio/{scene}.mp3  (Remotion staticFile 서빙 경로)
//
// 확장 포인트 A — 목소리 변경: VOICE 상수 수정 (ko-KR-InJoonNeural 등)
// 확장 포인트 B — 자막: toStream()의 metadataStream에 word-boundary 타이밍 포함
//                → 파싱 후 SRT/WebVTT 생성 로직 삽입 가능
// 확장 포인트 C — duration 자동 동기화: 생성 후 MP3 길이를 측정해
//                video-config.json의 durationInFrames를 덮어쓰는 스크립트 추가
//                (@remotion/media-utils의 getAudioDurationInSeconds 또는
//                 ffprobe -show_entries format=duration 활용)

const { MsEdgeTTS, OUTPUT_FORMAT } = require("msedge-tts");
const fs = require("fs");
const path = require("path");

const CONFIG_PATH = path.resolve(__dirname, "../video-config.json");
// Remotion은 public/ 폴더를 정적 파일 루트로 사용한다.
// staticFile('audio/hero.mp3') → public/audio/hero.mp3
const OUT_DIR = path.resolve(__dirname, "../public/audio");
const VOICE = "ko-KR-SunHiNeural"; // 한국어 여성 음성

function streamToFile(readable, filePath) {
  return new Promise((resolve, reject) => {
    const writer = fs.createWriteStream(filePath);
    readable.pipe(writer);
    writer.on("finish", resolve);
    writer.on("error", reject);
    readable.on("error", reject);
  });
}

async function generateAudio(tts, sceneName, text) {
  const outPath = path.join(OUT_DIR, `${sceneName}.mp3`);
  const { audioStream } = await tts.toStream(text);
  await streamToFile(audioStream, outPath);
  console.log(`✔ ${sceneName}.mp3 → ${outPath}`);
}

async function main() {
  const config = JSON.parse(fs.readFileSync(CONFIG_PATH, "utf-8"));
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const tts = new MsEdgeTTS();
  await tts.setMetadata(VOICE, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);

  for (const scene of ["hero", "list", "stat"]) {
    const narration = config[scene]?.narration;
    if (!narration) {
      console.warn(`⚠ ${scene}: narration 필드 없음, 건너뜀`);
      continue;
    }
    await generateAudio(tts, scene, narration);
  }

  console.log("\n완료. 생성된 파일:");
  ["hero", "list", "stat"].forEach((s) =>
    console.log(`  public/audio/${s}.mp3`)
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
