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
  items: BulletItem[];  // 2~5개 대응
  bgColor?: string;
  accentColor?: string;
};

const BulletCard: React.FC<{
  item: BulletItem;
  index: number;
  accentColor: string;
  frame: number;
  fps: number;
  cardPadding: string;
  labelSize: number;
  descSize: number;
  iconSize: number;
}> = ({ item, index, accentColor, frame, fps, cardPadding, labelSize, descSize, iconSize }) => {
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
        padding: cardPadding,
        boxShadow: "0 4px 24px rgba(0,0,0,0.08)",
        borderLeft: `8px solid ${accentColor}`,
      }}
    >
      {/* 아이콘 */}
      <div style={{ fontSize: `${iconSize}px`, lineHeight: 1, flexShrink: 0 }}>
        {item.icon}
      </div>

      {/* 텍스트 */}
      <div style={{ flex: 1 }}>
        <div
          style={{
            fontSize: `${labelSize}px`,
            fontWeight: 800,
            color: "#1B2A4A",
            marginBottom: "6px",
          }}
        >
          {item.label}
        </div>
        <div
          style={{
            fontSize: `${descSize}px`,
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
          width: `${iconSize - 4}px`,
          height: `${iconSize - 4}px`,
          borderRadius: "50%",
          backgroundColor: accentColor,
          color: "#fff",
          fontSize: `${descSize}px`,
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

  // 항목 수에 따라 카드 크기 자동 조정 (2~5개 대응)
  const n = items.length;
  const cardPadding = n <= 2 ? "44px 52px" : n === 3 ? "36px 48px" : n === 4 ? "24px 40px" : "16px 32px";
  const labelSize   = n <= 3 ? 34 : n === 4 ? 28 : 24;
  const descSize    = n <= 3 ? 26 : n === 4 ? 22 : 18;
  const iconSize    = n <= 3 ? 56 : n === 4 ? 44 : 36;
  const cardGap     = n <= 3 ? 24 : n === 4 ? 16 : 10;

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
          gap: `${cardGap}px`,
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
            cardPadding={cardPadding}
            labelSize={labelSize}
            descSize={descSize}
            iconSize={iconSize}
          />
        ))}
      </div>
    </AbsoluteFill>
  );
};
