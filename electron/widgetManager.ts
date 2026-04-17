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
