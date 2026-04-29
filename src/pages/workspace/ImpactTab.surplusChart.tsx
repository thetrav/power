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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface SurplusDeficitPoint {
  day: number;
  time: string;
  surplusDeficit1: number;
  surplusDeficit2: number;
}

interface SurplusDeficitChartProps {
  data: SurplusDeficitPoint[];
  year1Label?: string;
  year2Label?: string;
}

export function SurplusDeficitChart({
  data,
  year1Label = "Surplus/Deficit Year 1",
  year2Label = "Surplus/Deficit Year 2",
}: SurplusDeficitChartProps) {
  const config = {
    surplusDeficit1: { label: year1Label, color: "#9333ea" },
    surplusDeficit2: { label: year2Label, color: "#ea580c" },
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Surplus/Deficit</CardTitle>
      </CardHeader>
      <CardContent>
        <ChartContainer config={config} className="h-[300px] w-full min-w-0">
          <LineChart data={data} margin={{ top: 10, right: 30, left: 20, bottom: 40 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              dataKey="time"
              tick={{ fontSize: 10 }}
              interval={Math.max(Math.floor(data.length / 12), 1)}
            />
            <YAxis tick={{ fontSize: 10 }} />
            <ChartTooltip />
            <ChartLegend />
            <Line type="monotone" dataKey="surplusDeficit1" name={year1Label} stroke="#9333ea" strokeWidth={1} dot={false} />
            <Line type="monotone" dataKey="surplusDeficit2" name={year2Label} stroke="#ea580c" strokeWidth={1} dot={false} />
          </LineChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}