export interface ParsedData {
  startDate: Date;
  endDate: Date;
  data: number[][];
}

export interface Workspace {
  fileName: string;
  data: ParsedData;
  years: { startDate: Date; offset: number }[];
  panelCount?: number;
  costKwh?: number;
  panelProfile?: number[];
  winterProfile?: number[];
  generationData?: number[][];
  yearImpact?: {
    surplusDeficit: { day: number; time: string; surplusDeficit1: number; surplusDeficit2: number }[];
    stats: {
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
    };
  };
}

export interface WorkspaceList {
  workspaces: string[];
}

export function parseCSV(content: string, fileName: string): Workspace {
  const lines = content.trim().split("\n");
  const rows: number[][] = [];
  const dates: Date[] = [];
  const skippedRows: { rowNum: number; content: string }[] = [];
  const gapDays: number[] = [];
  const parseErrors: { row: number; col: number; value: string }[] = [];

  let firstDate: Date | null = null;
  let lastDate: Date | null = null;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    const parts = line.split(",");
    const recordType = parts[0]?.trim();
    const dateStr = parts[1]?.trim();

    if (recordType !== "300") {
      skippedRows.push({ rowNum: i + 1, content: line });
      continue;
    }

    if (!dateStr || dateStr.length !== 8) {
      skippedRows.push({ rowNum: i + 1, content: line });
      continue;
    }

    const year = parseInt(dateStr.slice(0, 4), 10);
    const month = parseInt(dateStr.slice(4, 6), 10) - 1;
    const day = parseInt(dateStr.slice(6, 8), 10);
    const currentDate = new Date(year, month, day);

    if (!firstDate || currentDate < firstDate) {
      firstDate = currentDate;
    }
    if (!lastDate || currentDate > lastDate) {
      lastDate = currentDate;
    }

    dates.push(currentDate);

    const values: number[] = [];
    for (let col = 2; col < 50; col++) {
      const rawValue = parts[col]?.trim();
      const numericValue = parseFloat(rawValue || "");

      if (isNaN(numericValue)) {
        const prevValue = values.length > 0 ? values[values.length - 1] : 0;
        parseErrors.push({
          row: i + 1,
          col: col - 1,
          value: rawValue || "(empty)",
        });
        values.push(prevValue);
      } else {
        values.push(numericValue);
      }
    }

    rows.push(values);
  }

  const sortedIndices = dates
    .map((d, idx) => ({ date: d, idx }))
    .sort((a, b) => a.date.getTime() - b.date.getTime())
    .map((item) => item.idx);

  const sortedRows: number[][] = [];
  const sortedDates: Date[] = [];
  for (const idx of sortedIndices) {
    sortedRows.push(rows[idx]);
    sortedDates.push(dates[idx]);
  }

  const sortedData = sortedRows.map((row, i) => ({
    date: sortedDates[i],
    row,
  }));

  const finalData: number[][] = [];
  let prevRow: number[] | null = null;

  if (sortedData.length > 0 && firstDate && lastDate) {
    const currentFirst = new Date(firstDate);
    currentFirst.setHours(0, 0, 0, 0);
    const currentLast = new Date(lastDate);
    currentLast.setHours(0, 0, 0, 0);

    for (
      let d = new Date(currentFirst);
      d.getTime() <= currentLast.getTime();
      d.setDate(d.getDate() + 1)
    ) {
      const found = sortedData.find(
        (item) => item.date.getTime() === d.getTime(),
      );

      if (found) {
        finalData.push(found.row);
        prevRow = found.row;
      } else if (prevRow) {
        finalData.push([...prevRow]);
        gapDays.push(d.getTime());
      }
    }
  } else if (sortedData.length > 0) {
    for (const item of sortedData) {
      finalData.push(item.row);
    }
  }

  if (skippedRows.length > 0) {
    console.log(`Skipped ${skippedRows.length} rows:`);
    for (const row of skippedRows) {
      console.log(`  Row ${row.rowNum}: ${row.content}`);
    }
  }

  if (gapDays.length > 0) {
    console.log(`Gap days encountered, filled with previous day values:`);
    for (const gap of gapDays) {
      console.log(`  ${new Date(gap).toISOString().split("T")[0]}`);
    }
  }

  if (parseErrors.length > 0) {
    console.log(`Parse errors, using previous day values:`);
    for (const err of parseErrors) {
      console.log(`  Row ${err.row}, Col ${err.col}: "${err.value}"`);
    }
  }

  // Compute years array: 365-day blocks starting from offset 0
  const years: { startDate: Date; offset: number }[] = [];
  for (let offset = 0; offset < finalData.length; offset += 365) {
    const yearStartDate = new Date(firstDate!);
    yearStartDate.setDate(yearStartDate.getDate() + offset);
    years.push({ startDate: yearStartDate, offset });
  }

  return {
    fileName,
    data: {
      startDate: firstDate!,
      endDate: lastDate!,
      data: finalData,
    },
    years,
  };
}

export function loadWorkspaces(): string[] {
  try {
    const stored = localStorage.getItem("workspaces");
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export function saveWorkspace(workspace: Workspace): void {
  const workspaces = loadWorkspaces();
  if (!workspaces.includes(workspace.fileName)) {
    workspaces.push(workspace.fileName);
    localStorage.setItem("workspaces", JSON.stringify(workspaces));
  }
  const serialized = {
    ...workspace,
    data: {
      ...workspace.data,
      startDate: workspace.data.startDate.toISOString(),
      endDate: workspace.data.endDate.toISOString(),
    },
  };
  localStorage.setItem(workspace.fileName, JSON.stringify(serialized));
}

export function updateWorkspace(workspace: Workspace): void {
  saveWorkspace(workspace);
}

export function loadWorkspace(fileName: string): Workspace | null {
  try {
    const stored = localStorage.getItem(fileName);
    if (!stored) return null;
    const parsed = JSON.parse(stored);
    return {
      ...parsed,
      data: {
        ...parsed.data,
        startDate: new Date(parsed.data.startDate),
        endDate: new Date(parsed.data.endDate),
      },
      years: parsed.years?.map((y: { startDate: string; offset: number }) => ({
        startDate: new Date(y.startDate),
        offset: y.offset,
      })) || [],
      yearImpact: parsed.yearImpact ? {
        surplusDeficit: parsed.yearImpact.surplusDeficit?.map((p: Record<string, unknown>) => ({
          day: Number(p.day),
          time: String(p.time),
          surplusDeficit1: Number(p.surplusDeficit1),
          surplusDeficit2: Number(p.surplusDeficit2),
        })) || [],
        stats: {
          year1Label: String(parsed.yearImpact.stats?.year1Label || ""),
          year2Label: String(parsed.yearImpact.stats?.year2Label || ""),
          deficit1: Number(parsed.yearImpact.stats?.deficit1 || 0),
          deficit2: Number(parsed.yearImpact.stats?.deficit2 || 0),
          costWithSolar1: Number(parsed.yearImpact.stats?.costWithSolar1 || 0),
          costWithSolar2: Number(parsed.yearImpact.stats?.costWithSolar2 || 0),
          costWithoutSolar1: Number(parsed.yearImpact.stats?.costWithoutSolar1 || 0),
          costWithoutSolar2: Number(parsed.yearImpact.stats?.costWithoutSolar2 || 0),
          solarSavings1: Number(parsed.yearImpact.stats?.solarSavings1 || 0),
          solarSavings2: Number(parsed.yearImpact.stats?.solarSavings2 || 0),
        },
      } : undefined,
    };
  } catch {
    return null;
  }
}

export function deleteWorkspace(fileName: string): void {
  const workspaces = loadWorkspaces().filter((w) => w !== fileName);
  localStorage.setItem("workspaces", JSON.stringify(workspaces));
  localStorage.removeItem(fileName);
}

export function calculateYearlyTotals(workspace: Workspace): Array<{ startDate: Date; endDate: Date; total: number }> {
  const { data, endDate: workspaceEndDate } = workspace.data;
  const result: Array<{ startDate: Date; endDate: Date; total: number }> = [];

  // Use workspace.years if available, otherwise compute from data
  const yearsToUse = workspace.years && workspace.years.length > 0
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

  for (let i = 0; i < yearsToUse.length; i++) {
    const year = yearsToUse[i];
    const nextYear = yearsToUse[i + 1];
    const endDate = nextYear ? nextYear.startDate : workspaceEndDate;

    const offset = year.offset;
    let total = 0;

    for (let j = 0; j < 365 && offset + j < data.length; j++) {
      total += data[offset + j].reduce((sum, v) => sum + v, 0);
    }

    result.push({
      startDate: year.startDate,
      endDate,
      total,
    });
  }

  return result;
}
