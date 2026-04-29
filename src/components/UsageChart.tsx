import React, { useMemo, useState } from "react";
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
import type { Workspace } from "@/lib/csvParser";
import { calculateYearlyTotals } from "@/lib/csvParser";
import { prepareYearUseData, getYearUseConfig } from "./charts/yearUseData";
import { prepareWeekUseData, getWeekUseConfig } from "./charts/weekUseData";

type ViewType = "year" | "week";
type AggregationType = "all" | "mean" | "median";

interface UsageChartProps {
  workspace: Workspace;
}

export function UsageChart({ workspace }: UsageChartProps) {
  const [viewType, setViewType] = useState<ViewType>("year");
  const [aggregation, setAggregation] = useState<AggregationType>("all");

  const yearData = useMemo(() => prepareYearUseData(workspace), [workspace]);
  const weekData = useMemo(
    () => prepareWeekUseData(workspace, aggregation),
    [workspace, aggregation]
  );
  const yearConfig = useMemo(() => getYearUseConfig(workspace), [workspace]);
  const weekConfig = useMemo(
    () => getWeekUseConfig(workspace, aggregation),
    [workspace, aggregation]
  );

  const currentData = viewType === "year" ? yearData : weekData;
  const currentConfig = viewType === "year" ? yearConfig : weekConfig;

  const yearlyTotals = useMemo(() => calculateYearlyTotals(workspace), [workspace]);

  if (currentData.length === 0) return null;

  return (
    <div className="space-y-4">
      {viewType === "year" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
          {yearlyTotals.map((yearData, idx) => (
            <div key={idx} className="bg-muted rounded-lg p-3 text-center">
              <div className="text-sm text-muted-foreground">
                {yearData.startDate.toLocaleDateString()} - {yearData.endDate.toLocaleDateString()}
              </div>
              <div className="text-lg font-semibold">
                {Math.round(yearData.total).toLocaleString()} kWh
              </div>
            </div>
          ))}
        </div>
      )}

      <ChartContainer config={currentConfig} className="h-[400px] w-full min-w-0">
        <LineChart data={currentData} margin={{ top: 10, right: 30, left: 20, bottom: 60 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis
            dataKey={viewType === "year" ? "month" : "day"}
            tick={{ fontSize: 10 }}
            interval={currentData.length > 12 ? Math.floor(currentData.length / 12) : 0}
          />
          <YAxis tick={{ fontSize: 10 }} />
          <ChartTooltip />
          {viewType === "year" && <ChartLegend />}
          {Object.keys(currentConfig).map((key) => (
            <Line
              key={key}
              type="monotone"
              dataKey={key}
              stroke={currentConfig[key]?.color}
              strokeWidth={1}
              dot={false}
            />
          ))}
        </LineChart>
      </ChartContainer>

      <div className="flex flex-col items-center gap-2">
        <div className="flex justify-center gap-2">
          <Button
            variant={aggregation === "all" ? "default" : "outline"}
            size="sm"
            onClick={() => setAggregation("all")}
            disabled={viewType === "year"}
          >
            All
          </Button>
          <Button
            variant={aggregation === "mean" ? "default" : "outline"}
            size="sm"
            onClick={() => setAggregation("mean")}
            disabled={viewType === "year"}
          >
            Mean
          </Button>
          <Button
            variant={aggregation === "median" ? "default" : "outline"}
            size="sm"
            onClick={() => setAggregation("median")}
            disabled={viewType === "year"}
          >
            Median
          </Button>
        </div>

        <div className="flex justify-center gap-2">
          <Button
            variant={viewType === "year" ? "default" : "outline"}
            size="sm"
            onClick={() => setViewType("year")}
          >
            By Year
          </Button>
          <Button
            variant={viewType === "week" ? "default" : "outline"}
            size="sm"
            onClick={() => setViewType("week")}
          >
            By Week
          </Button>
        </div>
      </div>
    </div>
  );
}