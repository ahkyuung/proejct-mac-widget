// src/components/OptionField.tsx
import type { WidgetOption } from "@/types/widget";

interface OptionFieldProps {
  option: WidgetOption;
  value: string | number | boolean;
  onChange: (key: string, value: string | number | boolean) => void;
}

const fieldStyle: React.CSSProperties = {
  marginBottom: 12,
};

const labelStyle: React.CSSProperties = {
  color: "#ccc",
  fontSize: 12,
  marginBottom: 4,
  display: "block",
};

const inputStyle: React.CSSProperties = {
  background: "#2d2d44",
  border: "1px solid #444",
  borderRadius: 6,
  color: "#fff",
  padding: "6px 10px",
  fontSize: 13,
  width: "100%",
  boxSizing: "border-box",
};

export const OptionField = ({ option, value, onChange }: OptionFieldProps) => {
  const handleChange = (newValue: string | number | boolean) => {
    onChange(option.key, newValue);
  };

  return (
    <div style={fieldStyle}>
      <label style={labelStyle}>{option.label}</label>
      {option.type === "select" && (
        <select
          style={inputStyle}
          value={String(value)}
          onChange={(e) => handleChange(e.target.value)}
        >
          {option.choices?.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      )}
      {option.type === "color" && (
        <input
          type="color"
          value={String(value)}
          onChange={(e) => handleChange(e.target.value)}
          style={{ ...inputStyle, padding: 2, height: 36 }}
        />
      )}
      {option.type === "text" && (
        <input
          type="text"
          style={inputStyle}
          value={String(value)}
          onChange={(e) => handleChange(e.target.value)}
        />
      )}
      {option.type === "number" && (
        <input
          type="number"
          style={inputStyle}
          value={Number(value)}
          onChange={(e) => {
            const raw = e.target.value;
            if (raw === "") return;
            handleChange(Number(raw));
          }}
        />
      )}
      {option.type === "toggle" && (
        <input
          type="checkbox"
          checked={Boolean(value)}
          onChange={(e) => handleChange(e.target.checked)}
        />
      )}
    </div>
  );
};
