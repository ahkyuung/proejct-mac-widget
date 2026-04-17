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
