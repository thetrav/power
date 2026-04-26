import type { Workspace } from "@/lib/csvParser";

export interface WeekUseDataPoint {
  day: string;
  [key: string]: number | string;
}

const DAYS_OF_WEEK = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

type AggregationType = "all" | "mean" | "median";

export function prepareWeekUseData(
  workspace: Workspace,
  aggregation: AggregationType = "all"
): WeekUseDataPoint[] {
  const { startDate, data } = workspace.data;
  const startYear = startDate.getFullYear();
  const totalDays = data.length;

  const getDayOffset = (year: number, month: number, dayOfWeek: number, weekNum: number): number => {
    const daysInMonth = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    if (month === 1 && ((year % 4 === 0 && year % 100 !== 0) || year % 400 === 0)) {
      daysInMonth[1] = 29;
    }
    let days = 0;
    for (let m = 0; m < month; m++) {
      days += daysInMonth[m];
    }
    let weekCount = 0;
    for (let d = 1; d <= daysInMonth[month]; d++) {
      const date = new Date(year, month, d);
      if (date.getDay() === dayOfWeek) {
        if (weekCount === weekNum) {
          return days + d - 1;
        }
        weekCount++;
      }
    }
    return -1;
  };

  const result: WeekUseDataPoint[] = [];

  if (aggregation === "all") {
    for (let month = 0; month < 12; month++) {
      for (let dayIdx = 0; dayIdx < 7; dayIdx++) {
        const monthName = MONTHS[month];
        const label = `${monthName} ${DAYS_OF_WEEK[dayIdx]}`;

        const point: WeekUseDataPoint = {
          day: label,
        };

        for (let year = startYear; year < startYear + 2; year++) {
          for (let weekNum = 0; weekNum < 4; weekNum++) {
            const seriesKey = `${year}-W${weekNum + 1}`;
            const offset = getDayOffset(year, month, dayIdx, weekNum);
            if (offset >= 0 && offset < totalDays) {
              const dayTotal = data[offset].reduce((sum, v) => sum + v, 0);
              point[seriesKey] = Math.round(dayTotal * 100) / 100;
            }
          }
        }

        result.push(point);
      }
    }
  } else {
    const aggData: Record<string, number[]> = {};

    for (let year = startYear; year < startYear + 2; year++) {
      for (let weekNum = 0; weekNum < 4; weekNum++) {
        const seriesKey = `${year}-W${weekNum + 1}`;
        aggData[seriesKey] = [];
      }
    }

    for (let month = 0; month < 12; month++) {
      for (let dayIdx = 0; dayIdx < 7; dayIdx++) {
        for (let year = startYear; year < startYear + 2; year++) {
          for (let weekNum = 0; weekNum < 4; weekNum++) {
            const seriesKey = `${year}-W${weekNum + 1}`;
            const offset = getDayOffset(year, month, dayIdx, weekNum);
            if (offset >= 0 && offset < totalDays) {
              const dayTotal = data[offset].reduce((sum, v) => sum + v, 0);
              aggData[seriesKey].push(dayTotal);
            }
          }
        }
      }
    }

    for (let month = 0; month < 12; month++) {
      for (let dayIdx = 0; dayIdx < 7; dayIdx++) {
        const monthName = MONTHS[month];
        const label = `${monthName} ${DAYS_OF_WEEK[dayIdx]}`;

        const point: WeekUseDataPoint = {
          day: label,
        };

        for (let year = startYear; year < startYear + 2; year++) {
          for (let weekNum = 0; weekNum < 4; weekNum++) {
            const seriesKey = `${year}-W${weekNum + 1}`;
            const values = aggData[seriesKey].sort((a, b) => a - b);

            if (aggregation === "mean") {
              const sum = values.reduce((a, b) => a + b, 0);
              const avg = values.length > 0 ? sum / values.length : 0;
              point[seriesKey] = Math.round(avg * 100) / 100;
            } else if (aggregation === "median") {
              const mid = Math.floor(values.length / 2);
              const median =
                values.length % 2 !== 0
                  ? values[mid]
                  : (values[mid - 1] + values[mid]) / 2;
              point[seriesKey] = Math.round(median * 100) / 100;
            }
          }
        }

        result.push(point);
      }
    }
  }

  return result;
}

export function getWeekUseConfig(
  workspace: Workspace,
  aggregation: AggregationType = "all"
): Record<string, { label: string; color: string }> {
  const { startDate } = workspace.data;
  const startYear = startDate.getFullYear();

  const config: Record<string, { label: string; color: string }> = {};
  const colors = [
    "#2563eb", "#16a34a", "#dc2626", "#9333ea",
    "#ea580c", "#0891b2", "#4f46e5", "#be185d",
  ];

  if (aggregation === "all") {
    let colorIdx = 0;
    for (let year = startYear; year < startYear + 2; year++) {
      for (let weekNum = 0; weekNum < 4; weekNum++) {
        const seriesKey = `${year}-W${weekNum + 1}`;
        config[seriesKey] = {
          label: seriesKey,
          color: colors[colorIdx % colors.length],
        };
        colorIdx++;
      }
    }
  } else {
    let colorIdx = 0;
    for (let year = startYear; year < startYear + 2; year++) {
      for (let weekNum = 0; weekNum < 4; weekNum++) {
        const seriesKey = `${year}-W${weekNum + 1}`;
        config[seriesKey] = {
          label: `${year}-W${weekNum + 1} (${aggregation})`,
          color: colors[colorIdx % colors.length],
        };
        colorIdx++;
      }
    }
  }

  return config;
}