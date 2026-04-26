import { useState } from "react";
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

interface ImpactDataPoint {
  day: number;
  month: string;
  usage1: number;
  usage2: number;
  generation: number;
}

interface OverlaysChartProps {
  data: ImpactDataPoint[];
}

export function OverlaysChart({ data }: OverlaysChartProps) {
  const [expanded, setExpanded] = useState(false);

  const config = {
    usage1: { label: "Usage Year 1", color: "#2563eb" },
    usage2: { label: "Usage Year 2", color: "#16a34a" },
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
              interval={Math.floor(data.length / 24 / 2)}
            />
            <YAxis tick={{ fontSize: 10 }} />
            <ChartTooltip />
            <Line type="monotone" dataKey="usage1" stroke="#2563eb" strokeWidth={1} dot={false} />
            <Line type="monotone" dataKey="usage2" stroke="#16a34a" strokeWidth={1} dot={false} />
            <Line type="monotone" dataKey="generation" stroke="#f59e0b" strokeWidth={1} dot={false} />
          </LineChart>
        </ChartContainer>
      )}
    </>
  );
}