# Mac Widget Manager

macOS 데스크톱에 커스텀 위젯을 배치하고 관리하는 Electron 앱입니다. HTML로 위젯을 만들어 바탕화면에 투명 창으로 띄울 수 있습니다.

## 주요 기능

- **위젯 대시보드** — 설치된 위젯을 한눈에 보고 관리
- **바탕화면 배치** — 프레임 없는 투명 창으로 데스크톱에 고정
- **드래그 & 리사이즈** — 자유롭게 위치/크기 조절, 앱 재시작 후에도 유지
- **커스텀 옵션** — 위젯마다 색상, 토글, 드롭다운 등 설정 가능
- **간편 임포트** — `config.json` + `index.html`만 있으면 바로 등록
- **상태 자동 저장** — 활성 위젯과 설정이 자동으로 저장됨

## 기술 스택

Electron 41 · React 19 · TypeScript · Vite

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
```

## License

MIT
