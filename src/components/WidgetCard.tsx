// src/components/WidgetCard.tsx
import type { WidgetConfig } from "@/types/widget";

interface WidgetCardProps {
  name: string;
  config: WidgetConfig;
  actions: { label: string; onClick: () => void; primary?: boolean }[];
}

const cardStyle: React.CSSProperties = {
  backgroundColor: "#1a1a2e",
  borderRadius: 10,
  padding: 16,
  border: "1px solid #333",
};

const nameStyle: React.CSSProperties = {
  color: "#6c63ff",
  fontSize: 14,
  fontWeight: 600,
};

const metaStyle: React.CSSProperties = {
  color: "#888",
  fontSize: 12,
  marginTop: 4,
};

const actionsStyle: React.CSSProperties = {
  display: "flex",
  gap: 6,
  marginTop: 12,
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

export const WidgetCard = ({ name, config, actions }: WidgetCardProps) => {
  return (
    <div style={cardStyle}>
      <div style={nameStyle}>{config.name}</div>
      {name !== config.name && (
        <div style={{ ...metaStyle, fontStyle: "italic" }}>{name}</div>
      )}
      <div style={metaStyle}>
        {config.defaultSize.width}×{config.defaultSize.height} · v{config.version}
      </div>
      {config.description && (
        <div style={{ ...metaStyle, marginTop: 6 }}>{config.description}</div>
      )}
      <div style={actionsStyle}>
        {actions.map((action) => (
          <button key={action.label} style={buttonStyle(action.primary)} onClick={action.onClick}>
            {action.label}
          </button>
        ))}
      </div>
    </div>
  );
};
