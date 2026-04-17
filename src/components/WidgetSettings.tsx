// src/components/WidgetSettings.tsx
import type { WidgetOption } from "@/types/widget";
import { OptionField } from "./OptionField";

interface WidgetSettingsProps {
  widgetId: string;
  widgetName: string;
  options: WidgetOption[];
  currentValues: Record<string, string | number | boolean>;
  onUpdateOption: (widgetId: string, options: Record<string, unknown>) => void;
  onClose: () => void;
}

const panelStyle: React.CSSProperties = {
  backgroundColor: "#1a1a2e",
  borderRadius: 10,
  padding: 20,
  border: "1px solid #333",
  marginTop: 16,
};

const headerStyle: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: 16,
};

const titleStyle: React.CSSProperties = {
  color: "#fff",
  fontSize: 14,
  fontWeight: 600,
};

const closeButtonStyle: React.CSSProperties = {
  background: "none",
  border: "none",
  color: "#888",
  fontSize: 16,
  cursor: "pointer",
};

export const WidgetSettings = ({
  widgetId,
  widgetName,
  options,
  currentValues,
  onUpdateOption,
  onClose,
}: WidgetSettingsProps) => {
  const handleChange = (key: string, value: string | number | boolean) => {
    onUpdateOption(widgetId, { [key]: value });
  };

  return (
    <div style={panelStyle}>
      <div style={headerStyle}>
        <div style={titleStyle}>{widgetName} 설정</div>
        <button style={closeButtonStyle} onClick={onClose}>✕</button>
      </div>
      {options.length === 0 ? (
        <div style={{ color: "#888", fontSize: 13 }}>설정 항목이 없습니다.</div>
      ) : (
        options.map((opt) => (
          <OptionField
            key={opt.key}
            option={opt}
            value={currentValues[opt.key] ?? opt.default}
            onChange={handleChange}
          />
        ))
      )}
    </div>
  );
};
