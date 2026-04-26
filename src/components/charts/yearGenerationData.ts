import type { Workspace } from "@/lib/csvParser";

export interface YearGenerationDataPoint {
  day: number;
  month: string;
  generation: number;
}

export function prepareYearGenerationData(
  workspace: Workspace,
  monthIndex: number = 0
): YearGenerationDataPoint[] {
  const { startDate } = workspace.data;
  const generationData = workspace.generationData;
  if (!generationData) return [];

  const startYear = startDate.getFullYear();
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  const daysInMonth = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (monthIndex === 1 && ((startYear % 4 === 0 && startYear % 100 !== 0) || startYear % 400 === 0)) {
    daysInMonth[1] = 29;
  }

  const result: YearGenerationDataPoint[] = [];

  for (let day = 0; day < daysInMonth[monthIndex]; day++) {
    const dayOffset = monthIndex === 0 ? day : daysInMonth.slice(0, monthIndex).reduce((a, b) => a + b, 0) + day;
    if (dayOffset >= generationData.length) break;

    const row = generationData[dayOffset];
    for (let interval = 0; interval < row.length; interval++) {
      const hour = Math.floor(interval / 2);
      const minute = (interval % 2) * 30;
      const timeLabel = `${hour.toString().padStart(2, "0")}:${minute.toString().padStart(2, "0")}`;

      result.push({
        day: day * 48 + interval,
        month: `${months[monthIndex]} ${day + 1} ${timeLabel}`,
        generation: Math.round(row[interval] * 100) / 100,
      });
    }
  }

  return result;
}

export function getYearGenerationConfig(): Record<string, { label: string; color: string }> {
  return {
    generation: {
      label: "Generation",
      color: "#f59e0b",
    },
  };
}