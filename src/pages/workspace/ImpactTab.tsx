import { useMemo, useState } from "react";
import type { Workspace } from "@/lib/csvParser";
import { OverlaysChart } from "./ImpactTab.overlaysChart";
import { SurplusDeficitChart } from "./ImpactTab.surplusChart";
import { ImpactStats } from "./ImpactTab.stats";
import { ImpactControls } from "./ImpactTab.controls";
import { calculateYearImpact, prepareImpactData, prepareSurplusDeficitData } from "./ImpactTab.calculations";

interface ImpactTabProps {
  workspace: Workspace;
}

export function ImpactTab({ workspace }: ImpactTabProps) {
  const [selectedMonth, setSelectedMonth] = useState(0);
  const [selectedWeek, setSelectedWeek] = useState(0);

  const yearImpact = useMemo(
    () => calculateYearImpact(workspace),
    [workspace]
  );

  const surplusData = useMemo(
    () => prepareSurplusDeficitData(workspace, selectedMonth, selectedWeek),
    [workspace, selectedMonth, selectedWeek]
  );

  const impactData = useMemo(
    () => {
      if (!yearImpact) return [];
      return prepareImpactData(workspace, selectedMonth);
    },
    [yearImpact, workspace, selectedMonth]
  );

  if (!yearImpact) {
    return (
      <div className="text-muted-foreground">Generate year data first</div>
    );
  }

  return (
    <div className="space-y-4">
      <ImpactStats stats={yearImpact.stats} />

      <SurplusDeficitChart
        data={surplusData}
        year1Label={yearImpact.stats.year1Label}
        year2Label={yearImpact.stats.year2Label}
      />

      <ImpactControls
        selectedMonth={selectedMonth}
        selectedWeek={selectedWeek}
        onMonthChange={setSelectedMonth}
        onWeekChange={setSelectedWeek}
      />

      <OverlaysChart
        data={impactData}
        year1Label={yearImpact.stats.year1Label}
        year2Label={yearImpact.stats.year2Label}
      />
    </div>
  );
}