import { Button } from "@/components/ui/button";

export interface Tab {
  id: string;
  label: string;
}

interface WorkspaceNavProps {
  tabs: Tab[];
  activeTab: string;
  onTabChange: (tabId: string) => void;
  bottomContent?: React.ReactNode;
}

export function WorkspaceNav({ tabs, activeTab, onTabChange, bottomContent }: WorkspaceNavProps) {
  return (
    <div className="w-48 shrink-0 space-y-1 pr-4 border-r flex flex-col justify-between h-full">
      <div className="space-y-1">
        {tabs.map((tab) => (
          <Button
            key={tab.id}
            variant={activeTab === tab.id ? "default" : "ghost"}
            className="w-full justify-start"
            onClick={() => onTabChange(tab.id)}
          >
            {tab.label}
          </Button>
        ))}
      </div>
      {bottomContent && <div className="space-y-1">{bottomContent}</div>}
    </div>
  );
}