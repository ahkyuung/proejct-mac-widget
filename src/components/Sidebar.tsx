// src/components/Sidebar.tsx
import { useState } from "react";

export type Page = "installed" | "active" | "import";

interface SidebarProps {
  currentPage: Page;
  onNavigate: (page: Page) => void;
}

const MENU_ITEMS: { page: Page; label: string; icon: string }[] = [
  { page: "installed", label: "내 위젯", icon: "📦" },
  { page: "active", label: "활성 위젯", icon: "⚙️" },
  { page: "import", label: "Import", icon: "➕" },
];

const sidebarStyle: React.CSSProperties = {
  width: 220,
  backgroundColor: "#1a1a2e",
  padding: 16,
  display: "flex",
  flexDirection: "column",
  gap: 8,
  borderRight: "1px solid #333",
};

const logoStyle: React.CSSProperties = {
  color: "#fff",
  fontWeight: "bold",
  fontSize: 14,
  marginBottom: 16,
  padding: "0 4px",
};

const menuItemStyle = (isActive: boolean): React.CSSProperties => ({
  padding: "10px 12px",
  borderRadius: 8,
  color: isActive ? "#fff" : "#ccc",
  backgroundColor: isActive ? "#3a3a5c" : "transparent",
  border: isActive ? "1px solid #6c63ff" : "1px solid transparent",
  cursor: "pointer",
  fontSize: 13,
  transition: "all 0.15s",
});

export const Sidebar = ({ currentPage, onNavigate }: SidebarProps) => {
  return (
    <div style={sidebarStyle}>
      <div style={logoStyle}>🔧 Widget Manager</div>
      {MENU_ITEMS.map((item) => (
        <div
          key={item.page}
          style={menuItemStyle(currentPage === item.page)}
          onClick={() => onNavigate(item.page)}
        >
          {item.icon} {item.label}
        </div>
      ))}
    </div>
  );
};
