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
