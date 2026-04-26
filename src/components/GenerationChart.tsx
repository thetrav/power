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
import { prepareYearGenerationData, getYearGenerationConfig } from "./charts/yearGenerationData";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

interface GenerationChartProps {
  workspace: Workspace;
}

export function GenerationChart({ workspace }: GenerationChartProps) {
  const [selectedMonth, setSelectedMonth] = useState(0);

  const yearData = useMemo(
    () => prepareYearGenerationData(workspace, selectedMonth),
    [workspace, selectedMonth]
  );
  const yearConfig = useMemo(() => getYearGenerationConfig(), []);

  if (yearData.length === 0) return null;

  return (
    <div className="space-y-4">
      <ChartContainer config={yearConfig} className="h-[400px] w-full min-w-0">
        <LineChart data={yearData} margin={{ top: 10, right: 30, left: 20, bottom: 60 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis
            dataKey="month"
            tick={{ fontSize: 10 }}
            interval={Math.floor(yearData.length / 24 / 2)}
          />
          <YAxis tick={{ fontSize: 10 }} />
          <ChartTooltip />
          <Line
            type="monotone"
            dataKey="generation"
            stroke="#f59e0b"
            strokeWidth={1}
            dot={false}
          />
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