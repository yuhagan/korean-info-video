import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

export type BulletItem = {
  icon: string;
  label: string;
  desc: string;
};

export type ListSceneProps = {
  title: string;
  items: [BulletItem, BulletItem, BulletItem];
  bgColor?: string;
  accentColor?: string;
};


const BulletCard: React.FC<{
  item: BulletItem;
  index: number;
  accentColor: string;
  frame: number;
  fps: number;
}> = ({ item, index, accentColor, frame, fps }) => {
  const delay = 15 + index * 12;

  const scale = spring({
    frame: frame - delay,
    fps,
    config: { damping: 15, stiffness: 100 },
  });
  const opacity = interpolate(frame, [delay, delay + 10], [0, 1], {
    extrapolateRight: "clamp",
  });
  const x = interpolate(frame, [delay, delay + 15], [-40, 0], {
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        opacity,
        transform: `translateX(${x}px) scale(${scale})`,
        display: "flex",
        alignItems: "center",
        gap: "32px",
        background: "#FFFFFF",
        borderRadius: "20px",
        padding: "36px 48px",
        boxShadow: "0 4px 24px rgba(0,0,0,0.08)",
        borderLeft: `8px solid ${accentColor}`,
      }}
    >
      {/* 아이콘 */}
      <div
        style={{
          fontSize: "56px",
          lineHeight: 1,
          flexShrink: 0,
        }}
      >
        {item.icon}
      </div>

      {/* 텍스트 */}
      <div style={{ flex: 1 }}>
        <div
          style={{
            fontSize: "34px",
            fontWeight: 800,
            color: "#1B2A4A",
            marginBottom: "8px",
          }}
        >
          {item.label}
        </div>
        <div
          style={{
            fontSize: "26px",
            fontWeight: 400,
            color: "#5A7080",
            lineHeight: 1.4,
          }}
        >
          {item.desc}
        </div>
      </div>

      {/* 순번 */}
      <div
        style={{
          width: "52px",
          height: "52px",
          borderRadius: "50%",
          backgroundColor: accentColor,
          color: "#fff",
          fontSize: "26px",
          fontWeight: 900,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        {index + 1}
      </div>
    </div>
  );
};

export const ListScene: React.FC<ListSceneProps> = ({
  title,
  items,
  bgColor = "#F0F4F8",
  accentColor = "#0A7E8C",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleOpacity = interpolate(frame, [0, 12], [0, 1], {
    extrapolateRight: "clamp",
  });
  const titleY = interpolate(frame, [0, 12], [-20, 0], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        background: bgColor,
        display: "flex",
        flexDirection: "column",
        padding: "72px 96px",
        fontFamily: "'Pretendard', 'Noto Sans KR', sans-serif",
        gap: "28px",
      }}
    >
      {/* 제목 */}
      <h2
        style={{
          opacity: titleOpacity,
          transform: `translateY(${titleY}px)`,
          fontSize: "52px",
          fontWeight: 900,
          color: "#1B2A4A",
          margin: "0 0 8px 0",
          letterSpacing: "-0.01em",
        }}
      >
        <span style={{ color: accentColor }}>✦</span> {title}
      </h2>

      {/* 불릿 카드 목록 */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "24px",
          flex: 1,
          justifyContent: "center",
        }}
      >
        {items.map((item, i) => (
          <BulletCard
            key={i}
            item={item}
            index={i}
            accentColor={accentColor}
            frame={frame}
            fps={fps}
          />
        ))}
      </div>
    </AbsoluteFill>
  );
};
