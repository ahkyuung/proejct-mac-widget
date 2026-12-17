# Mac Widget Manager

macOS 데스크톱에 커스텀 위젯을 배치하고 관리하는 Electron 앱입니다. HTML로 위젯을 만들어 바탕화면에 투명 창으로 띄울 수 있습니다.

<p align="center">
  <img src="docs/screenshots/active-settings.png" alt="활성 위젯 설정 화면" width="720">
</p>

## 주요 기능

- **위젯 대시보드** — 설치된 위젯을 한눈에 보고 관리
- **바탕화면 배치** — 프레임 없는 투명 창으로 데스크톱에 고정
- **드래그 & 리사이즈** — 자유롭게 위치/크기 조절, 앱 재시작 후에도 유지
- **커스텀 옵션** — 위젯마다 색상, 토글, 드롭다운 등 설정 가능
- **간편 임포트** — `config.json` + `index.html`만 있으면 바로 등록
- **상태 자동 저장** — 활성 위젯과 설정이 자동으로 저장됨

## 화면 구성

대시보드는 왼쪽 사이드바의 **내 위젯 · 활성 위젯 · Import** 세 화면으로 구성됩니다.

### 1. 내 위젯

<img src="docs/screenshots/installed.png" alt="내 위젯 화면" width="720">

Import한 위젯 패키지 목록입니다. 카드마다 위젯 이름, 폴더명(설정의 `name`과 다를 때만 표시), 기본 크기, 버전, 설명이 보입니다.

- **배치** — 위젯을 바탕화면에 새 창으로 띄웁니다. 같은 위젯을 여러 번 배치할 수 있고, 각각 별도 인스턴스로 관리됩니다.
- **제거** — 위젯 패키지를 삭제합니다. 바탕화면에 떠 있는 인스턴스도 함께 닫힙니다.

### 2. 활성 위젯 & 설정

<img src="docs/screenshots/active-settings.png" alt="활성 위젯과 설정 패널" width="720">

지금 바탕화면에 떠 있는 위젯 인스턴스 목록입니다. 각 항목에 현재 크기와 화면 좌표가 표시됩니다.

- **설정** — `config.json`의 `options` 정의를 바탕으로 설정 폼이 자동 생성됩니다. 값을 바꾸면 위젯의 `onOptionsChange` 콜백으로 바로 반영됩니다. (위 예시는 시간 형식 `select`와 글자 색상 `color` 옵션입니다.)
- **제거** — 해당 인스턴스의 창만 닫습니다. 패키지는 `내 위젯`에 남아 있습니다.

### 3. Import

<img src="docs/screenshots/import.png" alt="Import 화면" width="720">

영역을 클릭하면 폴더 선택 창이 열립니다. 선택한 폴더는 아래 항목을 검사한 뒤 앱 데이터 폴더로 복사됩니다. 실패하면 원인이 화면에 표시됩니다.

- `config.json`, `index.html` 파일이 있는지
- `config.json`이 올바른 JSON 객체인지
- 필수 필드 `name`, `version`(문자열), `defaultSize.width/height`(숫자)가 있는지
- 같은 폴더명의 위젯이 이미 설치되어 있지 않은지

### 4. 바탕화면 위젯

<img src="docs/screenshots/widget-desktop.jpg" alt="바탕화면에 배치된 시계 위젯" width="720">

배치된 위젯은 프레임 없는 투명 창으로 떠서 배경화면 위에 위젯 내용만 보입니다. 위 이미지는 예제 위젯 `test-widgets/sample-clock`이고, 배경은 캡쳐용 그라데이션입니다.

- 위젯 HTML에서 `-webkit-app-region: drag`를 지정한 영역을 잡고 끌어 옮길 수 있습니다.
- 위치와 크기는 바뀔 때마다 `state.json`에 저장되고, 앱을 다시 실행하면 같은 자리에 복원됩니다.

## 기술 스택

Electron 45 · React 19 · TypeScript · Vite 8

## 시작하기

```bash
# 의존성 설치
yarn install

# 개발 모드 실행
yarn dev

# 프로덕션 빌드
yarn build
```

## 위젯 만들기

위젯은 폴더 하나에 두 파일만 있으면 됩니다:

```
my-widget/
├── config.json   # 메타데이터 & 옵션 정의
└── index.html    # 위젯 UI (투명 배경)
```

### config.json

```json
{
  "name": "Sample Clock",
  "version": "1.0.0",
  "description": "디지털 시계 위젯",
  "defaultSize": { "width": 300, "height": 120 },
  "minSize": { "width": 150, "height": 80 },
  "options": [
    {
      "key": "format",
      "label": "시간 형식",
      "type": "select",
      "choices": ["12h", "24h"],
      "default": "24h"
    },
    {
      "key": "color",
      "label": "글자 색상",
      "type": "color",
      "default": "#ffffff"
    }
  ]
}
```

| 필드 | 필수 | 설명 |
|------|------|------|
| `name` | O | 위젯 이름 |
| `version` | O | 버전 (semver) |
| `description` | X | 짧은 설명 |
| `defaultSize` | O | 기본 크기 `{ width, height }` (px) |
| `minSize` | X | 최소 크기 제한 |
| `options` | X | 사용자 설정 옵션 배열 |

### 옵션 타입

| 타입 | 설명 | 추가 필드 |
|------|------|-----------|
| `select` | 드롭다운 | `choices: string[]` |
| `color` | 색상 선택기 | — |
| `text` | 텍스트 입력 | — |
| `number` | 숫자 입력 | — |
| `toggle` | 온/오프 스위치 | — |

### Widget API

위젯 내부 JavaScript에서 `window.widget` API를 사용할 수 있습니다:

```js
// 현재 옵션 값 가져오기
const options = await window.widget.getOptions();

// 대시보드에서 옵션 변경 시 콜백
window.widget.onOptionsChange((newOptions) => {
  // 위젯 UI 업데이트
});

// 현재 창 크기 가져오기
const { width, height } = await window.widget.getSize();
```

> Tip: `<body>`에 `background: transparent`를 설정하고, 드래그 영역에 `-webkit-app-region: drag`를 적용하세요.

## 프로젝트 구조

```
electron/          메인 프로세스 (윈도우 관리, IPC, 저장)
src/               React 대시보드 UI
test-widgets/      예제 위젯
docs/screenshots/  README 스크린샷
```

### 데이터 저장 위치

Import한 위젯과 상태는 Electron `userData` 폴더에 저장됩니다.

```
~/Library/Application Support/proejct-mac-widget/
├── widgets/       Import된 위젯 패키지 (폴더째 복사)
└── state.json     활성 위젯 목록, 위치·크기, 옵션 값
```

## License

MIT
