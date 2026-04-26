import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
} from "@/components/ui/chart";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import { UsageChart } from "@/components/UsageChart";
import type { Workspace } from "@/lib/csvParser";
import { updateWorkspace } from "@/lib/csvParser";

interface WorkspacePageProps {
  workspace: Workspace;
}

type Tab = "usage" | "panels" | "retailer" | "battery" | "raw";

const DEFAULT_PANEL_PROFILE = [
  0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0.1, 0.3, 0.5, 0.7, 0.9, 1.0, 0.9, 0.7,
  0.5, 0.3, 0.1, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0,
];

function WorkspacePage({ workspace }: WorkspacePageProps) {
  const [activeTab, setActiveTab] = useState<Tab>("usage");
  const [panelCount, setPanelCount] = useState(workspace.panelCount ?? 0);
  const [costKwh, setCostKwh] = useState(workspace.costKwh ?? 0);

  const handlePanelCountChange = (value: number) => {
    setPanelCount(value);
    const updated = { ...workspace, panelCount: value };
    updateWorkspace(updated);
  };

  const handleCostKwhChange = (value: number) => {
    setCostKwh(value);
    const updated = { ...workspace, costKwh: value };
    updateWorkspace(updated);
  };

  const panelData = DEFAULT_PANEL_PROFILE.map((profile, i) => ({
    time: `${Math.floor(i / 2)}:${i % 2 === 0 ? "00" : "30"}`,
    kwh: Math.round(profile * panelCount * 100) / 100,
  }));

  const panelConfig = {
    kwh: { label: "kWh", color: "#2563eb" },
  };

  const formatDate = (date: Date) => {
    return date.toISOString().split("T")[0];
  };

  return (
    <div className="flex min-h-screen bg-background p-4">
      <div className="w-48 shrink-0 space-y-1 pr-4 border-r">
        <Button
          variant={activeTab === "usage" ? "default" : "ghost"}
          className="w-full justify-start"
          onClick={() => setActiveTab("usage")}
        >
          Usage
        </Button>
        <Button
          variant={activeTab === "panels" ? "default" : "ghost"}
          className="w-full justify-start"
          onClick={() => setActiveTab("panels")}
        >
          Panels
        </Button>
        <Button
          variant={activeTab === "retailer" ? "default" : "ghost"}
          className="w-full justify-start"
          onClick={() => setActiveTab("retailer")}
        >
          Retailer
        </Button>
        <Button
          variant={activeTab === "battery" ? "default" : "ghost"}
          className="w-full justify-start"
          onClick={() => setActiveTab("battery")}
        >
          Battery
        </Button>
        <Button
          variant={activeTab === "raw" ? "default" : "ghost"}
          className="w-full justify-start"
          onClick={() => setActiveTab("raw")}
        >
          Raw Data
        </Button>
      </div>

      <div className="flex-1 pl-6">
        <div className="text-center space-y-2 mb-6">
          <h1 className="text-4xl font-heading text-primary tracking-wider">Power</h1>
          <p className="text-muted-foreground font-body">{workspace.fileName}</p>
          <p className="text-sm text-muted-foreground">
            {workspace.data.startDate.toLocaleDateString()} -{" "}
            {workspace.data.endDate.toLocaleDateString()}
          </p>
        </div>

        {activeTab === "usage" && <UsageChart workspace={workspace} />}

        {activeTab === "panels" && (
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Panel Count</CardTitle>
              </CardHeader>
              <CardContent>
                <Input
                  type="number"
                  value={panelCount}
                  onChange={(e) => handlePanelCountChange(Number(e.target.value))}
                  className="w-32"
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Expected Generation (kWh)</CardTitle>
              </CardHeader>
              <CardContent>
                <ChartContainer config={panelConfig} className="h-[300px] w-full">
                  <LineChart data={panelData} margin={{ top: 10, right: 30, left: 20, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="time" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} />
                    <ChartTooltip />
                    <Line
                      type="monotone"
                      dataKey="kwh"
                      stroke="#2563eb"
                      strokeWidth={2}
                      dot={false}
                    />
                  </LineChart>
                </ChartContainer>
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === "retailer" && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Cost per kWh</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  value={costKwh}
                  onChange={(e) => handleCostKwhChange(Number(e.target.value))}
                  className="w-32"
                />
                <span className="text-muted-foreground">cents</span>
              </div>
            </CardContent>
          </Card>
        )}

        {activeTab === "battery" && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Battery</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Coming soon...</p>
            </CardContent>
          </Card>
        )}

        {activeTab === "raw" && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Raw Data</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-auto max-h-[500px]">
                <table className="w-full text-sm">
                  <thead className="sticky top-0 bg-background">
                    <tr>
                      <th className="border p-1">Date</th>
                      {Array.from({ length: 48 }, (_, i) => (
                        <th key={i} className="border p-1">
                          {Math.floor(i / 2)}:{i % 2 === 0 ? "00" : "30"}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {workspace.data.data.map((row, rowIdx) => {
                      const date = new Date(workspace.data.startDate);
                      date.setDate(date.getDate() + rowIdx);
                      return (
                        <tr key={rowIdx}>
                          <td className="border p-1">{formatDate(date)}</td>
                          {row.map((val, colIdx) => (
                            <td key={colIdx} className="border p-1 text-right">
                              {val.toFixed(2)}
                            </td>
                          ))}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

export default WorkspacePage;