import type { Workspace } from "@/lib/csvParser";

export interface YearUseDataPoint {
  day: number;
  month: string;
  [key: string]: number | string;
}

function getYearsToUse(workspace: Workspace): { startDate: Date; offset: number; endDate: Date }[] {
  const { data } = workspace.data;
  const years = workspace.years && workspace.years.length > 0
    ? workspace.years
    : (() => {
        const computed: { startDate: Date; offset: number }[] = [];
        for (let offset = 0; offset < data.length; offset += 365) {
          const yearStartDate = new Date(workspace.data.startDate);
          yearStartDate.setDate(yearStartDate.getDate() + offset);
          computed.push({ startDate: yearStartDate, offset });
        }
        return computed;
      })();

  return years.map((y, i) => {
    const endDate = years[i + 1]
      ? years[i + 1].startDate
      : workspace.data.endDate;
    return { ...y, endDate };
  });
}

export function prepareYearUseData(workspace: Workspace): YearUseDataPoint[] {
  const { data } = workspace.data;
  const years = getYearsToUse(workspace);

  if (years.length === 0 || data.length === 0) return [];

  const result: YearUseDataPoint[] = [];

  for (let dayOfPeriod = 0; dayOfPeriod < 365; dayOfPeriod++) {
    const baseDate = new Date(years[0].startDate);
    baseDate.setDate(baseDate.getDate() + dayOfPeriod);

    const point: YearUseDataPoint = {
      day: dayOfPeriod,
      month: `${baseDate.toLocaleDateString()}`,
    };

    for (const year of years) {
      const dayOffset = year.offset + dayOfPeriod;
      const key = `${year.startDate.toLocaleDateString()} - ${year.endDate.toLocaleDateString()}`;

      if (dayOffset < data.length) {
        const row = data[dayOffset];
        const dayTotal = row.reduce((sum, v) => sum + v, 0);
        point[key] = Math.round(dayTotal * 100) / 100;
      } else {
        point[key] = 0;
      }
    }

    result.push(point);
  }

  return result;
}

export function getYearUseConfig(workspace: Workspace): Record<string, { label: string; color: string }> {
  const years = getYearsToUse(workspace);
  const config: Record<string, { label: string; color: string }> = {};
  const colors = ["#2563eb", "#16a34a", "#dc2626", "#9333ea", "#ea580c"];

  let idx = 0;
  for (const year of years) {
    const key = `${year.startDate.toLocaleDateString()} - ${year.endDate.toLocaleDateString()}`;
    config[key] = {
      label: `${year.startDate.toLocaleDateString()} - ${year.endDate.toLocaleDateString()}`,
      color: colors[idx % colors.length],
    };
    idx++;
  }

  return config;
}