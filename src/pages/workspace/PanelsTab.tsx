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
import { generateLinearCurve, type LinearCurveParams } from "@/lib/panel";

interface PanelsTabProps {
  workspace: Workspace;
}

interface CurveParams {
  firstLight: number;
  lastLight: number;
  maxValue: number;
  gradient: number;
}

export function PanelsTab({ workspace }: PanelsTabProps) {
  const [summer, setSummer] = useState<CurveParams>({
    firstLight: 11,
    lastLight: 42,
    maxValue: 0.35,
    gradient: 1.2,
  });
  const [winter, setWinter] = useState<CurveParams>({
    firstLight: 14,
    lastLight: 35,
    maxValue: 0.35,
    gradient: 1.8,
  });
  const [panelCount, setPanelCount] = useState(workspace.panelCount ?? 0);
  const [profile, setProfile] = useState<{ summer: number[]; winter: number[] } | null>(null);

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
    const summerRaw = generateLinearCurve(summer);
    const winterRaw = generateLinearCurve(winter);

    const scaledSummer = summerRaw.map((v) => v * panelCount);
    const scaledWinter = winterRaw.map((v) => v * panelCount);

    setProfile({ summer: scaledSummer, winter: scaledWinter });

    const updated = {
      ...workspace,
      panelCount,
      panelProfile: scaledSummer,
    };
    updateWorkspace(updated);
  };

  const handlePanelCountChange = (value: number) => {
    setPanelCount(value);
    const updated = { ...workspace, panelCount: value };
    updateWorkspace(updated);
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
                <label className="text-sm">Max Value (kWh)</label>
                <Input
                  type="number"
                  step="0.1"
                  value={summer.maxValue}
                  onChange={(e) => handleSummerChange("maxValue", Number(e.target.value))}
                />
              </div>
              <div>
                <label className="text-sm">Gradient (kWh per interval)</label>
                <Input
                  type="number"
                  step="0.01"
                  value={summer.gradient}
                  onChange={(e) => handleSummerChange("gradient", Number(e.target.value))}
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
                <label className="text-sm">Max Value (kWh)</label>
                <Input
                  type="number"
                  step="0.1"
                  value={winter.maxValue}
                  onChange={(e) => handleWinterChange("maxValue", Number(e.target.value))}
                />
              </div>
              <div>
                <label className="text-sm">Gradient (kWh per interval)</label>
                <Input
                  type="number"
                  step="0.01"
                  value={winter.gradient}
                  onChange={(e) => handleWinterChange("gradient", Number(e.target.value))}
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
    </div>
  );
}