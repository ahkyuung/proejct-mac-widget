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
    // Deactivate all active instances of this widget before removing its package
    const state = readState();
    const activeInstances = state.activeWidgets.filter((w) => w.widgetName === folderName);
    for (const instance of activeInstances) {
      deactivateWidget(instance.id);
    }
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
