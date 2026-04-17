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

  const devServerUrl = process.env["VITE_DEV_SERVER_URL"];
  if (IS_DEV && devServerUrl) {
    dashboardWindow.loadURL(devServerUrl);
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
  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("activate", () => {
  if (!dashboardWindow) {
    createDashboardWindow();
  }
});
