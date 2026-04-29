import { useMemo, useState } from "react";
import type { Workspace } from "@/lib/csvParser";
import { OverlaysChart } from "./ImpactTab.overlaysChart";
import { SurplusDeficitChart } from "./ImpactTab.surplusChart";
import { ImpactStats } from "./ImpactTab.stats";
import { ImpactControls } from "./ImpactTab.controls";
import { prepareImpactData, prepareSurplusDeficitData, calculateDeficitStats } from "./ImpactTab.calculations";

interface ImpactTabProps {
  workspace: Workspace;
}

export function ImpactTab({ workspace }: ImpactTabProps) {
  const [selectedMonth, setSelectedMonth] = useState(0);
  const [selectedWeek, setSelectedWeek] = useState(0);

  const impactData = useMemo(
    () => prepareImpactData(workspace, selectedMonth),
    [workspace, selectedMonth]
  );

  const surplusData = useMemo(
    () => prepareSurplusDeficitData(workspace, selectedMonth, selectedWeek),
    [workspace, selectedMonth, selectedWeek]
  );

  const stats = useMemo(
    () => calculateDeficitStats(workspace, selectedMonth),
    [workspace, selectedMonth]
  );

  if (impactData.length === 0) {
    return (
      <div className="text-muted-foreground">Generate year data first</div>
    );
  }

  return (
    <div className="space-y-4">
      <ImpactStats stats={stats} />

      <SurplusDeficitChart
        data={surplusData}
        year1Label={stats.year1Label}
        year2Label={stats.year2Label}
      />

      <ImpactControls
        selectedMonth={selectedMonth}
        selectedWeek={selectedWeek}
        onMonthChange={setSelectedMonth}
        onWeekChange={setSelectedWeek}
      />

      <OverlaysChart
        data={impactData}
        year1Label={stats.year1Label}
        year2Label={stats.year2Label}
      />
    </div>
  );
}