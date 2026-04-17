// src/components/ImportWidget.tsx
import { useState } from "react";

interface ImportWidgetProps {
  onImport: () => Promise<{ success: boolean; error?: string }>;
}

const titleStyle: React.CSSProperties = {
  color: "#fff",
  fontSize: 18,
  fontWeight: "bold",
  marginBottom: 20,
};

const containerStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  marginTop: 40,
};

const dropZoneStyle: React.CSSProperties = {
  backgroundColor: "#1a1a2e",
  border: "2px dashed #444",
  borderRadius: 12,
  padding: "60px 40px",
  textAlign: "center",
  cursor: "pointer",
  transition: "border-color 0.15s",
  width: "100%",
  maxWidth: 500,
};

const iconStyle: React.CSSProperties = {
  fontSize: 40,
  marginBottom: 12,
};

const descStyle: React.CSSProperties = {
  color: "#888",
  fontSize: 13,
  marginTop: 8,
};

const errorStyle: React.CSSProperties = {
  color: "#ff6b6b",
  fontSize: 13,
  marginTop: 16,
};

const successStyle: React.CSSProperties = {
  color: "#51cf66",
  fontSize: 13,
  marginTop: 16,
};

export const ImportWidget = ({ onImport }: ImportWidgetProps) => {
  const [status, setStatus] = useState<{ type: "idle" | "success" | "error"; message?: string }>({
    type: "idle",
  });

  const handleImport = async () => {
    setStatus({ type: "idle" });
    try {
      const result = await onImport();
      if (result.success) {
        setStatus({ type: "success", message: "위젯을 성공적으로 추가했습니다!" });
      } else if (result.error !== "cancelled") {
        setStatus({ type: "error", message: result.error });
      }
    } catch (err) {
      setStatus({
        type: "error",
        message: err instanceof Error ? err.message : "위젯 추가 중 오류가 발생했습니다.",
      });
    }
  };

  return (
    <div>
      <div style={titleStyle}>Import</div>
      <div style={containerStyle}>
        <div style={dropZoneStyle} onClick={handleImport}>
          <div style={iconStyle}>📂</div>
          <div style={{ color: "#fff", fontSize: 15 }}>위젯 폴더를 선택하세요</div>
          <div style={descStyle}>
            index.html과 config.json이 포함된 폴더를 선택해주세요
          </div>
        </div>
        {status.type === "error" && <div style={errorStyle}>{status.message}</div>}
        {status.type === "success" && <div style={successStyle}>{status.message}</div>}
      </div>
    </div>
  );
};
