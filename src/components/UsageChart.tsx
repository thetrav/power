import React, { useMemo } from "react";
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
import type { Workspace } from "@/lib/csvParser";

interface ChartDataPoint {
  day: number;
  month: string;
  [key: string]: number | string;
}

interface UsageChartProps {
  workspace: Workspace;
}

export function UsageChart({ workspace }: UsageChartProps) {
  const { startDate, data } = workspace.data;

  const chartData = useMemo((): ChartDataPoint[] => {
    const startYear = startDate.getFullYear();
    const years = new Set<number>();

    for (let i = 0; i < data.length; i++) {
      const d = new Date(startYear, 0, 1);
      d.setDate(d.getDate() + i);
      years.add(d.getFullYear());
    }

    const yearArray = Array.from(years).sort();
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

    const result: ChartDataPoint[] = [];

    const isLeapYear = (y: number) =>
      (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;

    const daysInYear = (year: number) => (isLeapYear(year) ? 366 : 365);

    const daysUntilMonth = (year: number, month: number): number => {
      const days = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
      if (month > 1 && isLeapYear(year)) days[1] = 29;
      let total = 0;
      for (let m = 0; m < month; m++) total += days[m];
      return total;
    };

    for (let i = 0; i < data.length; i++) {
      const currentDate = new Date(startYear, 0, 1);
      currentDate.setDate(currentDate.getDate() + i);
      const month = currentDate.getMonth();
      const dayOfMonth = currentDate.getDate();

      const point: ChartDataPoint = {
        day: i,
        month: `${months[month]} ${dayOfMonth}`,
      };

      for (const year of yearArray) {
        const yearOffset = (year - currentDate.getFullYear()) * 365;
        const dayOffset = i + yearOffset;

        if (dayOffset >= 0 && dayOffset < data.length) {
          const row = data[dayOffset];
          const dayTotal = row.reduce((sum, v) => sum + v, 0);
          point[`${year}`] = Math.round(dayTotal * 100) / 100;
        } else {
          point[`${year}`] = 0;
        }
      }

      result.push(point);
    }

    return result;
  }, [startDate, data]);

  const chartConfig = useMemo(() => {
    const startYear = startDate.getFullYear();
    const years = new Set<number>();

    for (let i = 0; i < data.length; i++) {
      const d = new Date(startYear, 0, 1);
      d.setDate(d.getDate() + i);
      years.add(d.getFullYear());
    }

    const config: Record<string, { label: string; color: string }> = {};
    const colors = ["#2563eb", "#16a34a", "#dc2626", "#9333ea", "#ea580c"];

    let idx = 0;
    for (const year of Array.from(years).sort()) {
      config[`${year}`] = {
        label: `${year}`,
        color: colors[idx % colors.length],
      };
      idx++;
    }

    return config;
  }, [startDate, data]);

  if (chartData.length === 0) return null;

  return (
    <ChartContainer config={chartConfig} className="h-[400px] w-full min-w-0">
      <LineChart data={chartData} margin={{ top: 10, right: 30, left: 20, bottom: 20 }}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis
          dataKey="month"
          tick={{ fontSize: 10 }}
          interval={chartData.length > 12 ? Math.floor(chartData.length / 12) : 0}
        />
        <YAxis tick={{ fontSize: 10 }} />
        <ChartTooltip />
        <ChartLegend />
        {Object.keys(chartConfig).map((year) => (
          <Line
            key={year}
            type="monotone"
            dataKey={year}
            stroke={chartConfig[year]?.color}
            strokeWidth={2}
            dot={false}
          />
        ))}
      </LineChart>
    </ChartContainer>
  );
}