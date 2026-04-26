import { useMemo, useState } from "react";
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
import { Button } from "@/components/ui/button";
import type { Workspace } from "@/lib/csvParser";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

interface ImpactDataPoint {
  day: number;
  month: string;
  usage1: number;
  usage2: number;
  generation: number;
}

function prepareImpactData(workspace: Workspace, monthIndex: number): ImpactDataPoint[] {
  const { startDate, data } = workspace.data;
  const generationData = workspace.generationData;
  if (!generationData) return [];

  const startYear = startDate.getFullYear();
  const daysInMonth = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (monthIndex === 1 && ((startYear % 4 === 0 && startYear % 100 !== 0) || startYear % 400 === 0)) {
    daysInMonth[1] = 29;
  }

  const result: ImpactDataPoint[] = [];
  const monthStartDay = monthIndex === 0 ? 0 : daysInMonth.slice(0, monthIndex).reduce((a, b) => a + b, 0);

  for (let day = 0; day < daysInMonth[monthIndex]; day++) {
    const dayOffset = monthStartDay + day;
    if (dayOffset >= data.length || dayOffset >= generationData.length) break;

    const usageRow = data[dayOffset];
    const generationRow = generationData[dayOffset];

    if (day + 1 < daysInMonth[monthIndex]) {
      const nextUsageRow = data[dayOffset + 1];
      for (let interval = 0; interval < 48; interval++) {
        const hour = Math.floor(interval / 2);
        const minute = (interval % 2) * 30;
        const timeLabel = `${hour.toString().padStart(2, "0")}:${minute.toString().padStart(2, "0")}`;

        result.push({
          day: day * 48 + interval,
          month: `${MONTHS[monthIndex]} ${day + 1} ${timeLabel}`,
          usage1: Math.round(usageRow[interval] * 100) / 100,
          usage2: Math.round(nextUsageRow[interval] * 100) / 100,
          generation: Math.round(generationRow[interval] * 100) / 100,
        });
      }
    }
  }

  return result;
}

interface ImpactTabProps {
  workspace: Workspace;
}

export function ImpactTab({ workspace }: ImpactTabProps) {
  const [selectedMonth, setSelectedMonth] = useState(0);

  const data = useMemo(
    () => prepareImpactData(workspace, selectedMonth),
    [workspace, selectedMonth]
  );

  const config = {
    usage1: { label: "Usage Year 1", color: "#2563eb" },
    usage2: { label: "Usage Year 2", color: "#16a34a" },
    generation: { label: "Generation", color: "#f59e0b" },
  };

  if (data.length === 0) return null;

  return (
    <div className="space-y-4">
      <ChartContainer config={config} className="h-[400px] w-full min-w-0">
        <LineChart data={data} margin={{ top: 10, right: 30, left: 20, bottom: 60 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis
            dataKey="month"
            tick={{ fontSize: 10 }}
            interval={Math.floor(data.length / 24 / 2)}
          />
          <YAxis tick={{ fontSize: 10 }} />
          <ChartTooltip />
          <Line type="monotone" dataKey="usage1" stroke="#2563eb" strokeWidth={1} dot={false} />
          <Line type="monotone" dataKey="usage2" stroke="#16a34a" strokeWidth={1} dot={false} />
          <Line type="monotone" dataKey="generation" stroke="#f59e0b" strokeWidth={1} dot={false} />
        </LineChart>
      </ChartContainer>

      <div className="flex justify-center gap-2">
        {MONTHS.map((month, idx) => (
          <Button
            key={month}
            variant={selectedMonth === idx ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedMonth(idx)}
          >
            {month}
          </Button>
        ))}
      </div>
    </div>
  );
}