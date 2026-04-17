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
