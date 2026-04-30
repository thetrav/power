import type { Workspace } from "@/lib/csvParser";

interface ImpactDataPoint {
  day: number;
  month: string;
  usage1: number;
  usage2: number;
  generation: number;
}

interface SurplusDeficitPoint {
  day: number;
  time: string;
  surplusDeficit1: number;
  surplusDeficit2: number;
}

export interface DeficitStats {
  year1Label: string;
  year2Label: string;
  usage1: number;
  usage2: number;
  costWithoutSolar1: number;
  costWithoutSolar2: number;
  deficit1: number;
  deficit2: number;
  costWithSolar1: number;
  costWithSolar2: number;
  solarSavings1: number;
  solarSavings2: number;
}

export interface YearImpactData {
  surplusDeficit: SurplusDeficitPoint[];
  stats: DeficitStats;
}

function getYearsToUse(workspace: Workspace) {
  const { data } = workspace.data;
  return workspace.years && workspace.years.length > 0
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
}

export function calculateYearImpact(
  workspace: Workspace,
): YearImpactData | null {
  const { data } = workspace.data;
  const generationData = workspace.generationData;
  const costKwh = workspace.costKwh ?? 0;

  if (!generationData) return null;

  const years = getYearsToUse(workspace);
  if (years.length < 2) return null;

  const year1 = years[0];
  const year2 = years[1];
  const year2EndDate = years[2]?.startDate || workspace.data.endDate;

  const year1Label = `${year1.startDate.toLocaleDateString()} - ${year2.startDate.toLocaleDateString()}`;
  const year2Label = `${year2.startDate.toLocaleDateString()} - ${year2EndDate.toLocaleDateString()}`;

  let deficit1 = 0;
  let deficit2 = 0;
  let usageSum1 = 0;
  let usageSum2 = 0;

  const surplusDeficit: SurplusDeficitPoint[] = [];

  // Calculate for full year (365 days)
  for (let day = 0; day < 365 && year1.offset + day < data.length; day++) {
    const dayOffset1 = year1.offset + day;
    const dayOffset2 = year2.offset + day;

    if (dayOffset1 >= generationData.length) break;
    if (dayOffset2 >= data.length) break;

    const usageRow1 = data[dayOffset1];
    const usageRow2 = data[dayOffset2];
    const generationRow = generationData[dayOffset1];

    for (let interval = 0; interval < 48; interval++) {
      const hour = Math.floor(interval / 2);
      const minute = (interval % 2) * 30;
      const timeLabel = `${hour.toString().padStart(2, "0")}:${minute.toString().padStart(2, "0")}`;

      const diff1 = generationRow[interval] - usageRow1[interval];
      const diff2 = generationRow[interval] - usageRow2[interval];

      usageSum1 += usageRow1[interval];
      usageSum2 += usageRow2[interval];

      if (diff1 < 0) deficit1 += diff1 * -1;
      if (diff2 < 0) deficit2 += diff2 * -1;

      surplusDeficit.push({
        day: day * 48 + interval,
        time: timeLabel,
        surplusDeficit1: Math.round(diff1 * 100) / 100,
        surplusDeficit2: Math.round(diff2 * 100) / 100,
      });
    }
  }

  const costWithSolar1 = Math.round((deficit1 * costKwh) / 100);
  const costWithSolar2 = Math.round((deficit2 * costKwh) / 100);
  const costWithoutSolar1 = Math.round((usageSum1 * costKwh) / 100);
  const costWithoutSolar2 = Math.round((usageSum2 * costKwh) / 100);
  const solarSavings1 = costWithoutSolar1 - costWithSolar1;
  const solarSavings2 = costWithoutSolar2 - costWithSolar2;

  const stats: DeficitStats = {
    year1Label,
    year2Label,
    usage1: Math.round(usageSum1 * 100) / 100,
    usage2: Math.round(usageSum2 * 100) / 100,
    costWithoutSolar1,
    costWithoutSolar2,
    deficit1: Math.round(deficit1 * 100) / 100,
    deficit2: Math.round(deficit2 * 100) / 100,
    costWithSolar1,
    costWithSolar2,
    solarSavings1,
    solarSavings2,
  };

  return { surplusDeficit, stats };
}

export function prepareImpactData(
  workspace: Workspace,
  monthIndex: number,
): ImpactDataPoint[] {
  const { data } = workspace.data;
  const generationData = workspace.generationData;
  if (!generationData) return [];

  const years = getYearsToUse(workspace);
  if (years.length < 2) return [];

  const year1 = years[0];

  const daysInMonth = getDaysInMonth(year1.startDate, monthIndex);
  const monthStartDay = getMonthStartDay(monthIndex);

  const result: ImpactDataPoint[] = [];

  for (let day = 0; day < daysInMonth; day++) {
    const dayOffset1 = year1.offset + monthStartDay + day;

    if (dayOffset1 >= data.length || dayOffset1 >= generationData.length) break;

    const usageRow = data[dayOffset1];
    const generationRow = generationData[dayOffset1];

    if (day + 1 < daysInMonth) {
      const nextUsageRow = data[dayOffset1 + 1];

      for (let interval = 0; interval < 48; interval++) {
        const hour = Math.floor(interval / 2);
        const minute = (interval % 2) * 30;
        const timeLabel = `${hour.toString().padStart(2, "0")}:${minute.toString().padStart(2, "0")}`;
        const currentDate = new Date(year1.startDate);
        currentDate.setDate(currentDate.getDate() + monthStartDay + day);

        result.push({
          day: day * 48 + interval,
          month: `${currentDate.toLocaleDateString()} ${timeLabel}`,
          usage1: Math.round(usageRow[interval] * 100) / 100,
          usage2: Math.round(nextUsageRow[interval] * 100) / 100,
          generation: Math.round(generationRow[interval] * 100) / 100,
        });
      }
    }
  }

  return result;
}

export function prepareSurplusDeficitData(
  workspace: Workspace,
  monthIndex: number,
  weekIndex: number,
): SurplusDeficitPoint[] {
  const { data } = workspace.data;
  const generationData = workspace.generationData;
  if (!generationData) return [];

  const years = getYearsToUse(workspace);
  if (years.length < 2) return [];

  const year1 = years[0];

  const daysInMonth = getDaysInMonth(year1.startDate, monthIndex);
  const monthStartDay = getMonthStartDay(monthIndex);
  const weekStartDay = weekIndex * 7;
  const weekEndDay = Math.min(weekStartDay + 7, daysInMonth);

  const result: SurplusDeficitPoint[] = [];

  for (let day = weekStartDay; day < weekEndDay; day++) {
    const dayOffset1 = year1.offset + monthStartDay + day;
    const dayOffset2 = years[1].offset + monthStartDay + day;

    if (dayOffset1 >= data.length || dayOffset1 >= generationData.length) break;
    if (dayOffset2 + 1 >= data.length) break;

    const usageRow = data[dayOffset1];
    const generationRow = generationData[dayOffset1];

    if (day + 1 < daysInMonth) {
      const nextUsageRow = data[dayOffset2 + 1];

      for (let interval = 0; interval < 48; interval++) {
        const hour = Math.floor(interval / 2);
        const minute = (interval % 2) * 30;
        const timeLabel = `${hour.toString().padStart(2, "0")}:${minute.toString().padStart(2, "0")}`;

        result.push({
          day: day * 48 + interval,
          time: timeLabel,
          surplusDeficit1:
            Math.round((generationRow[interval] - usageRow[interval]) * 100) /
            100,
          surplusDeficit2:
            Math.round(
              (generationRow[interval] - nextUsageRow[interval]) * 100,
            ) / 100,
        });
      }
    }
  }

  return result;
}

export function calculateDeficitStats(
  workspace: Workspace,
  monthIndex: number,
): DeficitStats {
  const { data } = workspace.data;
  const generationData = workspace.generationData;
  const costKwh = workspace.costKwh ?? 0;

  const years = getYearsToUse(workspace);

  if (!generationData || years.length < 2) {
    return {
      year1Label: "",
      year2Label: "",
      deficit1: 0,
      deficit2: 0,
      costWithSolar1: 0,
      costWithSolar2: 0,
      costWithoutSolar1: 0,
      costWithoutSolar2: 0,
      solarSavings1: 0,
      solarSavings2: 0,
    };
  }

  const year1 = years[0];
  const year2 = years[1];

  const daysInMonth = getDaysInMonth(year1.startDate, monthIndex);
  const monthStartDay = getMonthStartDay(monthIndex);

  const year1Label = `${year1.startDate.toLocaleDateString()} - ${year2.startDate.toLocaleDateString()}`;
  const year2Label = `${year2.startDate.toLocaleDateString()} - ${years[2]?.startDate?.toLocaleDateString() || workspace.data.endDate.toLocaleDateString()}`;

  let deficit1 = 0;
  let deficit2 = 0;
  let usageSum1 = 0;
  let usageSum2 = 0;

  for (let day = 0; day < daysInMonth; day++) {
    const dayOffset1 = year1.offset + monthStartDay + day;
    const dayOffset2 = year2.offset + monthStartDay + day;

    if (dayOffset1 >= data.length || dayOffset1 >= generationData.length) break;
    if (dayOffset2 + 1 >= data.length) break;

    if (day + 1 < daysInMonth) {
      const usageRow = data[dayOffset1];
      const nextUsageRow = data[dayOffset2 + 1];
      const generationRow = generationData[dayOffset1];

      for (let interval = 0; interval < 48; interval++) {
        const diff1 = generationRow[interval] - usageRow[interval];
        const diff2 = generationRow[interval] - nextUsageRow[interval];

        usageSum1 += usageRow[interval];
        usageSum2 += nextUsageRow[interval];

        if (diff1 < 0) deficit1 += diff1;
        if (diff2 < 0) deficit2 += diff2;
      }
    }
  }

  const costWithSolar1 = Math.round((deficit1 * costKwh) / 100);
  const costWithSolar2 = Math.round((deficit2 * costKwh) / 100);
  const costWithoutSolar1 = Math.round((usageSum1 * costKwh) / 100);
  const costWithoutSolar2 = Math.round((usageSum2 * costKwh) / 100);
  const solarSavings1 = costWithoutSolar1 - costWithSolar1;
  const solarSavings2 = costWithoutSolar2 - costWithSolar2;

  return {
    year1Label,
    year2Label,
    deficit1: Math.round(deficit1 * 100) / 100,
    deficit2: Math.round(deficit2 * 100) / 100,
    costWithSolar1,
    costWithSolar2,
    costWithoutSolar1,
    costWithoutSolar2,
    solarSavings1,
    solarSavings2,
  };
}

function getDaysInMonth(refDate: Date, monthIndex: number): number {
  const year = refDate.getFullYear();
  const daysInMonth = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (
    monthIndex === 1 &&
    ((year % 4 === 0 && year % 100 !== 0) || year % 400 === 0)
  ) {
    daysInMonth[1] = 29;
  }
  return daysInMonth[monthIndex];
}

function getMonthStartDay(monthIndex: number): number {
  return monthIndex === 0
    ? 0
    : [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
        .slice(0, monthIndex)
        .reduce((a, b) => a + b, 0);
}
