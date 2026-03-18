import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

export type Subtitle = {
  text: string;
  startSec: number;
  endSec: number;
};

type Props = {
  subtitles: Subtitle[];
  /** 페이드 인/아웃 구간 (프레임). 기본 8프레임 ≒ 0.27s @30fps */
  fadeDurationFrames?: number;
};

export const SubtitleOverlay: React.FC<Props> = ({
  subtitles,
  fadeDurationFrames = 8,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentSec = frame / fps;
  const fadeSec = fadeDurationFrames / fps;

  const active = subtitles.find(
    (s) => currentSec >= s.startSec && currentSec < s.endSec
  );
  if (!active) return null;

  const fadeIn = interpolate(
    currentSec,
    [active.startSec, active.startSec + fadeSec],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const fadeOut = interpolate(
    currentSec,
    [active.endSec - fadeSec, active.endSec],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const opacity = Math.min(fadeIn, fadeOut);

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* 위치 전용 wrapper — position:absolute 로 하단 중앙 고정 */}
      <div
        style={{
          position: "absolute",
          bottom: "56px",
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          padding: "0 80px",
        }}
      >
        {/* 텍스트 스타일 + 2줄 클램프 — display 충돌 없이 분리 */}
        <div
          style={{
            opacity,
            maxWidth: "1400px",
            textAlign: "center",
            fontFamily: "'Pretendard', 'Noto Sans KR', sans-serif",
            fontSize: "40px",
            fontWeight: 600,
            lineHeight: 1.55,
            color: "#FFFFFF",
            background: "linear-gradient(transparent, rgba(0,0,0,0.55) 30%)",
            padding: "32px 56px 20px",
            borderRadius: "12px",
            textShadow: "0 2px 8px rgba(0,0,0,0.8), 0 1px 2px rgba(0,0,0,0.9)",
            overflow: "hidden",
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
          }}
        >
          {active.text}
        </div>
      </div>
    </AbsoluteFill>
  );
};
