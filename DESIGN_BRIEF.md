# Mac Widget Manager — UI 현황 및 디자인 브리프

## 앱 개요

macOS 데스크톱에 커스텀 HTML 위젯을 배치하고 관리하는 Electron 앱의 **대시보드 UI**.
Electron 윈도우 (900x600, 최소 700x500) 내에서 동작하며, `titleBarStyle: "hiddenInset"` 적용.

## UI 프레임워크

**Mantine v7** 기반으로 리디자인 예정.

- 컴포넌트: `@mantine/core`, `@mantine/hooks`
- 스타일링: PostCSS (`postcss-preset-mantine`, `postcss-simple-vars`)
- 다크 테마 사용 (현재 앱의 다크 톤 유지)
- 기존 인라인 스타일을 Mantine 컴포넌트 + CSS Modules로 전환
- Mantine 컴포넌트 매핑 참고:
  - Sidebar → `NavLink`, `AppShell.Navbar`
  - WidgetCard → `Card`, `Badge`, `Button`, `Group`
  - ActiveWidgets 리스트 → `Stack`, `Paper`, `Group`
  - WidgetSettings → `Paper`, `CloseButton`
  - OptionField → `Select`, `ColorInput`, `TextInput`, `NumberInput`, `Switch`
  - Import 드롭존 → `Paper`, `Stack`, `Text`, `Notification`
  - 전체 레이아웃 → `AppShell` (Navbar + Main)

---

## 공통 레이아웃

```
┌──────────────────────────────────────────────┐
│  (macOS 트래픽 라이트)                         │
├────────────┬─────────────────────────────────┤
│            │                                 │
│  Sidebar   │         Main Content            │
│  (220px)   │         (flex: 1, pad: 24px)    │
│            │         (overflow-y: auto)       │
│            │                                 │
└────────────┴─────────────────────────────────┘
```

- **전체 배경**: `#0f0f1a` (짙은 네이비)
- **폰트**: `-apple-system, BlinkMacSystemFont, sans-serif`
- **액센트 컬러**: `#6c63ff` (보라)

---

## Sidebar

왼쪽 고정 220px 패널. 3개 메뉴로 페이지 전환.

| 순서 | 아이콘 | 라벨 | 라우트 키 |
|------|--------|------|-----------|
| 1 | 📦 | 내 위젯 | `installed` |
| 2 | ⚙️ | 활성 위젯 | `active` |
| 3 | ➕ | Import | `import` |

**현재 스타일**
- 배경: `#1a1a2e`, 우측 `1px solid #333` 보더
- 상단에 "🔧 Widget Manager" 로고 텍스트 (흰색, bold, 14px)
- 메뉴 아이템: `padding: 10px 12px`, `border-radius: 8px`, `font-size: 13px`
- 활성 상태: 배경 `#3a3a5c`, 보더 `#6c63ff`, 텍스트 흰색
- 비활성 상태: 투명 배경, 텍스트 `#ccc`

---

## 페이지 1: 내 위젯 (installed)

설치된 위젯 목록을 **그리드**로 보여주는 페이지.

### 구조

```
내 위젯 (제목, 18px bold 흰색)

┌─────────────┐  ┌─────────────┐  ┌─────────────┐
│ Widget Card │  │ Widget Card │  │ Widget Card │
└─────────────┘  └─────────────┘  └─────────────┘
```

- 그리드: `repeat(auto-fill, minmax(250px, 1fr))`, gap 12px
- 위젯 없을 때: "Import된 위젯이 없습니다. Import 메뉴에서 위젯을 추가해보세요." (회색, 중앙정렬)

### WidgetCard 컴포넌트

각 위젯 하나의 카드.

```
┌────────────────────────────┐
│  Sample Clock              │  ← 위젯 이름 (#6c63ff, 14px, bold)
│  sample-clock              │  ← 폴더명 (이름과 다를 때만, 이탤릭, #888)
│  300×120 · v1.0.0          │  ← 크기·버전 (#888, 12px)
│  테스트용 디지털 시계 위젯     │  ← 설명 (#888, 12px)
│                            │
│  [배치]  [제거]              │  ← 버튼들
└────────────────────────────┘
```

- 카드 배경: `#1a1a2e`, `border-radius: 10px`, `1px solid #333`
- **배치 버튼** (primary): 배경 `#6c63ff`, 흰색 텍스트
- **제거 버튼**: 배경 `#2d2d44`, `#ccc` 텍스트
- 버튼 공통: `padding: 4px 10px`, `border-radius: 6px`, `font-size: 11px`

---

## 페이지 2: 활성 위젯 (active)

현재 바탕화면에 배치된 위젯 인스턴스 목록. **리스트** 형태.

### 구조

```
활성 위젯 (제목)

┌──────────────────────────────────────────────┐
│  Sample Clock          [설정]  [제거]         │
│  300×120 · (512, 340)                        │
└──────────────────────────────────────────────┘

  ┌──────────────────────────────────────────┐
  │  Sample Clock 설정                    [✕] │
  │                                          │
  │  시간 형식                                │
  │  ┌──────────────────────────────┐        │
  │  │ 24h                       ▼ │        │
  │  └──────────────────────────────┘        │
  │                                          │
  │  글자 색상                                │
  │  ┌──────┐                                │
  │  │ ████ │  (color picker)                │
  │  └──────┘                                │
  └──────────────────────────────────────────┘

┌──────────────────────────────────────────────┐
│  다른 위젯 인스턴스       [설정]  [제거]       │
│  ...                                         │
└──────────────────────────────────────────────┘
```

- 각 아이템: `#1a1a2e` 배경, `border-radius: 10px`, `1px solid #333`, flex row (이름+메타 좌측, 버튼 우측)
- 위젯 이름: 흰색 13px / 메타(크기·좌표): `#888`, 11px
- **설정 버튼** 클릭 시 해당 아이템 아래에 설정 패널 토글
- 위젯 없을 때: "배치된 위젯이 없습니다. 내 위젯에서 배치해보세요."

### WidgetSettings 패널

설정 버튼 클릭 시 아이템 아래 펼쳐지는 패널.

- 배경: `#1a1a2e`, `border-radius: 10px`, `1px solid #333`, `margin-top: 16px`
- 헤더: "{위젯이름} 설정" (흰색 14px bold) + 닫기 버튼 (✕, `#888`)
- 옵션 없을 때: "설정 항목이 없습니다." (#888)

### OptionField (옵션 입력 필드)

위젯이 정의한 옵션 타입에 따라 다른 입력 컨트롤 렌더링.

| 타입 | 렌더링 |
|------|--------|
| `select` | `<select>` 드롭다운 |
| `color` | `<input type="color">` (높이 36px) |
| `text` | `<input type="text">` |
| `number` | `<input type="number">` |
| `toggle` | `<input type="checkbox">` |

- 라벨: `#ccc`, 12px
- 입력 공통 스타일: 배경 `#2d2d44`, 보더 `1px solid #444`, `border-radius: 6px`, 흰색 텍스트, 13px, 전체 너비

---

## 페이지 3: Import

위젯 폴더를 선택해서 추가하는 페이지.

### 구조

```
Import (제목)

          ┌─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─┐
          │                              │
          │         📂                    │
          │                              │
          │   위젯 폴더를 선택하세요        │
          │   index.html과 config.json이  │
          │   포함된 폴더를 선택해주세요     │
          │                              │
          └─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─┘

          위젯을 성공적으로 추가했습니다!    ← 성공 시 (초록)
          에러 메시지                      ← 실패 시 (빨강)
```

- 중앙 정렬 (`margin-top: 40px`)
- 드롭존: `#1a1a2e` 배경, `2px dashed #444` 보더, `border-radius: 12px`, `padding: 60px 40px`, 최대 너비 500px
- 아이콘: 📂 (40px)
- 클릭 시 macOS 폴더 선택 다이얼로그 호출
- 성공 메시지: `#51cf66`, 13px
- 에러 메시지: `#ff6b6b`, 13px

---

## 컬러 팔레트 요약

| 용도 | 색상 |
|------|------|
| 앱 배경 | `#0f0f1a` |
| 사이드바/카드 배경 | `#1a1a2e` |
| 입력/보조 버튼 배경 | `#2d2d44` |
| 보더 | `#333` |
| 입력 보더 | `#444` |
| 액센트 (primary) | `#6c63ff` |
| 활성 메뉴 배경 | `#3a3a5c` |
| 텍스트 (primary) | `#fff` |
| 텍스트 (secondary) | `#ccc` |
| 텍스트 (muted) | `#888` |
| 성공 | `#51cf66` |
| 에러 | `#ff6b6b` |

---

## 컴포넌트 트리

```
App
├── Sidebar                    (네비게이션)
└── Main Content
    ├── WidgetList              (installed 페이지)
    │   └── WidgetCard[]        (위젯 카드 그리드)
    ├── ActiveWidgets           (active 페이지)
    │   ├── 위젯 아이템 리스트
    │   └── WidgetSettings      (설정 패널, 토글)
    │       └── OptionField[]   (옵션 입력 필드)
    └── ImportWidget            (import 페이지)
```

---

## 데이터 타입 참고

```typescript
// 위젯 설정 파일 구조
interface WidgetConfig {
  name: string;
  version: string;
  description?: string;
  defaultSize: { width: number; height: number };
  minSize?: { width: number; height: number };
  options?: WidgetOption[];
}

// 옵션 정의
interface WidgetOption {
  key: string;
  label: string;
  type: "select" | "color" | "text" | "number" | "toggle";
  choices?: string[];       // select 타입 전용
  default: string | number | boolean;
}

// 활성 위젯 인스턴스
interface ActiveWidget {
  id: string;
  widgetName: string;
  position: { x: number; y: number };
  size: { width: number; height: number };
  options: Record<string, string | number | boolean>;
}
```

---

## 디자인 시 참고

- Electron 앱이라 **macOS 트래픽 라이트**(닫기/최소화/최대화)가 좌상단에 있음 (`titleBarStyle: "hiddenInset"`)
- 사이드바 상단 영역은 트래픽 라이트와 겹치지 않도록 여백 필요
- 현재 CSS-in-JS (인라인 스타일) 사용 중 — CSS 파일 별도 없음
- 위젯 윈도우(바탕화면에 뜨는 것)는 이 대시보드와 별개이므로 디자인 대상 아님
