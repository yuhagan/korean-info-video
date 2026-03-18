import { Audio, Series, staticFile } from "remotion";
import { HeroScene } from "./scenes/HeroScene";
import { ListScene } from "./scenes/ListScene";
import { StatScene } from "./scenes/StatScene";
import { SubtitleOverlay } from "./scenes/SubtitleOverlay";
import type { SceneConfig } from "./config";

export type SingleVideoProps = SceneConfig;

const audioSrc = (scene: "hero" | "list" | "stat") =>
  staticFile(`audio/${scene}.mp3`);

export const SingleVideo: React.FC<SingleVideoProps> = ({ hero, list, stat }) => {
  return (
    <Series>
      <Series.Sequence durationInFrames={hero.durationInFrames}>
        <Audio src={audioSrc("hero")} />
        <HeroScene {...hero.props} />
        <SubtitleOverlay subtitles={hero.subtitles ?? []} />
      </Series.Sequence>

      <Series.Sequence durationInFrames={list.durationInFrames}>
        <Audio src={audioSrc("list")} />
        <ListScene {...list.props} />
        <SubtitleOverlay subtitles={list.subtitles ?? []} />
      </Series.Sequence>

      <Series.Sequence durationInFrames={stat.durationInFrames}>
        <Audio src={audioSrc("stat")} />
        <StatScene {...stat.props} />
        <SubtitleOverlay subtitles={stat.subtitles ?? []} />
      </Series.Sequence>
    </Series>
  );
};
