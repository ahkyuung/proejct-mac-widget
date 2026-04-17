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
