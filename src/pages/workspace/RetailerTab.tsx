import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Workspace } from "@/lib/csvParser";
import { updateWorkspace } from "@/lib/csvParser";

interface RetailerTabProps {
  workspace: Workspace;
  onUpdate?: () => void;
}

export function RetailerTab({ workspace, onUpdate }: RetailerTabProps) {
  const [costKwh, setCostKwh] = useState(workspace.costKwh ?? 0);

  const handleChange = (value: number) => {
    setCostKwh(value);
    const updated = { ...workspace, costKwh: value };
    updateWorkspace(updated);
    onUpdate?.();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Cost per kWh</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-2">
          <Input
            type="number"
            value={costKwh}
            onChange={(e) => handleChange(Number(e.target.value))}
            className="w-32"
          />
          <span className="text-muted-foreground">cents</span>
        </div>
      </CardContent>
    </Card>
  );
}