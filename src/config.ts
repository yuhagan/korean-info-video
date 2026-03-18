import type { HeroSceneProps } from "./scenes/HeroScene";
import type { ListSceneProps } from "./scenes/ListScene";
import type { StatSceneProps } from "./scenes/StatScene";
import rawConfig from "../video-config.json";
export { THEME } from "./theme";

// ─────────────────────────────────────────────
// 영상 공통 설정 (변경 불필요 시 그대로 유지)
// ─────────────────────────────────────────────
export const VIDEO_CONFIG = {
  width: 1920,
  height: 1080,
  fps: 30,
} as const;

// ─────────────────────────────────────────────
// JSON 스키마 타입
// video-config.json 편집 시 이 타입을 참고
// ─────────────────────────────────────────────
export type Subtitle = {
  text: string;
  startSec: number;
  endSec: number;
};

type SceneEntry<P> = {
  durationInFrames: number;
  narration?: string;
  subtitles?: Subtitle[];
  props: P;
};

export type SceneConfig = {
  hero: SceneEntry<HeroSceneProps>;
  list: SceneEntry<ListSceneProps>;
  stat: SceneEntry<StatSceneProps>;
};

// video-config.json → 타입 적용 후 export
export const SCENE_CONFIG = rawConfig as unknown as SceneConfig;
