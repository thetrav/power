import type { Workspace } from "@/lib/csvParser";

export interface YearUseDataPoint {
  day: number;
  month: string;
  [key: string]: number | string;
}

export function prepareYearUseData(workspace: Workspace): YearUseDataPoint[] {
  const { startDate, data } = workspace.data;
  const startYear = startDate.getFullYear();
  const years = new Set<number>();

  for (let i = 0; i < data.length; i++) {
    const d = new Date(startYear, 0, 1);
    d.setDate(d.getDate() + i);
    years.add(d.getFullYear());
  }

  const yearArray = Array.from(years).sort();
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  const result: YearUseDataPoint[] = [];

  for (let i = 0; i < data.length; i++) {
    const currentDate = new Date(startYear, 0, 1);
    currentDate.setDate(currentDate.getDate() + i);
    const month = currentDate.getMonth();
    const dayOfMonth = currentDate.getDate();

    const point: YearUseDataPoint = {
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
}

export function getYearUseConfig(workspace: Workspace): Record<string, { label: string; color: string }> {
  const { startDate, data } = workspace.data;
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
}