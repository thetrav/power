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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface SurplusDeficitPoint {
  day: number;
  time: string;
  surplusDeficit1: number;
  surplusDeficit2: number;
}

interface SurplusDeficitChartProps {
  data: SurplusDeficitPoint[];
}

export function SurplusDeficitChart({ data }: SurplusDeficitChartProps) {
  const config = {
    surplusDeficit1: { label: "Surplus/Deficit Year 1", color: "#9333ea" },
    surplusDeficit2: { label: "Surplus/Deficit Year 2", color: "#ea580c" },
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
              interval={3}
            />
            <YAxis tick={{ fontSize: 10 }} />
            <ChartTooltip />
            <Line type="monotone" dataKey="surplusDeficit1" stroke="#9333ea" strokeWidth={1} dot={false} />
            <Line type="monotone" dataKey="surplusDeficit2" stroke="#ea580c" strokeWidth={1} dot={false} />
          </LineChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}