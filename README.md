# 한국어 정보형 영상 MVP

Remotion 기반 재사용 가능한 씬 3종.

## 씬 구성

| ID | 씬 | 길이 | 설명 |
|---|---|---|---|
| `HeroScene` | Hero 제목 | 3초 | 배지 → 제목 spring → 구분선 → 부제 순차 등장 |
| `ListScene` | List 불릿 | 4초 | 제목 + 카드 3장 좌에서 슬라이드인 |
| `StatScene` | Stat 숫자 | 3초 | 대형 숫자 spring + 펄스 링 애니메이션 |

## 실행

```bash
# Studio에서 실시간 미리보기
npm start

# 개별 씬 렌더
npm run render:hero
npm run render:list
npm run render:stat
```

## Props로 데이터 교체

`Root.tsx`의 `defaultProps`를 바꾸거나, Studio에서 우측 패널의 Props 편집기를 사용하면 됩니다.

### HeroScene
```ts
{ title, subtitle, badge?, bgColor?, accentColor? }
```

### ListScene
```ts
{ title, items: [{ icon, label, desc }, ...3개], bgColor?, accentColor? }
```

### StatScene
```ts
{ value, unit?, label, context?, source?, bgColor?, accentColor? }
```
