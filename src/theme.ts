// src/theme.ts — 브랜드 토큰 단일 출처
// generate-config.js 프롬프트 주입 / 씬 컴포넌트 기본값 참조용
export const THEME = {
  colors: {
    bgDark:      "#1B2A4A",
    bgLight:     "#F0F4F8",
    accent:      "#0A7E8C",
    accentLight: "#E6F3F5",
    textPrimary: "#1B2A4A",
    textMuted:   "#5A7080",
    textOnDark:  "#B0C4D8",
  },
  font: "'Pretendard', 'Noto Sans KR', sans-serif",
} as const;

export type Theme = typeof THEME;
