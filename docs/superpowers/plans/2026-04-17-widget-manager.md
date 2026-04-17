# Mac Widget Manager Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 맥 데스크톱에 커스텀 HTML/CSS/JS 위젯을 투명 윈도우로 배치하고 관리하는 Electron 앱을 구현한다.

**Architecture:** Electron Main Process에서 WidgetManager가 위젯 BrowserWindow들의 생명주기를 중앙 관리. Dashboard Window는 React로 사이드바+메인 레이아웃의 관리 UI를 제공. 각 위젯은 독립 투명 BrowserWindow로 배경화면 위에 표시되며, IPC로 Main Process와 통신한다.

**Tech Stack:** Electron 41, React 19, TypeScript, Vite

---

## File Structure

```
electron/
├── main.ts                  — Electron 메인 프로세스 진입점, 앱 생명주기
├── widgetManager.ts         — 위젯 윈도우 생성/제거/상태 관리 중앙 관리자
├── ipcHandlers.ts           — IPC 채널 정의 및 핸들러 등록
├── storage.ts               — state.json 읽기/쓰기, 위젯 패키지 복사/삭제
├── validator.ts             — config.json 검증 로직
├── preload.ts               — 대시보드 윈도우용 preload (IPC bridge)
└── widgetPreload.ts         — 위젯 윈도우용 preload (window.widget API)

src/
├── main.tsx                 — React 진입점
├── App.tsx                  — 최상위 컴포넌트, 사이드바+메인 레이아웃
├── components/
│   ├── Sidebar.tsx          — 사이드바 네비게이션
│   ├── WidgetList.tsx       — 내 위젯 목록 (import된 위젯들)
│   ├── ActiveWidgets.tsx    — 활성 위젯 목록 (배치된 위젯들)
│   ├── WidgetCard.tsx       — 위젯 카드 컴포넌트
│   ├── WidgetSettings.tsx   — 위젯별 설정 패널 (config.json options 기반 자동 생성)
│   ├── OptionField.tsx      — 개별 설정 필드 렌더러 (select/color/text/number/toggle)
│   └── ImportWidget.tsx     — 위젯 폴더 import UI
├── hooks/
│   └── useWidgets.ts        — 위젯 상태 관리 커스텀 훅 (IPC 통신 래핑)
└── types/
    └── widget.ts            — 공유 타입 정의 (WidgetConfig, WidgetState, WidgetOption 등)

index.html                   — Vite 진입점 HTML
vite.config.ts               — Vite 설정 (React plugin)
electron-builder.json        — (향후) 빌드 설정
```

---

## Task 1: 공유 타입 정의

**Files:**
- Create: `src/types/widget.ts`

- [ ] **Step 1: 타입 파일 작성**

```ts
// src/types/widget.ts

export interface WidgetSize {
  width: number;
  height: number;
}

export interface WidgetPosition {
  x: number;
  y: number;
}

export interface WidgetOption {
  key: string;
  label: string;
  type: "select" | "color" | "text" | "number" | "toggle";
  choices?: string[];
  default: string | number | boolean;
}

export interface WidgetConfig {
  name: string;
  version: string;
  description?: string;
  defaultSize: WidgetSize;
  minSize?: WidgetSize;
  options?: WidgetOption[];
}

export interface ActiveWidget {
  id: string;
  widgetName: string;
  position: WidgetPosition;
  size: WidgetSize;
  options: Record<string, string | number | boolean>;
}

export interface AppState {
  activeWidgets: ActiveWidget[];
}

export interface InstalledWidget {
  folderName: string;
  config: WidgetConfig;
  path: string;
}
```

- [ ] **Step 2: 커밋**

```bash
git add src/types/widget.ts
git commit -m "feat: add shared widget type definitions"
```

---

## Task 2: Vite + Electron 개발 환경 설정

**Files:**
- Create: `vite.config.ts`
- Create: `index.html`
- Create: `src/main.tsx`
- Modify: `tsconfig.json`
- Modify: `package.json`

- [ ] **Step 1: vite.config.ts 작성**

```ts
// vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  base: "./",
  root: ".",
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
  build: {
    outDir: "dist/renderer",
  },
  server: {
    port: 5173,
  },
});
```

- [ ] **Step 2: index.html 작성**

```html
<!-- index.html -->
<!DOCTYPE html>
<html lang="ko">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Widget Manager</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

- [ ] **Step 3: React 진입점 작성**

```tsx
// src/main.tsx
import { createRoot } from "react-dom/client";
import { App } from "./App";

const root = createRoot(document.getElementById("root")!);
root.render(<App />);
```

- [ ] **Step 4: 임시 App.tsx 작성**

```tsx
// src/App.tsx
export const App = () => {
  return <div style={{ color: "#fff", padding: 20 }}>Widget Manager</div>;
};
```

- [ ] **Step 5: tsconfig.json 수정**

기존 tsconfig.json을 다음으로 교체:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "outDir": "dist",
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    },
    "resolveJsonModule": true
  },
  "include": ["src/**/*", "electron/**/*", "vite.config.ts"],
  "exclude": ["node_modules", "dist"]
}
```

- [ ] **Step 6: package.json scripts 확인**

package.json의 `main`을 `"dist/main/main.js"`로, scripts를 다음으로 교체:

```json
{
  "main": "dist/main/main.js",
  "scripts": {
    "dev": "concurrently \"vite\" \"wait-on http://localhost:5173 && electron .\"",
    "build:renderer": "vite build",
    "build:main": "tsc -p tsconfig.electron.json",
    "build": "yarn build:renderer && yarn build:main",
    "start": "electron ."
  }
}
```

- [ ] **Step 7: tsconfig.electron.json 작성**

Electron 메인 프로세스 전용 tsconfig:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "moduleResolution": "node",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "outDir": "dist/main",
    "rootDir": "electron",
    "resolveJsonModule": true
  },
  "include": ["electron/**/*"],
  "exclude": ["node_modules"]
}
```

- [ ] **Step 8: Vite dev 서버 실행 확인**

Run: `cd ~/Desktop/proejct-mac-widget && npx vite --host`
Expected: Vite dev server가 http://localhost:5173 에서 실행, 브라우저에서 "Widget Manager" 텍스트 확인 후 Ctrl+C로 종료

- [ ] **Step 9: 커밋**

```bash
git add vite.config.ts index.html src/main.tsx src/App.tsx tsconfig.json tsconfig.electron.json package.json
git commit -m "feat: configure Vite + Electron dev environment"
```

---

## Task 3: Electron 메인 프로세스 기본 셸

**Files:**
- Create: `electron/main.ts`
- Create: `electron/preload.ts`

- [ ] **Step 1: preload.ts 작성**

```ts
// electron/preload.ts
import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("electronAPI", {
  getInstalledWidgets: () => ipcRenderer.invoke("widgets:getInstalled"),
  getActiveWidgets: () => ipcRenderer.invoke("widgets:getActive"),
  importWidget: () => ipcRenderer.invoke("widgets:import"),
  removeWidget: (folderName: string) => ipcRenderer.invoke("widgets:remove", folderName),
  activateWidget: (folderName: string) => ipcRenderer.invoke("widgets:activate", folderName),
  deactivateWidget: (widgetId: string) => ipcRenderer.invoke("widgets:deactivate", widgetId),
  updateWidgetOptions: (widgetId: string, options: Record<string, unknown>) =>
    ipcRenderer.invoke("widgets:updateOptions", widgetId, options),
  onWidgetsChanged: (callback: () => void) => {
    const handler = () => callback();
    ipcRenderer.on("widgets:changed", handler);
    return () => ipcRenderer.removeListener("widgets:changed", handler);
  },
});
```

- [ ] **Step 2: main.ts 작성**

```ts
// electron/main.ts
import { app, BrowserWindow } from "electron";
import path from "path";

let dashboardWindow: BrowserWindow | null = null;

const IS_DEV = !app.isPackaged;

const createDashboardWindow = () => {
  dashboardWindow = new BrowserWindow({
    width: 900,
    height: 600,
    minWidth: 700,
    minHeight: 500,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
    titleBarStyle: "hiddenInset",
    backgroundColor: "#0f0f1a",
  });

  if (IS_DEV) {
    dashboardWindow.loadURL("http://localhost:5173");
  } else {
    dashboardWindow.loadFile(path.join(__dirname, "../renderer/index.html"));
  }

  dashboardWindow.on("closed", () => {
    dashboardWindow = null;
  });
};

app.whenReady().then(() => {
  createDashboardWindow();
});

app.on("window-all-closed", () => {
  // macOS: 대시보드를 닫아도 앱은 유지 (위젯은 계속 표시)
  // 위젯이 없을 때만 종료
});

app.on("activate", () => {
  if (!dashboardWindow) {
    createDashboardWindow();
  }
});
```

- [ ] **Step 3: Electron 메인 프로세스 빌드 및 실행 확인**

Run: `cd ~/Desktop/proejct-mac-widget && npx tsc -p tsconfig.electron.json && npx concurrently "npx vite" "npx wait-on http://localhost:5173 && npx electron ."`
Expected: Electron 앱 창이 뜨고 "Widget Manager" 텍스트가 보임. Ctrl+C로 종료.

- [ ] **Step 4: 커밋**

```bash
git add electron/main.ts electron/preload.ts
git commit -m "feat: add Electron main process with dashboard window"
```

---

## Task 4: Storage — state.json 및 위젯 패키지 관리

**Files:**
- Create: `electron/storage.ts`

- [ ] **Step 1: storage.ts 작성**

```ts
// electron/storage.ts
import { app } from "electron";
import fs from "fs";
import path from "path";
import type { AppState, InstalledWidget, WidgetConfig } from "../src/types/widget";

const APP_DATA_DIR = path.join(app.getPath("userData"));
const WIDGETS_DIR = path.join(APP_DATA_DIR, "widgets");
const STATE_FILE = path.join(APP_DATA_DIR, "state.json");

const ensureDirectories = () => {
  if (!fs.existsSync(WIDGETS_DIR)) {
    fs.mkdirSync(WIDGETS_DIR, { recursive: true });
  }
};

export const readState = (): AppState => {
  ensureDirectories();
  if (!fs.existsSync(STATE_FILE)) {
    return { activeWidgets: [] };
  }
  const raw = fs.readFileSync(STATE_FILE, "utf-8");
  return JSON.parse(raw) as AppState;
};

export const writeState = (state: AppState): void => {
  ensureDirectories();
  fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2), "utf-8");
};

export const getWidgetsDir = (): string => {
  ensureDirectories();
  return WIDGETS_DIR;
};

export const copyWidgetPackage = (sourcePath: string, folderName: string): void => {
  const destPath = path.join(WIDGETS_DIR, folderName);
  if (fs.existsSync(destPath)) {
    throw new Error(`Widget "${folderName}" already exists`);
  }
  fs.cpSync(sourcePath, destPath, { recursive: true });
};

export const removeWidgetPackage = (folderName: string): void => {
  const widgetPath = path.join(WIDGETS_DIR, folderName);
  if (fs.existsSync(widgetPath)) {
    fs.rmSync(widgetPath, { recursive: true });
  }
};

export const getInstalledWidgets = (): InstalledWidget[] => {
  ensureDirectories();
  if (!fs.existsSync(WIDGETS_DIR)) {
    return [];
  }
  const folders = fs.readdirSync(WIDGETS_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory());

  const widgets: InstalledWidget[] = [];
  for (const folder of folders) {
    const configPath = path.join(WIDGETS_DIR, folder.name, "config.json");
    if (!fs.existsSync(configPath)) continue;
    const config = JSON.parse(fs.readFileSync(configPath, "utf-8")) as WidgetConfig;
    widgets.push({
      folderName: folder.name,
      config,
      path: path.join(WIDGETS_DIR, folder.name),
    });
  }
  return widgets;
};
```

- [ ] **Step 2: 커밋**

```bash
git add electron/storage.ts
git commit -m "feat: add storage module for state and widget packages"
```

---

## Task 5: Validator — config.json 검증

**Files:**
- Create: `electron/validator.ts`

- [ ] **Step 1: validator.ts 작성**

```ts
// electron/validator.ts
import fs from "fs";
import path from "path";
import type { WidgetConfig } from "../src/types/widget";

export interface ValidationResult {
  valid: boolean;
  error?: string;
  config?: WidgetConfig;
}

export const validateWidgetPackage = (folderPath: string): ValidationResult => {
  const configPath = path.join(folderPath, "config.json");
  if (!fs.existsSync(configPath)) {
    return { valid: false, error: "config.json not found" };
  }

  const indexPath = path.join(folderPath, "index.html");
  if (!fs.existsSync(indexPath)) {
    return { valid: false, error: "index.html not found" };
  }

  let config: WidgetConfig;
  try {
    const raw = fs.readFileSync(configPath, "utf-8");
    config = JSON.parse(raw);
  } catch {
    return { valid: false, error: "config.json is not valid JSON" };
  }

  if (!config.name || typeof config.name !== "string") {
    return { valid: false, error: "config.json: 'name' is required and must be a string" };
  }
  if (!config.version || typeof config.version !== "string") {
    return { valid: false, error: "config.json: 'version' is required and must be a string" };
  }
  if (!config.defaultSize || typeof config.defaultSize.width !== "number" || typeof config.defaultSize.height !== "number") {
    return { valid: false, error: "config.json: 'defaultSize' with width/height numbers is required" };
  }

  return { valid: true, config };
};
```

- [ ] **Step 2: 커밋**

```bash
git add electron/validator.ts
git commit -m "feat: add widget package validator"
```

---

## Task 6: WidgetManager — 위젯 윈도우 생명주기 관리

**Files:**
- Create: `electron/widgetManager.ts`
- Create: `electron/widgetPreload.ts`

- [ ] **Step 1: widgetPreload.ts 작성**

```ts
// electron/widgetPreload.ts
import { contextBridge, ipcRenderer } from "electron";

const widgetId = new URLSearchParams(window.location.search).get("widgetId") ?? "";

contextBridge.exposeInMainWorld("widget", {
  getOptions: () => ipcRenderer.invoke("widget:getOptions", widgetId),
  onOptionsChange: (callback: (options: Record<string, unknown>) => void) => {
    const handler = (_event: Electron.IpcRendererEvent, newOptions: Record<string, unknown>) =>
      callback(newOptions);
    ipcRenderer.on(`widget:optionsChanged:${widgetId}`, handler);
    return () => ipcRenderer.removeListener(`widget:optionsChanged:${widgetId}`, handler);
  },
  getSize: () => ipcRenderer.invoke("widget:getSize", widgetId),
  onResize: (callback: (size: { width: number; height: number }) => void) => {
    const handler = (_event: Electron.IpcRendererEvent, size: { width: number; height: number }) =>
      callback(size);
    ipcRenderer.on(`widget:resized:${widgetId}`, handler);
    return () => ipcRenderer.removeListener(`widget:resized:${widgetId}`, handler);
  },
});
```

- [ ] **Step 2: widgetManager.ts 작성**

```ts
// electron/widgetManager.ts
import { BrowserWindow, screen } from "electron";
import path from "path";
import crypto from "crypto";
import { readState, writeState, getInstalledWidgets } from "./storage";
import type { ActiveWidget } from "../src/types/widget";

const widgetWindows = new Map<string, BrowserWindow>();

const generateId = (): string => crypto.randomUUID();

export const createWidgetWindow = (widget: ActiveWidget, widgetPath: string): BrowserWindow => {
  const win = new BrowserWindow({
    x: widget.position.x,
    y: widget.position.y,
    width: widget.size.width,
    height: widget.size.height,
    transparent: true,
    frame: false,
    hasShadow: false,
    alwaysOnTop: false,
    skipTaskbar: true,
    resizable: true,
    webPreferences: {
      preload: path.join(__dirname, "widgetPreload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  // macOS desktop level — 배경화면 바로 위
  win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: false });
  (win as any).setWindowButtonVisibility?.(false);

  const indexPath = path.join(widgetPath, "index.html");
  win.loadFile(indexPath, { query: { widgetId: widget.id } });

  win.on("moved", () => {
    const [x, y] = win.getPosition();
    updateWidgetPosition(widget.id, { x, y });
  });

  win.on("resized", () => {
    const [width, height] = win.getSize();
    updateWidgetSize(widget.id, { width, height });
    win.webContents.send(`widget:resized:${widget.id}`, { width, height });
  });

  widgetWindows.set(widget.id, win);
  return win;
};

export const destroyWidgetWindow = (widgetId: string): void => {
  const win = widgetWindows.get(widgetId);
  if (win && !win.isDestroyed()) {
    win.close();
  }
  widgetWindows.delete(widgetId);
};

export const activateWidget = (folderName: string): ActiveWidget | null => {
  const installed = getInstalledWidgets();
  const widget = installed.find((w) => w.folderName === folderName);
  if (!widget) return null;

  const state = readState();
  const { displaySize } = screen.getPrimaryDisplay().workArea
    ? { displaySize: screen.getPrimaryDisplay().workAreaSize }
    : { displaySize: { width: 1920, height: 1080 } };

  const newWidget: ActiveWidget = {
    id: generateId(),
    widgetName: folderName,
    position: {
      x: Math.round(displaySize.width / 2 - widget.config.defaultSize.width / 2),
      y: Math.round(displaySize.height / 2 - widget.config.defaultSize.height / 2),
    },
    size: { ...widget.config.defaultSize },
    options: buildDefaultOptions(widget.config.options ?? []),
  };

  state.activeWidgets.push(newWidget);
  writeState(state);

  createWidgetWindow(newWidget, widget.path);
  return newWidget;
};

export const deactivateWidget = (widgetId: string): void => {
  destroyWidgetWindow(widgetId);
  const state = readState();
  state.activeWidgets = state.activeWidgets.filter((w) => w.id !== widgetId);
  writeState(state);
};

export const restoreWidgets = (): void => {
  const state = readState();
  const installed = getInstalledWidgets();
  for (const active of state.activeWidgets) {
    const widget = installed.find((w) => w.folderName === active.widgetName);
    if (widget) {
      createWidgetWindow(active, widget.path);
    }
  }
};

export const getWidgetOptions = (widgetId: string): Record<string, unknown> => {
  const state = readState();
  const widget = state.activeWidgets.find((w) => w.id === widgetId);
  return widget?.options ?? {};
};

export const updateWidgetOptions = (widgetId: string, options: Record<string, unknown>): void => {
  const state = readState();
  const widget = state.activeWidgets.find((w) => w.id === widgetId);
  if (!widget) return;
  widget.options = { ...widget.options, ...(options as Record<string, string | number | boolean>) };
  writeState(state);

  const win = widgetWindows.get(widgetId);
  if (win && !win.isDestroyed()) {
    win.webContents.send(`widget:optionsChanged:${widgetId}`, widget.options);
  }
};

export const getWidgetSize = (widgetId: string): { width: number; height: number } | null => {
  const win = widgetWindows.get(widgetId);
  if (!win || win.isDestroyed()) return null;
  const [width, height] = win.getSize();
  return { width, height };
};

const updateWidgetPosition = (widgetId: string, position: { x: number; y: number }): void => {
  const state = readState();
  const widget = state.activeWidgets.find((w) => w.id === widgetId);
  if (!widget) return;
  widget.position = position;
  writeState(state);
};

const updateWidgetSize = (widgetId: string, size: { width: number; height: number }): void => {
  const state = readState();
  const widget = state.activeWidgets.find((w) => w.id === widgetId);
  if (!widget) return;
  widget.size = size;
  writeState(state);
};

const buildDefaultOptions = (
  options: { key: string; default: string | number | boolean }[]
): Record<string, string | number | boolean> => {
  const result: Record<string, string | number | boolean> = {};
  for (const opt of options) {
    result[opt.key] = opt.default;
  }
  return result;
};
```

- [ ] **Step 3: 커밋**

```bash
git add electron/widgetManager.ts electron/widgetPreload.ts
git commit -m "feat: add WidgetManager and widget preload API"
```

---

## Task 7: IPC Handlers — 대시보드 ↔ Main Process 통신

**Files:**
- Create: `electron/ipcHandlers.ts`
- Modify: `electron/main.ts`

- [ ] **Step 1: ipcHandlers.ts 작성**

```ts
// electron/ipcHandlers.ts
import { ipcMain, dialog, BrowserWindow } from "electron";
import path from "path";
import { getInstalledWidgets, copyWidgetPackage, removeWidgetPackage, readState } from "./storage";
import { validateWidgetPackage } from "./validator";
import {
  activateWidget,
  deactivateWidget,
  getWidgetOptions,
  updateWidgetOptions,
  getWidgetSize,
} from "./widgetManager";

const notifyDashboard = () => {
  const windows = BrowserWindow.getAllWindows();
  for (const win of windows) {
    win.webContents.send("widgets:changed");
  }
};

export const registerIpcHandlers = () => {
  ipcMain.handle("widgets:getInstalled", () => {
    return getInstalledWidgets().map((w) => ({
      folderName: w.folderName,
      config: w.config,
    }));
  });

  ipcMain.handle("widgets:getActive", () => {
    const state = readState();
    return state.activeWidgets;
  });

  ipcMain.handle("widgets:import", async () => {
    const result = await dialog.showOpenDialog({
      properties: ["openDirectory"],
      title: "위젯 폴더 선택",
    });

    if (result.canceled || result.filePaths.length === 0) {
      return { success: false, error: "cancelled" };
    }

    const sourcePath = result.filePaths[0];
    const validation = validateWidgetPackage(sourcePath);

    if (!validation.valid) {
      return { success: false, error: validation.error };
    }

    const folderName = path.basename(sourcePath);
    try {
      copyWidgetPackage(sourcePath, folderName);
      notifyDashboard();
      return { success: true, folderName };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Unknown error";
      return { success: false, error: message };
    }
  });

  ipcMain.handle("widgets:remove", (_event, folderName: string) => {
    removeWidgetPackage(folderName);
    notifyDashboard();
    return { success: true };
  });

  ipcMain.handle("widgets:activate", (_event, folderName: string) => {
    const widget = activateWidget(folderName);
    if (!widget) return { success: false, error: "Widget not found" };
    notifyDashboard();
    return { success: true, widget };
  });

  ipcMain.handle("widgets:deactivate", (_event, widgetId: string) => {
    deactivateWidget(widgetId);
    notifyDashboard();
    return { success: true };
  });

  ipcMain.handle("widgets:updateOptions", (_event, widgetId: string, options: Record<string, unknown>) => {
    updateWidgetOptions(widgetId, options);
    notifyDashboard();
    return { success: true };
  });

  ipcMain.handle("widget:getOptions", (_event, widgetId: string) => {
    return getWidgetOptions(widgetId);
  });

  ipcMain.handle("widget:getSize", (_event, widgetId: string) => {
    return getWidgetSize(widgetId);
  });
};
```

- [ ] **Step 2: main.ts에 IPC 핸들러 및 위젯 복원 연결**

`electron/main.ts`를 다음으로 교체:

```ts
// electron/main.ts
import { app, BrowserWindow } from "electron";
import path from "path";
import { registerIpcHandlers } from "./ipcHandlers";
import { restoreWidgets } from "./widgetManager";

let dashboardWindow: BrowserWindow | null = null;

const IS_DEV = !app.isPackaged;

const createDashboardWindow = () => {
  dashboardWindow = new BrowserWindow({
    width: 900,
    height: 600,
    minWidth: 700,
    minHeight: 500,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
    titleBarStyle: "hiddenInset",
    backgroundColor: "#0f0f1a",
  });

  if (IS_DEV) {
    dashboardWindow.loadURL("http://localhost:5173");
  } else {
    dashboardWindow.loadFile(path.join(__dirname, "../renderer/index.html"));
  }

  dashboardWindow.on("closed", () => {
    dashboardWindow = null;
  });
};

app.whenReady().then(() => {
  registerIpcHandlers();
  createDashboardWindow();
  restoreWidgets();
});

app.on("window-all-closed", () => {
  // macOS: 대시보드를 닫아도 앱 유지 (위젯 계속 표시)
});

app.on("activate", () => {
  if (!dashboardWindow) {
    createDashboardWindow();
  }
});
```

- [ ] **Step 3: 빌드 확인**

Run: `cd ~/Desktop/proejct-mac-widget && npx tsc -p tsconfig.electron.json`
Expected: 에러 없이 컴파일 완료, `dist/main/` 디렉토리에 JS 파일 생성

- [ ] **Step 4: 커밋**

```bash
git add electron/ipcHandlers.ts electron/main.ts
git commit -m "feat: add IPC handlers and wire up main process"
```

---

## Task 8: React 대시보드 — useWidgets 훅

**Files:**
- Create: `src/hooks/useWidgets.ts`
- Create: `src/types/electron.d.ts`

- [ ] **Step 1: electronAPI 타입 선언 작성**

```ts
// src/types/electron.d.ts
import type { ActiveWidget, WidgetConfig } from "./widget";

interface ImportResult {
  success: boolean;
  error?: string;
  folderName?: string;
}

interface ActionResult {
  success: boolean;
  error?: string;
  widget?: ActiveWidget;
}

interface InstalledWidgetInfo {
  folderName: string;
  config: WidgetConfig;
}

interface ElectronAPI {
  getInstalledWidgets: () => Promise<InstalledWidgetInfo[]>;
  getActiveWidgets: () => Promise<ActiveWidget[]>;
  importWidget: () => Promise<ImportResult>;
  removeWidget: (folderName: string) => Promise<ActionResult>;
  activateWidget: (folderName: string) => Promise<ActionResult>;
  deactivateWidget: (widgetId: string) => Promise<ActionResult>;
  updateWidgetOptions: (widgetId: string, options: Record<string, unknown>) => Promise<ActionResult>;
  onWidgetsChanged: (callback: () => void) => () => void;
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}

export {};
```

- [ ] **Step 2: useWidgets 훅 작성**

```ts
// src/hooks/useWidgets.ts
import { useState, useEffect, useCallback } from "react";
import type { ActiveWidget, WidgetConfig } from "@/types/widget";

interface InstalledWidgetInfo {
  folderName: string;
  config: WidgetConfig;
}

export const useWidgets = () => {
  const [installed, setInstalled] = useState<InstalledWidgetInfo[]>([]);
  const [active, setActive] = useState<ActiveWidget[]>([]);

  const refresh = useCallback(async () => {
    const [installedData, activeData] = await Promise.all([
      window.electronAPI.getInstalledWidgets(),
      window.electronAPI.getActiveWidgets(),
    ]);
    setInstalled(installedData);
    setActive(activeData);
  }, []);

  useEffect(() => {
    refresh();
    const unsubscribe = window.electronAPI.onWidgetsChanged(() => {
      refresh();
    });
    return unsubscribe;
  }, [refresh]);

  const importWidget = useCallback(async () => {
    const result = await window.electronAPI.importWidget();
    return result;
  }, []);

  const removeWidget = useCallback(async (folderName: string) => {
    await window.electronAPI.removeWidget(folderName);
  }, []);

  const activateWidget = useCallback(async (folderName: string) => {
    await window.electronAPI.activateWidget(folderName);
  }, []);

  const deactivateWidget = useCallback(async (widgetId: string) => {
    await window.electronAPI.deactivateWidget(widgetId);
  }, []);

  const updateWidgetOptions = useCallback(async (widgetId: string, options: Record<string, unknown>) => {
    await window.electronAPI.updateWidgetOptions(widgetId, options);
  }, []);

  return {
    installed,
    active,
    importWidget,
    removeWidget,
    activateWidget,
    deactivateWidget,
    updateWidgetOptions,
  };
};
```

- [ ] **Step 3: 커밋**

```bash
git add src/hooks/useWidgets.ts src/types/electron.d.ts
git commit -m "feat: add useWidgets hook and electronAPI type declarations"
```

---

## Task 9: React 대시보드 — 사이드바 + 레이아웃

**Files:**
- Create: `src/components/Sidebar.tsx`
- Modify: `src/App.tsx`

- [ ] **Step 1: Sidebar 컴포넌트 작성**

```tsx
// src/components/Sidebar.tsx
import { useState } from "react";

export type Page = "installed" | "active" | "import";

interface SidebarProps {
  currentPage: Page;
  onNavigate: (page: Page) => void;
}

const MENU_ITEMS: { page: Page; label: string; icon: string }[] = [
  { page: "installed", label: "내 위젯", icon: "📦" },
  { page: "active", label: "활성 위젯", icon: "⚙️" },
  { page: "import", label: "Import", icon: "➕" },
];

const sidebarStyle: React.CSSProperties = {
  width: 220,
  backgroundColor: "#1a1a2e",
  padding: 16,
  display: "flex",
  flexDirection: "column",
  gap: 8,
  borderRight: "1px solid #333",
};

const logoStyle: React.CSSProperties = {
  color: "#fff",
  fontWeight: "bold",
  fontSize: 14,
  marginBottom: 16,
  padding: "0 4px",
};

const menuItemStyle = (isActive: boolean): React.CSSProperties => ({
  padding: "10px 12px",
  borderRadius: 8,
  color: isActive ? "#fff" : "#ccc",
  backgroundColor: isActive ? "#3a3a5c" : "transparent",
  border: isActive ? "1px solid #6c63ff" : "1px solid transparent",
  cursor: "pointer",
  fontSize: 13,
  transition: "all 0.15s",
});

export const Sidebar = ({ currentPage, onNavigate }: SidebarProps) => {
  return (
    <div style={sidebarStyle}>
      <div style={logoStyle}>🔧 Widget Manager</div>
      {MENU_ITEMS.map((item) => (
        <div
          key={item.page}
          style={menuItemStyle(currentPage === item.page)}
          onClick={() => onNavigate(item.page)}
        >
          {item.icon} {item.label}
        </div>
      ))}
    </div>
  );
};
```

- [ ] **Step 2: App.tsx를 레이아웃으로 교체**

```tsx
// src/App.tsx
import { useState } from "react";
import { Sidebar, type Page } from "./components/Sidebar";
import { WidgetList } from "./components/WidgetList";
import { ActiveWidgets } from "./components/ActiveWidgets";
import { ImportWidget } from "./components/ImportWidget";
import { useWidgets } from "./hooks/useWidgets";

const appStyle: React.CSSProperties = {
  display: "flex",
  height: "100vh",
  backgroundColor: "#0f0f1a",
  fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif",
};

const mainStyle: React.CSSProperties = {
  flex: 1,
  padding: 24,
  overflowY: "auto",
};

export const App = () => {
  const [currentPage, setCurrentPage] = useState<Page>("installed");
  const widgets = useWidgets();

  return (
    <div style={appStyle}>
      <Sidebar currentPage={currentPage} onNavigate={setCurrentPage} />
      <div style={mainStyle}>
        {currentPage === "installed" && (
          <WidgetList
            widgets={widgets.installed}
            onActivate={widgets.activateWidget}
            onRemove={widgets.removeWidget}
          />
        )}
        {currentPage === "active" && (
          <ActiveWidgets
            widgets={widgets.active}
            installed={widgets.installed}
            onDeactivate={widgets.deactivateWidget}
            onUpdateOptions={widgets.updateWidgetOptions}
          />
        )}
        {currentPage === "import" && (
          <ImportWidget onImport={widgets.importWidget} />
        )}
      </div>
    </div>
  );
};
```

- [ ] **Step 3: 커밋**

```bash
git add src/components/Sidebar.tsx src/App.tsx
git commit -m "feat: add sidebar navigation and app layout"
```

---

## Task 10: React 대시보드 — WidgetCard + WidgetList

**Files:**
- Create: `src/components/WidgetCard.tsx`
- Create: `src/components/WidgetList.tsx`

- [ ] **Step 1: WidgetCard 작성**

```tsx
// src/components/WidgetCard.tsx
import type { WidgetConfig } from "@/types/widget";

interface WidgetCardProps {
  name: string;
  config: WidgetConfig;
  actions: { label: string; onClick: () => void; primary?: boolean }[];
}

const cardStyle: React.CSSProperties = {
  backgroundColor: "#1a1a2e",
  borderRadius: 10,
  padding: 16,
  border: "1px solid #333",
};

const nameStyle: React.CSSProperties = {
  color: "#6c63ff",
  fontSize: 14,
  fontWeight: 600,
};

const metaStyle: React.CSSProperties = {
  color: "#888",
  fontSize: 12,
  marginTop: 4,
};

const actionsStyle: React.CSSProperties = {
  display: "flex",
  gap: 6,
  marginTop: 12,
};

const buttonStyle = (primary?: boolean): React.CSSProperties => ({
  background: primary ? "#6c63ff" : "#2d2d44",
  color: primary ? "#fff" : "#ccc",
  padding: "4px 10px",
  borderRadius: 6,
  fontSize: 11,
  border: "none",
  cursor: "pointer",
});

export const WidgetCard = ({ name, config, actions }: WidgetCardProps) => {
  return (
    <div style={cardStyle}>
      <div style={nameStyle}>{config.name}</div>
      <div style={metaStyle}>
        {config.defaultSize.width}×{config.defaultSize.height} · v{config.version}
      </div>
      {config.description && (
        <div style={{ ...metaStyle, marginTop: 6 }}>{config.description}</div>
      )}
      <div style={actionsStyle}>
        {actions.map((action) => (
          <button key={action.label} style={buttonStyle(action.primary)} onClick={action.onClick}>
            {action.label}
          </button>
        ))}
      </div>
    </div>
  );
};
```

- [ ] **Step 2: WidgetList 작성**

```tsx
// src/components/WidgetList.tsx
import type { WidgetConfig } from "@/types/widget";
import { WidgetCard } from "./WidgetCard";

interface InstalledWidgetInfo {
  folderName: string;
  config: WidgetConfig;
}

interface WidgetListProps {
  widgets: InstalledWidgetInfo[];
  onActivate: (folderName: string) => void;
  onRemove: (folderName: string) => void;
}

const titleStyle: React.CSSProperties = {
  color: "#fff",
  fontSize: 18,
  fontWeight: "bold",
  marginBottom: 20,
};

const gridStyle: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))",
  gap: 12,
};

const emptyStyle: React.CSSProperties = {
  color: "#888",
  fontSize: 14,
  textAlign: "center",
  marginTop: 60,
};

export const WidgetList = ({ widgets, onActivate, onRemove }: WidgetListProps) => {
  return (
    <div>
      <div style={titleStyle}>내 위젯</div>
      {widgets.length === 0 ? (
        <div style={emptyStyle}>Import된 위젯이 없습니다. Import 메뉴에서 위젯을 추가해보세요.</div>
      ) : (
        <div style={gridStyle}>
          {widgets.map((w) => (
            <WidgetCard
              key={w.folderName}
              name={w.folderName}
              config={w.config}
              actions={[
                { label: "배치", onClick: () => onActivate(w.folderName), primary: true },
                { label: "제거", onClick: () => onRemove(w.folderName) },
              ]}
            />
          ))}
        </div>
      )}
    </div>
  );
};
```

- [ ] **Step 3: 커밋**

```bash
git add src/components/WidgetCard.tsx src/components/WidgetList.tsx
git commit -m "feat: add WidgetCard and WidgetList components"
```

---

## Task 11: React 대시보드 — ActiveWidgets + WidgetSettings

**Files:**
- Create: `src/components/ActiveWidgets.tsx`
- Create: `src/components/WidgetSettings.tsx`
- Create: `src/components/OptionField.tsx`

- [ ] **Step 1: OptionField 작성**

```tsx
// src/components/OptionField.tsx
import type { WidgetOption } from "@/types/widget";

interface OptionFieldProps {
  option: WidgetOption;
  value: string | number | boolean;
  onChange: (key: string, value: string | number | boolean) => void;
}

const fieldStyle: React.CSSProperties = {
  marginBottom: 12,
};

const labelStyle: React.CSSProperties = {
  color: "#ccc",
  fontSize: 12,
  marginBottom: 4,
  display: "block",
};

const inputStyle: React.CSSProperties = {
  background: "#2d2d44",
  border: "1px solid #444",
  borderRadius: 6,
  color: "#fff",
  padding: "6px 10px",
  fontSize: 13,
  width: "100%",
  boxSizing: "border-box",
};

export const OptionField = ({ option, value, onChange }: OptionFieldProps) => {
  const handleChange = (newValue: string | number | boolean) => {
    onChange(option.key, newValue);
  };

  return (
    <div style={fieldStyle}>
      <label style={labelStyle}>{option.label}</label>
      {option.type === "select" && (
        <select
          style={inputStyle}
          value={String(value)}
          onChange={(e) => handleChange(e.target.value)}
        >
          {option.choices?.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      )}
      {option.type === "color" && (
        <input
          type="color"
          value={String(value)}
          onChange={(e) => handleChange(e.target.value)}
          style={{ ...inputStyle, padding: 2, height: 36 }}
        />
      )}
      {option.type === "text" && (
        <input
          type="text"
          style={inputStyle}
          value={String(value)}
          onChange={(e) => handleChange(e.target.value)}
        />
      )}
      {option.type === "number" && (
        <input
          type="number"
          style={inputStyle}
          value={Number(value)}
          onChange={(e) => handleChange(Number(e.target.value))}
        />
      )}
      {option.type === "toggle" && (
        <input
          type="checkbox"
          checked={Boolean(value)}
          onChange={(e) => handleChange(e.target.checked)}
        />
      )}
    </div>
  );
};
```

- [ ] **Step 2: WidgetSettings 작성**

```tsx
// src/components/WidgetSettings.tsx
import type { WidgetOption } from "@/types/widget";
import { OptionField } from "./OptionField";

interface WidgetSettingsProps {
  widgetId: string;
  widgetName: string;
  options: WidgetOption[];
  currentValues: Record<string, string | number | boolean>;
  onUpdateOption: (widgetId: string, options: Record<string, unknown>) => void;
  onClose: () => void;
}

const panelStyle: React.CSSProperties = {
  backgroundColor: "#1a1a2e",
  borderRadius: 10,
  padding: 20,
  border: "1px solid #333",
  marginTop: 16,
};

const headerStyle: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: 16,
};

const titleStyle: React.CSSProperties = {
  color: "#fff",
  fontSize: 14,
  fontWeight: 600,
};

const closeButtonStyle: React.CSSProperties = {
  background: "none",
  border: "none",
  color: "#888",
  fontSize: 16,
  cursor: "pointer",
};

export const WidgetSettings = ({
  widgetId,
  widgetName,
  options,
  currentValues,
  onUpdateOption,
  onClose,
}: WidgetSettingsProps) => {
  const handleChange = (key: string, value: string | number | boolean) => {
    onUpdateOption(widgetId, { [key]: value });
  };

  return (
    <div style={panelStyle}>
      <div style={headerStyle}>
        <div style={titleStyle}>{widgetName} 설정</div>
        <button style={closeButtonStyle} onClick={onClose}>✕</button>
      </div>
      {options.length === 0 ? (
        <div style={{ color: "#888", fontSize: 13 }}>설정 항목이 없습니다.</div>
      ) : (
        options.map((opt) => (
          <OptionField
            key={opt.key}
            option={opt}
            value={currentValues[opt.key] ?? opt.default}
            onChange={handleChange}
          />
        ))
      )}
    </div>
  );
};
```

- [ ] **Step 3: ActiveWidgets 작성**

```tsx
// src/components/ActiveWidgets.tsx
import { useState } from "react";
import type { ActiveWidget, WidgetConfig } from "@/types/widget";
import { WidgetSettings } from "./WidgetSettings";

interface InstalledWidgetInfo {
  folderName: string;
  config: WidgetConfig;
}

interface ActiveWidgetsProps {
  widgets: ActiveWidget[];
  installed: InstalledWidgetInfo[];
  onDeactivate: (widgetId: string) => void;
  onUpdateOptions: (widgetId: string, options: Record<string, unknown>) => void;
}

const titleStyle: React.CSSProperties = {
  color: "#fff",
  fontSize: 18,
  fontWeight: "bold",
  marginBottom: 20,
};

const listStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: 10,
};

const itemStyle: React.CSSProperties = {
  backgroundColor: "#1a1a2e",
  borderRadius: 10,
  padding: 14,
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  border: "1px solid #333",
};

const buttonStyle = (primary?: boolean): React.CSSProperties => ({
  background: primary ? "#6c63ff" : "#2d2d44",
  color: primary ? "#fff" : "#ccc",
  padding: "4px 10px",
  borderRadius: 6,
  fontSize: 11,
  border: "none",
  cursor: "pointer",
});

const emptyStyle: React.CSSProperties = {
  color: "#888",
  fontSize: 14,
  textAlign: "center",
  marginTop: 60,
};

export const ActiveWidgets = ({ widgets, installed, onDeactivate, onUpdateOptions }: ActiveWidgetsProps) => {
  const [settingsForId, setSettingsForId] = useState<string | null>(null);

  const getConfig = (widgetName: string): WidgetConfig | undefined =>
    installed.find((w) => w.folderName === widgetName)?.config;

  return (
    <div>
      <div style={titleStyle}>활성 위젯</div>
      {widgets.length === 0 ? (
        <div style={emptyStyle}>배치된 위젯이 없습니다. 내 위젯에서 배치해보세요.</div>
      ) : (
        <div style={listStyle}>
          {widgets.map((w) => {
            const config = getConfig(w.widgetName);
            return (
              <div key={w.id}>
                <div style={itemStyle}>
                  <div>
                    <div style={{ color: "#fff", fontSize: 13 }}>{config?.name ?? w.widgetName}</div>
                    <div style={{ color: "#888", fontSize: 11 }}>
                      {w.size.width}×{w.size.height} · ({w.position.x}, {w.position.y})
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button
                      style={buttonStyle(true)}
                      onClick={() => setSettingsForId(settingsForId === w.id ? null : w.id)}
                    >
                      설정
                    </button>
                    <button style={buttonStyle()} onClick={() => onDeactivate(w.id)}>
                      제거
                    </button>
                  </div>
                </div>
                {settingsForId === w.id && config && (
                  <WidgetSettings
                    widgetId={w.id}
                    widgetName={config.name}
                    options={config.options ?? []}
                    currentValues={w.options}
                    onUpdateOption={onUpdateOptions}
                    onClose={() => setSettingsForId(null)}
                  />
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
```

- [ ] **Step 4: 커밋**

```bash
git add src/components/OptionField.tsx src/components/WidgetSettings.tsx src/components/ActiveWidgets.tsx
git commit -m "feat: add ActiveWidgets with inline settings panel"
```

---

## Task 12: React 대시보드 — ImportWidget

**Files:**
- Create: `src/components/ImportWidget.tsx`

- [ ] **Step 1: ImportWidget 작성**

```tsx
// src/components/ImportWidget.tsx
import { useState } from "react";

interface ImportWidgetProps {
  onImport: () => Promise<{ success: boolean; error?: string }>;
}

const titleStyle: React.CSSProperties = {
  color: "#fff",
  fontSize: 18,
  fontWeight: "bold",
  marginBottom: 20,
};

const containerStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  marginTop: 40,
};

const dropZoneStyle: React.CSSProperties = {
  backgroundColor: "#1a1a2e",
  border: "2px dashed #444",
  borderRadius: 12,
  padding: "60px 40px",
  textAlign: "center",
  cursor: "pointer",
  transition: "border-color 0.15s",
  width: "100%",
  maxWidth: 500,
};

const iconStyle: React.CSSProperties = {
  fontSize: 40,
  marginBottom: 12,
};

const descStyle: React.CSSProperties = {
  color: "#888",
  fontSize: 13,
  marginTop: 8,
};

const errorStyle: React.CSSProperties = {
  color: "#ff6b6b",
  fontSize: 13,
  marginTop: 16,
};

const successStyle: React.CSSProperties = {
  color: "#51cf66",
  fontSize: 13,
  marginTop: 16,
};

export const ImportWidget = ({ onImport }: ImportWidgetProps) => {
  const [status, setStatus] = useState<{ type: "idle" | "success" | "error"; message?: string }>({
    type: "idle",
  });

  const handleImport = async () => {
    setStatus({ type: "idle" });
    const result = await onImport();
    if (result.success) {
      setStatus({ type: "success", message: "위젯을 성공적으로 추가했습니다!" });
    } else if (result.error !== "cancelled") {
      setStatus({ type: "error", message: result.error });
    }
  };

  return (
    <div>
      <div style={titleStyle}>Import</div>
      <div style={containerStyle}>
        <div style={dropZoneStyle} onClick={handleImport}>
          <div style={iconStyle}>📂</div>
          <div style={{ color: "#fff", fontSize: 15 }}>위젯 폴더를 선택하세요</div>
          <div style={descStyle}>
            index.html과 config.json이 포함된 폴더를 선택해주세요
          </div>
        </div>
        {status.type === "error" && <div style={errorStyle}>{status.message}</div>}
        {status.type === "success" && <div style={successStyle}>{status.message}</div>}
      </div>
    </div>
  );
};
```

- [ ] **Step 2: 커밋**

```bash
git add src/components/ImportWidget.tsx
git commit -m "feat: add ImportWidget component"
```

---

## Task 13: 통합 테스트 — 앱 실행 및 E2E 검증

**Files:**
- Create: `test-widgets/sample-clock/index.html`
- Create: `test-widgets/sample-clock/config.json`
- Create: `test-widgets/sample-clock/script.js`

- [ ] **Step 1: 샘플 시계 위젯 작성 — config.json**

```json
{
  "name": "Sample Clock",
  "version": "1.0.0",
  "description": "테스트용 디지털 시계 위젯",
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

- [ ] **Step 2: 샘플 시계 위젯 작성 — index.html**

```html
<!-- test-widgets/sample-clock/index.html -->
<!DOCTYPE html>
<html>
<head>
  <style>
    * { margin: 0; padding: 0; }
    body {
      background: transparent;
      display: flex;
      align-items: center;
      justify-content: center;
      height: 100vh;
      font-family: -apple-system, BlinkMacSystemFont, sans-serif;
      -webkit-app-region: drag;
    }
    #clock {
      font-size: 48px;
      font-weight: 200;
      letter-spacing: 2px;
    }
  </style>
</head>
<body>
  <div id="clock"></div>
  <script src="script.js"></script>
</body>
</html>
```

- [ ] **Step 3: 샘플 시계 위젯 작성 — script.js**

```js
// test-widgets/sample-clock/script.js
const clockEl = document.getElementById("clock");
let format = "24h";
let color = "#ffffff";

const updateClock = () => {
  const now = new Date();
  let hours = now.getHours();
  const minutes = String(now.getMinutes()).padStart(2, "0");
  const seconds = String(now.getSeconds()).padStart(2, "0");

  if (format === "12h") {
    const ampm = hours >= 12 ? "PM" : "AM";
    hours = hours % 12 || 12;
    clockEl.textContent = `${hours}:${minutes}:${seconds} ${ampm}`;
  } else {
    clockEl.textContent = `${String(hours).padStart(2, "0")}:${minutes}:${seconds}`;
  }
  clockEl.style.color = color;
};

const init = async () => {
  if (window.widget) {
    const options = await window.widget.getOptions();
    format = options.format || "24h";
    color = options.color || "#ffffff";

    window.widget.onOptionsChange((newOptions) => {
      format = newOptions.format || format;
      color = newOptions.color || color;
      updateClock();
    });
  }
  updateClock();
  setInterval(updateClock, 1000);
};

init();
```

- [ ] **Step 4: 앱 빌드 및 실행**

Run: `cd ~/Desktop/proejct-mac-widget && npx tsc -p tsconfig.electron.json && npx concurrently "npx vite" "npx wait-on http://localhost:5173 && npx electron ."`

검증 항목:
1. 대시보드 창이 열리고 사이드바+메인 레이아웃이 보임
2. Import 메뉴에서 `test-widgets/sample-clock` 폴더를 선택하면 위젯이 추가됨
3. 내 위젯에서 "배치" 클릭하면 배경화면에 투명 시계 위젯이 표시됨
4. 활성 위젯에서 "설정"을 열어 색상을 변경하면 시계 색상이 바뀜
5. 위젯 윈도우를 드래그해서 위치 이동 가능
6. 앱을 껐다 켜도 위젯이 복원됨

- [ ] **Step 5: 커밋**

```bash
git add test-widgets/
git commit -m "feat: add sample clock widget for testing"
```

---

## Task 14: 최종 정리 및 빌드 검증

- [ ] **Step 1: .gitignore에 dist 확인**

dist/ 가 .gitignore에 있는지 확인. 없으면 추가.

- [ ] **Step 2: 전체 빌드 확인**

Run: `cd ~/Desktop/proejct-mac-widget && yarn build:renderer && npx tsc -p tsconfig.electron.json`
Expected: 에러 없이 빌드 완료

- [ ] **Step 3: 최종 커밋 및 push**

```bash
git add -A
git commit -m "chore: final cleanup and build verification"
git push origin main
```
