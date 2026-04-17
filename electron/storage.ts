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
  ensureDirectories();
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
