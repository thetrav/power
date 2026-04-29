import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Workspace } from "@/lib/csvParser";
import { updateWorkspace, calculateYearlyTotals } from "@/lib/csvParser";

interface RetailerTabProps {
  workspace: Workspace;
  onUpdate?: () => void;
}

function formatCurrency(cents: number): string {
  return Math.round(cents / 100).toLocaleString();
}

export function RetailerTab({ workspace, onUpdate }: RetailerTabProps) {
  const [costKwh, setCostKwh] = useState(workspace.costKwh ?? 0);

  const handleChange = (value: number) => {
    setCostKwh(value);
    const updated = { ...workspace, costKwh: value };
    updateWorkspace(updated);
    onUpdate?.();
  };

  const yearlyTotals = calculateYearlyTotals(workspace);

  return (
    <div className="space-y-4">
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

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Yearly Cost</CardTitle>
        </CardHeader>
        <CardContent>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left p-2">Period</th>
                <th className="text-right p-2">Usage (kWh)</th>
                <th className="text-right p-2">Cost (cents/kWh)</th>
                <th className="text-right p-2">Total Cost</th>
              </tr>
            </thead>
            <tbody>
              {yearlyTotals.map((yearData, idx) => {
                const totalCost = Math.round(yearData.total * costKwh);
                return (
                  <tr key={idx} className="border-b">
                    <td className="p-2">
                      {yearData.startDate.toLocaleDateString()} - {yearData.endDate.toLocaleDateString()}
                    </td>
                    <td className="text-right p-2">
                      {Math.round(yearData.total).toLocaleString()}
                    </td>
                    <td className="text-right p-2">{costKwh}</td>
                    <td className="text-right p-2 font-semibold">
                      ${formatCurrency(totalCost)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}