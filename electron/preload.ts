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
