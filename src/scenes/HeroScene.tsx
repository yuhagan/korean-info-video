import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

export type HeroSceneProps = {
  title: string;
  subtitle: string;
  badge?: string;
  bgColor?: string;
  accentColor?: string;
};


export const HeroScene: React.FC<HeroSceneProps> = ({
  title,
  subtitle,
  badge = "인포그래픽",
  bgColor = "#1B2A4A",
  accentColor = "#0A7E8C",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const badgeOpacity = interpolate(frame, [0, 10], [0, 1], {
    extrapolateRight: "clamp",
  });
  const badgeY = interpolate(frame, [0, 10], [-10, 0], {
    extrapolateRight: "clamp",
  });

  const titleScale = spring({ frame: frame - 5, fps, config: { damping: 14, stiffness: 80 } });
  const titleOpacity = interpolate(frame, [5, 18], [0, 1], {
    extrapolateRight: "clamp",
  });

  const subtitleOpacity = interpolate(frame, [20, 35], [0, 1], {
    extrapolateRight: "clamp",
  });
  const subtitleY = interpolate(frame, [20, 35], [12, 0], {
    extrapolateRight: "clamp",
  });

  const lineWidth = interpolate(frame, [18, 40], [0, 120], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(135deg, ${bgColor} 0%, #0D1F38 100%)`,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "'Pretendard', 'Noto Sans KR', sans-serif",
        padding: "80px",
      }}
    >
      {/* 배경 장식 원 */}
      <div
        style={{
          position: "absolute",
          top: "-120px",
          right: "-120px",
          width: "500px",
          height: "500px",
          borderRadius: "50%",
          background: `${accentColor}18`,
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: "-80px",
          left: "-80px",
          width: "320px",
          height: "320px",
          borderRadius: "50%",
          background: `${accentColor}10`,
          pointerEvents: "none",
        }}
      />

      {/* 배지 */}
      <div
        style={{
          opacity: badgeOpacity,
          transform: `translateY(${badgeY}px)`,
          backgroundColor: accentColor,
          color: "#fff",
          fontSize: "22px",
          fontWeight: 700,
          letterSpacing: "0.1em",
          padding: "8px 24px",
          borderRadius: "999px",
          marginBottom: "32px",
        }}
      >
        {badge}
      </div>

      {/* 제목 */}
      <h1
        style={{
          opacity: titleOpacity,
          transform: `scale(${titleScale})`,
          color: "#FFFFFF",
          fontSize: "88px",
          fontWeight: 900,
          lineHeight: 1.15,
          textAlign: "center",
          margin: "0 0 24px 0",
          whiteSpace: "pre-line",
          textShadow: "0 4px 24px rgba(0,0,0,0.3)",
        }}
      >
        {title}
      </h1>

      {/* 구분선 */}
      <div
        style={{
          width: `${lineWidth}px`,
          height: "4px",
          backgroundColor: accentColor,
          borderRadius: "2px",
          marginBottom: "28px",
        }}
      />

      {/* 부제 */}
      <p
        style={{
          opacity: subtitleOpacity,
          transform: `translateY(${subtitleY}px)`,
          color: "#B0C4D8",
          fontSize: "36px",
          fontWeight: 400,
          textAlign: "center",
          margin: 0,
          letterSpacing: "0.02em",
        }}
      >
        {subtitle}
      </p>
    </AbsoluteFill>
  );
};
