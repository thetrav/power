import { useState } from "react";
import {
  ChartContainer,
  ChartTooltip,
  ChartLegend,
} from "@/components/ui/chart";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import { Button } from "@/components/ui/button";

interface ImpactDataPoint {
  day: number;
  month: string;
  usage1: number;
  usage2: number;
  generation: number;
}

interface OverlaysChartProps {
  data: ImpactDataPoint[];
  year1Label?: string;
  year2Label?: string;
}

export function OverlaysChart({ data, year1Label = "Usage Year 1", year2Label = "Usage Year 2" }: OverlaysChartProps) {
  const [expanded, setExpanded] = useState(false);

  const config = {
    usage1: { label: year1Label, color: "#2563eb" },
    usage2: { label: year2Label, color: "#16a34a" },
    generation: { label: "Generation", color: "#f59e0b" },
  };

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setExpanded(!expanded)}
        className="mb-2"
      >
        {expanded ? "Hide Overlays" : "Show Overlays"}
      </Button>

      {expanded && (
        <ChartContainer config={config} className="h-[400px] w-full min-w-0">
          <LineChart data={data} margin={{ top: 10, right: 30, left: 20, bottom: 60 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              dataKey="month"
              tick={{ fontSize: 10 }}
              interval={Math.max(Math.floor(data.length / 12), 1)}
            />
            <YAxis tick={{ fontSize: 10 }} />
            <ChartTooltip />
            <ChartLegend />
            <Line type="monotone" dataKey="usage1" name={year1Label} stroke="#2563eb" strokeWidth={1} dot={false} />
            <Line type="monotone" dataKey="usage2" name={year2Label} stroke="#16a34a" strokeWidth={1} dot={false} />
            <Line type="monotone" dataKey="generation" name="Generation" stroke="#f59e0b" strokeWidth={1} dot={false} />
          </LineChart>
        </ChartContainer>
      )}
    </>
  );
}