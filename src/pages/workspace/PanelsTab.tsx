import { useState } from "react";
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
import type { Workspace } from "@/lib/csvParser";
import { updateWorkspace } from "@/lib/csvParser";
import { generateLinearCurve, interpolate } from "@/lib/panel";
import { GenerationChart } from "@/components/GenerationChart";
import { calculateYearImpact } from "./ImpactTab.calculations";

interface PanelsTabProps {
  workspace: Workspace;
  onUpdate?: () => void;
}

interface CurveParams {
  firstLight: number;
  lastLight: number;
  gradientPercent: number;
}

export function PanelsTab({ workspace, onUpdate }: PanelsTabProps) {
  const [wPerPanel, setWPerPanel] = useState(440);
  const [efficiency, setEfficiency] = useState(80);
  const [summer, setSummer] = useState<CurveParams>({
    firstLight: 11,
    lastLight: 42,
    gradientPercent: 20,
  });
  const [winter, setWinter] = useState<CurveParams>({
    firstLight: 14,
    lastLight: 35,
    gradientPercent: 10,
  });
  const [panelCount, setPanelCount] = useState(workspace.panelCount ?? 23);
  const [profile, setProfile] = useState<{ summer: number[]; winter: number[] } | null>(null);

  const maxValue = (wPerPanel / 1000) * 0.5 * (efficiency / 100);

  const timeToIndex = (time: string): number => {
    const [hours, minutes] = time.split(":").map(Number);
    return hours * 2 + (minutes >= 30 ? 1 : 0);
  };

  const indexToTime = (index: number): string => {
    const h = Math.floor(index / 2);
    const m = (index % 2) * 30;
    return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}`;
  };

  const handleSummerChange = (field: keyof CurveParams, value: number) => {
    setSummer({ ...summer, [field]: value });
  };

  const handleWinterChange = (field: keyof CurveParams, value: number) => {
    setWinter({ ...winter, [field]: value });
  };

  const handleGenerate = () => {
    const summerParams = {
      firstLight: summer.firstLight,
      lastLight: summer.lastLight,
      maxValue,
      gradientKw: maxValue*summer.gradientPercent/100,
    };
    const winterParams = {
      firstLight: winter.firstLight,
      lastLight: winter.lastLight,
      maxValue,
      gradientKw: maxValue*winter.gradientPercent/100,
    };

    const summerRaw = generateLinearCurve(summerParams);
    const winterRaw = generateLinearCurve(winterParams);

    const scaledSummer = summerRaw.map((v) => v * panelCount);
    const scaledWinter = winterRaw.map((v) => v * panelCount);

    setProfile({ summer: scaledSummer, winter: scaledWinter });

    const updated = {
      ...workspace,
      panelCount,
      panelProfile: scaledSummer,
      winterProfile: scaledWinter,
      generationData: undefined,
      yearImpact: undefined,
    };
    updateWorkspace(updated);
    onUpdate?.();
  };

  const handlePanelCountChange = (value: number) => {
    setPanelCount(value);
    const updated = { ...workspace, panelCount: value };
    updateWorkspace(updated);
  };

  const handleGenerateYear = () => {
    const start = workspace.data.startDate;
    const end = workspace.data.endDate;
    const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    const generation: number[][] = [];
    for (let d = 0; d <= days; d++) {
      const date = new Date(start.getTime() + d * 24 * 60 * 60 * 1000);
      generation.push(interpolate(date, workspace.panelProfile!, workspace.winterProfile!, start));
    }
    const updated = { ...workspace, generationData: generation };
    updateWorkspace(updated);

    // Calculate year impact data
    const yearImpact = calculateYearImpact(updated);
    if (yearImpact) {
      const finalUpdate = { ...updated, yearImpact };
      updateWorkspace(finalUpdate);
    }

    onUpdate?.();
  };

  const chartData = Array.from({ length: 24 }, (_, hour) => {
    const period = hour < 12 ? "am" : "pm";
    const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
    return {
      time: `${displayHour}${period}`,
      summer: profile ? profile.summer[hour * 2] : 0,
      winter: profile ? profile.winter[hour * 2] : 0,
    };
  });

  const chartConfig = {
    summer: { label: "Summer", color: "#f59e0b" },
    winter: { label: "Winter", color: "#3b82f6" },
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Panel Configuration</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <div>
              <label className="text-sm">Number of Panels</label>
              <Input
                type="number"
                value={panelCount}
                onChange={(e) => handlePanelCountChange(Number(e.target.value))}
                className="w-32"
              />
            </div>
            <div>
              <label className="text-sm">W per panel</label>
              <Input
                type="number"
                value={wPerPanel}
                onChange={(e) => setWPerPanel(Number(e.target.value))}
                className="w-32"
              />
            </div>
            <div>
              <label className="text-sm">Efficiency (%)</label>
              <Input
                type="number"
                value={efficiency}
                onChange={(e) => setEfficiency(Number(e.target.value))}
                className="w-32"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Optimal/Summer Curve</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div>
                <label className="text-sm">First Light</label>
                <Input
                  type="time"
                  value={indexToTime(summer.firstLight)}
                  onChange={(e) =>
                    handleSummerChange("firstLight", timeToIndex(e.target.value))
                  }
                />
              </div>
              <div>
                <label className="text-sm">Last Light</label>
                <Input
                  type="time"
                  value={indexToTime(summer.lastLight)}
                  onChange={(e) =>
                    handleSummerChange("lastLight", timeToIndex(e.target.value))
                  }
                />
              </div>
              <div>
                <label className="text-sm">Gradient (% of max per interval)</label>
                <Input
                  type="number"
                  step="5"
                  value={summer.gradientPercent}
                  onChange={(e) => handleSummerChange("gradientPercent", Number(e.target.value))}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Pessimistic/Winter Curve</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div>
                <label className="text-sm">First Light</label>
                <Input
                  type="time"
                  value={indexToTime(winter.firstLight)}
                  onChange={(e) =>
                    handleWinterChange("firstLight", timeToIndex(e.target.value))
                  }
                />
              </div>
              <div>
                <label className="text-sm">Last Light</label>
                <Input
                  type="time"
                  value={indexToTime(winter.lastLight)}
                  onChange={(e) =>
                    handleWinterChange("lastLight", timeToIndex(e.target.value))
                  }
                />
              </div>
              <div>
                <label className="text-sm">Gradient (% of max per interval)</label>
                <Input
                  type="number"
                  step="0.1"
                  value={winter.gradientPercent}
                  onChange={(e) => handleWinterChange("gradientPercent", Number(e.target.value))}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Button onClick={handleGenerate} className="w-full">
        Generate Curves
      </Button>

      {profile && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Expected Generation (kWh)</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[300px] w-full">
              <LineChart data={chartData} margin={{ top: 10, right: 30, left: 20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <ChartTooltip />
                <Line
                  type="monotone"
                  dataKey="summer"
                  stroke="#f59e0b"
                  strokeWidth={2}
                  dot={false}
                  name="Summer"
                />
                <Line
                  type="monotone"
                  dataKey="winter"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  dot={false}
                  name="Winter"
                />
              </LineChart>
            </ChartContainer>
          </CardContent>
        </Card>
      )}

      {profile && workspace.panelProfile && workspace.winterProfile && (
        <Button onClick={handleGenerateYear} className="w-full">
          Generate Year
        </Button>
      )}

      {workspace.generationData && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Generated Generation (kWh)</CardTitle>
          </CardHeader>
          <CardContent>
            <GenerationChart workspace={workspace} />
          </CardContent>
        </Card>
      )}
    </div>
  );
}