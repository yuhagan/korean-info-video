import { Composition } from "remotion";
import { VIDEO_CONFIG, SCENE_CONFIG } from "./config";
import { HeroScene } from "./scenes/HeroScene";
import { ListScene } from "./scenes/ListScene";
import { StatScene } from "./scenes/StatScene";
import { SingleVideo } from "./SingleVideo";

const totalFrames =
  SCENE_CONFIG.hero.durationInFrames +
  SCENE_CONFIG.list.durationInFrames +
  SCENE_CONFIG.stat.durationInFrames;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* 개별 씬 미리보기 */}
      <Composition
        id="HeroScene"
        component={HeroScene}
        durationInFrames={SCENE_CONFIG.hero.durationInFrames}
        defaultProps={SCENE_CONFIG.hero.props}
        {...VIDEO_CONFIG}
      />
      <Composition
        id="ListScene"
        component={ListScene}
        durationInFrames={SCENE_CONFIG.list.durationInFrames}
        defaultProps={SCENE_CONFIG.list.props}
        {...VIDEO_CONFIG}
      />
      <Composition
        id="StatScene"
        component={StatScene}
        durationInFrames={SCENE_CONFIG.stat.durationInFrames}
        defaultProps={SCENE_CONFIG.stat.props}
        {...VIDEO_CONFIG}
      />

      {/* 전체 영상 — 씬을 순서대로 이어 붙임 */}
      <Composition
        id="SingleVideo"
        component={SingleVideo}
        durationInFrames={totalFrames}
        defaultProps={SCENE_CONFIG}
        {...VIDEO_CONFIG}
      />
    </>
  );
};
