import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

export type StatSceneProps = {
  value: string;        // 예: "73", "1/3", "2배"
  unit?: string;        // 예: "%", "명 중 1명"
  label: string;        // 통계 설명
  source?: string;      // 출처
  context?: string;     // 한 줄 부연 설명
  bgColor?: string;
  accentColor?: string;
};


export const StatScene: React.FC<StatSceneProps> = ({
  value,
  unit = "%",
  label,
  context,
  source,
  bgColor = "#1B2A4A",
  accentColor = "#0A7E8C",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 배경 펄스 링
  const ringScale = interpolate(frame, [0, 60], [0.6, 1.1], {
    extrapolateRight: "clamp",
  });
  const ringOpacity = interpolate(frame, [0, 20, 50, 60], [0, 0.3, 0.15, 0], {
    extrapolateRight: "clamp",
  });

  // 숫자 spring
  const numScale = spring({ frame: frame - 5, fps, config: { damping: 10, stiffness: 70 } });
  const numOpacity = interpolate(frame, [5, 18], [0, 1], {
    extrapolateRight: "clamp",
  });

  // 단위
  const unitOpacity = interpolate(frame, [18, 28], [0, 1], {
    extrapolateRight: "clamp",
  });
  const unitY = interpolate(frame, [18, 28], [10, 0], {
    extrapolateRight: "clamp",
  });

  // 레이블
  const labelOpacity = interpolate(frame, [28, 40], [0, 1], {
    extrapolateRight: "clamp",
  });
  const labelY = interpolate(frame, [28, 40], [16, 0], {
    extrapolateRight: "clamp",
  });

  // 컨텍스트
  const ctxOpacity = interpolate(frame, [38, 50], [0, 1], {
    extrapolateRight: "clamp",
  });

  // 출처
  const srcOpacity = interpolate(frame, [48, 58], [0, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse at center, #213A5C 0%, ${bgColor} 70%)`,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "'Pretendard', 'Noto Sans KR', sans-serif",
        padding: "80px",
      }}
    >
      {/* 펄스 링 */}
      <div
        style={{
          position: "absolute",
          width: "480px",
          height: "480px",
          borderRadius: "50%",
          border: `3px solid ${accentColor}`,
          opacity: ringOpacity,
          transform: `scale(${ringScale})`,
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          width: "340px",
          height: "340px",
          borderRadius: "50%",
          border: `2px solid ${accentColor}`,
          opacity: ringOpacity * 0.6,
          transform: `scale(${ringScale * 0.85})`,
          pointerEvents: "none",
        }}
      />

      {/* 숫자 + 단위 */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          gap: "8px",
          marginBottom: "32px",
        }}
      >
        <span
          style={{
            opacity: numOpacity,
            transform: `scale(${numScale})`,
            display: "inline-block",
            fontSize: "180px",
            fontWeight: 900,
            color: "#FFFFFF",
            lineHeight: 1,
            letterSpacing: "-0.04em",
            textShadow: `0 0 60px ${accentColor}88`,
          }}
        >
          {value}
        </span>
        <span
          style={{
            opacity: unitOpacity,
            transform: `translateY(${unitY}px)`,
            fontSize: "72px",
            fontWeight: 700,
            color: accentColor,
            lineHeight: 1,
            paddingBottom: "12px",
          }}
        >
          {unit}
        </span>
      </div>

      {/* 구분선 */}
      <div
        style={{
          width: "100px",
          height: "4px",
          backgroundColor: accentColor,
          borderRadius: "2px",
          marginBottom: "28px",
          opacity: labelOpacity,
        }}
      />

      {/* 레이블 */}
      <p
        style={{
          opacity: labelOpacity,
          transform: `translateY(${labelY}px)`,
          fontSize: "44px",
          fontWeight: 700,
          color: "#FFFFFF",
          textAlign: "center",
          margin: "0 0 20px 0",
          lineHeight: 1.4,
          maxWidth: "760px",
        }}
      >
        {label}
      </p>

      {/* 컨텍스트 */}
      {context && (
        <p
          style={{
            opacity: ctxOpacity,
            fontSize: "30px",
            fontWeight: 400,
            color: "#8BBCD4",
            textAlign: "center",
            margin: "0 0 40px 0",
          }}
        >
          {context}
        </p>
      )}

      {/* 출처 */}
      {source && (
        <div
          style={{
            position: "absolute",
            bottom: "40px",
            opacity: srcOpacity,
            fontSize: "20px",
            color: "#4A6880",
            textAlign: "center",
          }}
        >
          출처: {source}
        </div>
      )}
    </AbsoluteFill>
  );
};
