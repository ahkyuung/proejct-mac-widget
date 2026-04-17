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
