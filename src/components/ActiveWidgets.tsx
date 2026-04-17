// src/components/ActiveWidgets.tsx
import { useState } from "react";
import type { ActiveWidget, WidgetConfig } from "@/types/widget";
import { WidgetSettings } from "./WidgetSettings";

interface InstalledWidgetInfo {
  folderName: string;
  config: WidgetConfig;
}

interface ActiveWidgetsProps {
  widgets: ActiveWidget[];
  installed: InstalledWidgetInfo[];
  onDeactivate: (widgetId: string) => void;
  onUpdateOptions: (widgetId: string, options: Record<string, unknown>) => void;
}

const titleStyle: React.CSSProperties = {
  color: "#fff",
  fontSize: 18,
  fontWeight: "bold",
  marginBottom: 20,
};

const listStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: 10,
};

const itemStyle: React.CSSProperties = {
  backgroundColor: "#1a1a2e",
  borderRadius: 10,
  padding: 14,
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  border: "1px solid #333",
};

const buttonStyle = (primary?: boolean): React.CSSProperties => ({
  background: primary ? "#6c63ff" : "#2d2d44",
  color: primary ? "#fff" : "#ccc",
  padding: "4px 10px",
  borderRadius: 6,
  fontSize: 11,
  border: "none",
  cursor: "pointer",
});

const emptyStyle: React.CSSProperties = {
  color: "#888",
  fontSize: 14,
  textAlign: "center",
  marginTop: 60,
};

export const ActiveWidgets = ({ widgets, installed, onDeactivate, onUpdateOptions }: ActiveWidgetsProps) => {
  const [settingsForId, setSettingsForId] = useState<string | null>(null);

  const getConfig = (widgetName: string): WidgetConfig | undefined =>
    installed.find((w) => w.folderName === widgetName)?.config;

  return (
    <div>
      <div style={titleStyle}>활성 위젯</div>
      {widgets.length === 0 ? (
        <div style={emptyStyle}>배치된 위젯이 없습니다. 내 위젯에서 배치해보세요.</div>
      ) : (
        <div style={listStyle}>
          {widgets.map((w) => {
            const config = getConfig(w.widgetName);
            return (
              <div key={w.id}>
                <div style={itemStyle}>
                  <div>
                    <div style={{ color: "#fff", fontSize: 13 }}>{config?.name ?? w.widgetName}</div>
                    <div style={{ color: "#888", fontSize: 11 }}>
                      {w.size.width}×{w.size.height} · ({w.position.x}, {w.position.y})
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button
                      style={buttonStyle(true)}
                      onClick={() => setSettingsForId(settingsForId === w.id ? null : w.id)}
                    >
                      설정
                    </button>
                    <button style={buttonStyle()} onClick={() => onDeactivate(w.id)}>
                      제거
                    </button>
                  </div>
                </div>
                {settingsForId === w.id && config && (
                  <WidgetSettings
                    widgetId={w.id}
                    widgetName={config.name}
                    options={config.options ?? []}
                    currentValues={w.options}
                    onUpdateOption={onUpdateOptions}
                    onClose={() => setSettingsForId(null)}
                  />
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
