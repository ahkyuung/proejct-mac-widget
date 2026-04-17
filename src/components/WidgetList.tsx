// src/components/WidgetList.tsx
import type { WidgetConfig } from "@/types/widget";
import { WidgetCard } from "./WidgetCard";

interface InstalledWidgetInfo {
  folderName: string;
  config: WidgetConfig;
}

interface WidgetListProps {
  widgets: InstalledWidgetInfo[];
  onActivate: (folderName: string) => void;
  onRemove: (folderName: string) => void;
}

const titleStyle: React.CSSProperties = {
  color: "#fff",
  fontSize: 18,
  fontWeight: "bold",
  marginBottom: 20,
};

const gridStyle: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))",
  gap: 12,
};

const emptyStyle: React.CSSProperties = {
  color: "#888",
  fontSize: 14,
  textAlign: "center",
  marginTop: 60,
};

export const WidgetList = ({ widgets, onActivate, onRemove }: WidgetListProps) => {
  return (
    <div>
      <div style={titleStyle}>내 위젯</div>
      {widgets.length === 0 ? (
        <div style={emptyStyle}>Import된 위젯이 없습니다. Import 메뉴에서 위젯을 추가해보세요.</div>
      ) : (
        <div style={gridStyle}>
          {widgets.map((w) => (
            <WidgetCard
              key={w.folderName}
              name={w.folderName}
              config={w.config}
              actions={[
                { label: "배치", onClick: () => onActivate(w.folderName), primary: true },
                { label: "제거", onClick: () => onRemove(w.folderName) },
              ]}
            />
          ))}
        </div>
      )}
    </div>
  );
};
