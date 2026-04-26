import { Button } from "@/components/ui/button";

export interface Tab {
  id: string;
  label: string;
}

interface WorkspaceNavProps {
  tabs: Tab[];
  activeTab: string;
  onTabChange: (tabId: string) => void;
}

export function WorkspaceNav({ tabs, activeTab, onTabChange }: WorkspaceNavProps) {
  return (
    <div className="w-48 shrink-0 space-y-1 pr-4 border-r">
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
  );
}