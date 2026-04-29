import { useState } from "react";
import { WorkspaceNav, type Tab } from "./workspace/WorkspaceNav";
import { UsageTab } from "./workspace/UsageTab";
import { PanelsTab } from "./workspace/PanelsTab";
import { RetailerTab } from "./workspace/RetailerTab";
import { BatteryTab } from "./workspace/BatteryTab";
import { RawTab } from "./workspace/RawTab";
import { ImpactTab } from "./workspace/ImpactTab";
import { WorkspaceTab } from "./workspace/WorkspaceTab";
import type { Workspace } from "@/lib/csvParser";
import { loadWorkspace } from "@/lib/csvParser";

interface WorkspacePageProps {
  workspace: Workspace;
}

const TABS: Tab[] = [
  { id: "usage", label: "Usage" },
  { id: "panels", label: "Panels" },
  { id: "retailer", label: "Retailer" },
  { id: "battery", label: "Battery" },
  { id: "impact", label: "Impact" },
  { id: "raw", label: "Raw Data" },
  { id: "workspace", label: "Workspace" },
];

function WorkspacePage({ workspace: initialWorkspace }: WorkspacePageProps) {
  const [activeTab, setActiveTab] = useState("usage");
  const [workspace, setWorkspace] = useState(initialWorkspace);

  const reloadWorkspace = () => {
    const ws = loadWorkspace(workspace.fileName);
    if (ws) setWorkspace(ws);
  };

  const renderTab = () => {
    switch (activeTab) {
      case "usage":
        return <UsageTab workspace={workspace} />;
      case "panels":
        return <PanelsTab workspace={workspace} onUpdate={reloadWorkspace} />;
      case "retailer":
        return <RetailerTab workspace={workspace} onUpdate={reloadWorkspace} />;
      case "battery":
        return <BatteryTab />;
      case "raw":
        return <RawTab workspace={workspace} />;
      case "impact":
        return <ImpactTab workspace={workspace} />;
      case "workspace":
        return <WorkspaceTab workspace={workspace} />;
      default:
        return null;
    }
  };

  return (
    <div className="flex min-h-screen bg-background p-4">
      <WorkspaceNav
        tabs={TABS}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      <div className="flex-1 pl-6">
        <div className="text-center space-y-2 mb-6">
          <h1 className="text-4xl font-heading text-primary tracking-wider">Power</h1>
          <p className="text-muted-foreground font-body">{workspace.fileName}</p>
          <p className="text-sm text-muted-foreground">
            {workspace.data.startDate.toLocaleDateString()} -{" "}
            {workspace.data.endDate.toLocaleDateString()}
          </p>
        </div>

        {renderTab()}
      </div>
    </div>
  );
}

export default WorkspacePage;