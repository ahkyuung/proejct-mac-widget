# Mac Widget Manager — Design Spec

## Overview

맥북 데스크톱에 커스텀 HTML/CSS/JS 위젯을 배치하고 관리하는 Electron 앱.
사용자는 위젯 폴더 패키지를 import하고, 대시보드에서 설정한 뒤, 투명 윈도우로 배경화면 위에 표시한다.

## Tech Stack

- Electron (메인 프로세스 + 위젯 윈도우)
- React 19 + TypeScript (대시보드 UI)
- Vite (빌드)
- Yarn (패키지 매니저)

## Architecture

하이브리드 방식: 위젯당 독립 BrowserWindow + 중앙 WidgetManager.

```
Electron Main Process
├── WidgetManager (중앙 관리자)
│   ├── 위젯 패키지 로드/검증
│   ├── 위젯 BrowserWindow 생성/제거
│   ├── 위젯 상태 저장 (위치, 크기, 설정)
│   └── IPC 통신 허브
│
├── Dashboard Window (React UI)
│   ├── 사이드바: 내 위젯, 활성 위젯, Import, 배치 관리
│   └── 메인: 위젯 카드 그리드, 설정 패널
│
└── Widget Windows (위젯당 1개)
    ├── transparent, frameless, desktop level
    ├── contextIsolation: true, nodeIntegration: false
    └── preload로 window.widget API 주입
```

## Widget Package Structure

사용자가 만드는 위젯 폴더 규격:

```
my-widget/
├── index.html      (필수) 위젯 진입점
├── style.css       (선택) 스타일
├── script.js       (선택) 로직
├── config.json     (필수) 메타 + 설정 정의
└── assets/         (선택) 이미지 등 리소스
```

### config.json Schema

```json
{
  "name": "string (필수)",
  "version": "string (필수)",
  "description": "string (선택)",
  "defaultSize": { "width": "number (필수)", "height": "number (필수)" },
  "minSize": { "width": "number (선택)", "height": "number (선택)" },
  "options": [
    {
      "key": "string",
      "label": "string",
      "type": "select | color | text | number | toggle",
      "choices": ["array (select 타입일 때)"],
      "default": "any"
    }
  ]
}
```

Import 시 검증:
- `config.json` 필수 필드 확인 (`name`, `version`, `defaultSize`)
- `index.html` 존재 여부 확인
- 실패 시 에러 메시지 표시, import 거부

## Dashboard UI

사이드바 + 메인 레이아웃:

- **사이드바**: 내 위젯, 활성 위젯, Import, 배치 관리 메뉴
- **메인 영역**: 선택된 메뉴에 따라 위젯 카드 그리드 또는 설정 패널 표시
- 위젯 카드: 이름, 크기, 상태 표시 + 설정/제거 버튼
- 설정 패널: config.json의 `options`로 자동 생성 (select, color, text, number, toggle)

## Data Flow

### Import
사용자가 폴더 선택 → config.json 검증 → `~/Library/Application Support/proejct-mac-widget/widgets/`에 복사 → 대시보드 목록 갱신

### 위젯 활성화
대시보드에서 "배치" 클릭 → Main Process가 BrowserWindow 생성 (투명/frameless/desktop level) → index.html 로드 → preload로 widgetOptions 주입

### 설정 변경
대시보드 설정 UI 변경 → IPC → Main Process 저장 → IPC → 위젯 윈도우에 새 설정 전달 → 위젯 리렌더

## Storage

- **위젯 패키지**: `~/Library/Application Support/proejct-mac-widget/widgets/`
- **상태 파일**: `~/Library/Application Support/proejct-mac-widget/state.json`

### state.json Schema

```json
{
  "activeWidgets": [
    {
      "id": "string (고유 ID)",
      "widgetName": "string (위젯 패키지 폴더명)",
      "position": { "x": "number", "y": "number" },
      "size": { "width": "number", "height": "number" },
      "options": { "key": "value" }
    }
  ]
}
```

앱 실행 시 state.json을 읽어서 이전 활성 위젯 자동 복원.

## Widget Window Behavior

- `transparent: true`, `frame: false`, macOS `type: 'desktop'` 레벨
- 위젯 영역만 클릭 가능, 나머지는 click-through
- 마우스 호버 시 상단 드래그 핸들 표시
- 드래그로 이동, 모서리/꼭짓점 드래그로 리사이즈
- 위치/크기 변경 시 IPC → state.json 저장

### Widget API (preload로 주입)

```js
window.widget.getOptions()        // 현재 설정값
window.widget.onOptionsChange(cb) // 설정 변경 콜백
window.widget.getSize()           // 현재 크기
window.widget.onResize(cb)        // 크기 변경 콜백
```

## Security

- 각 위젯 BrowserWindow: `contextIsolation: true`, `nodeIntegration: false`
- 위젯은 Node.js API 접근 불가, `window.widget` preload API만 사용
- 파일시스템, 네트워크 등 시스템 리소스 직접 접근 차단

## Error Handling

- 위젯 크래시 시 해당 윈도우만 종료, 다른 위젯 무영향
- 대시보드에 "위젯 오류" 상태 표시 + 재시작 버튼

## MVP Scope

- 위젯 폴더 import
- 배경화면 위에 투명 윈도우로 위젯 표시
- 드래그앤드롭 위치/크기 조정
- 위젯별 옵션 설정 (config.json 기반 자동 UI)
- 앱 종료 후 상태 복원
- 대시보드 닫아도 위젯은 계속 표시
