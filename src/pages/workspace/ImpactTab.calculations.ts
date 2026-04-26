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
  deficit1: number;
  deficit2: number;
  costWithSolar1: number;
  costWithSolar2: number;
  costWithoutSolar1: number;
  costWithoutSolar2: number;
  solarSavings1: number;
  solarSavings2: number;
}

function getDaysInMonth(year: number, month: number): number {
  const daysInMonth = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (
    month === 1 &&
    ((year % 4 === 0 && year % 100 !== 0) || year % 400 === 0)
  ) {
    daysInMonth[1] = 29;
  }
  return daysInMonth[month];
}

function getMonthStartDay(monthIndex: number): number {
  return monthIndex === 0
    ? 0
    : [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
        .slice(0, monthIndex)
        .reduce((a, b) => a + b, 0);
}

export function prepareImpactData(
  workspace: Workspace,
  monthIndex: number,
): ImpactDataPoint[] {
  const { startDate, data } = workspace.data;
  const generationData = workspace.generationData;
  if (!generationData) return [];

  const startYear = startDate.getFullYear();
  const daysInMonth = getDaysInMonth(startYear, monthIndex);
  const monthStartDay = getMonthStartDay(monthIndex);

  const MONTHS = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const result: ImpactDataPoint[] = [];

  for (let day = 0; day < daysInMonth; day++) {
    const dayOffset = monthStartDay + day;
    if (dayOffset >= data.length || dayOffset >= generationData.length) break;

    const usageRow = data[dayOffset];
    const generationRow = generationData[dayOffset];

    if (day + 1 < daysInMonth) {
      const nextUsageRow = data[dayOffset + 1];
      for (let interval = 0; interval < 48; interval++) {
        const hour = Math.floor(interval / 2);
        const minute = (interval % 2) * 30;
        const timeLabel = `${hour.toString().padStart(2, "0")}:${minute.toString().padStart(2, "0")}`;

        result.push({
          day: day * 48 + interval,
          month: `${MONTHS[monthIndex]} ${day + 1} ${timeLabel}`,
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
  const { startDate, data } = workspace.data;
  const generationData = workspace.generationData;
  if (!generationData) return [];

  const startYear = startDate.getFullYear();
  const daysInMonth = getDaysInMonth(startYear, monthIndex);
  const monthStartDay = getMonthStartDay(monthIndex);
  const weekStartDay = weekIndex * 7;
  const weekEndDay = Math.min(weekStartDay + 7, daysInMonth);

  const result: SurplusDeficitPoint[] = [];

  for (let day = weekStartDay; day < weekEndDay; day++) {
    const dayOffset = monthStartDay + day;
    if (dayOffset >= data.length || dayOffset >= generationData.length) break;

    const usageRow = data[dayOffset];
    const generationRow = generationData[dayOffset];

    if (day + 1 < daysInMonth) {
      const nextUsageRow = data[dayOffset + 1];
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
  const { startDate, data } = workspace.data;
  const generationData = workspace.generationData;
  const costKwh = workspace.costKwh ?? 0;

  if (!generationData) {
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

  const startYear = startDate.getFullYear();
  const daysInMonth = getDaysInMonth(startYear, monthIndex);
  const monthStartDay = getMonthStartDay(monthIndex);

  const year1 = startYear;
  const year2 = startYear + 1;

  let deficit1 = 0;
  let deficit2 = 0;
  let usageSum1 = 0;
  let usageSum2 = 0;

  for (let day = 0; day < daysInMonth; day++) {
    const dayOffset = monthStartDay + day;
    if (dayOffset >= data.length || dayOffset >= generationData.length) break;

    if (day + 1 < daysInMonth) {
      const usageRow = data[dayOffset];
      const nextUsageRow = data[dayOffset + 1];
      const generationRow = generationData[dayOffset];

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

  const costWithSolar1 = Math.round(deficit1 * costKwh * 100) / 100;
  const costWithSolar2 = Math.round(deficit2 * costKwh * 100) / 100;
  const costWithoutSolar1 = Math.round(usageSum1 * costKwh * 100) / 100;
  const costWithoutSolar2 = Math.round(usageSum2 * costKwh * 100) / 100;
  const solarSavings1 = costWithoutSolar1 - costWithSolar1;
  const solarSavings2 = costWithoutSolar2 - costWithSolar2;

  return {
    year1Label: `${year1}`,
    year2Label: `${year2}`,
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