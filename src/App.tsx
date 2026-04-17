// src/App.tsx
import { useState } from "react";
import { Sidebar, type Page } from "./components/Sidebar";
import { WidgetList } from "./components/WidgetList";
import { ActiveWidgets } from "./components/ActiveWidgets";
import { ImportWidget } from "./components/ImportWidget";
import { useWidgets } from "./hooks/useWidgets";

const appStyle: React.CSSProperties = {
  display: "flex",
  height: "100vh",
  backgroundColor: "#0f0f1a",
  fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif",
};

const mainStyle: React.CSSProperties = {
  flex: 1,
  padding: 24,
  overflowY: "auto",
};

export const App = () => {
  const [currentPage, setCurrentPage] = useState<Page>("installed");
  const widgets = useWidgets();

  return (
    <div style={appStyle}>
      <Sidebar currentPage={currentPage} onNavigate={setCurrentPage} />
      <div style={mainStyle}>
        {currentPage === "installed" && (
          <WidgetList
            widgets={widgets.installed}
            onActivate={widgets.activateWidget}
            onRemove={widgets.removeWidget}
          />
        )}
        {currentPage === "active" && (
          <ActiveWidgets
            widgets={widgets.active}
            installed={widgets.installed}
            onDeactivate={widgets.deactivateWidget}
            onUpdateOptions={widgets.updateWidgetOptions}
          />
        )}
        {currentPage === "import" && (
          <ImportWidget onImport={widgets.importWidget} />
        )}
      </div>
    </div>
  );
};
