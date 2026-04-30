import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { DeficitStats } from "./ImpactTab.calculations";

interface ImpactStatsProps {
  stats: DeficitStats;
}

function formatCurrency(value: number): string {
  const [whole, decimal] = Math.abs(value).toFixed(2).split(".");
  const withCommas = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `$${withCommas}.${decimal}`;
}

function formatKwh(value: number): string {
  const [whole, decimal] = Math.abs(value).toFixed(2).split(".");
  const withCommas = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `${withCommas}.${decimal} kWh`;
}

function formatYears(value: number): string {
  return value.toFixed(1);
}

export function ImpactStats({ stats }: ImpactStatsProps) {
  const [installCost, setInstallCost] = useState(10000);

  const avgSolarSavings = (stats.solarSavings1 + stats.solarSavings2) / 2;
  const yearsUntilPaidBack = avgSolarSavings > 0 ? installCost / avgSolarSavings : 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">Deficit Stats</CardTitle>
      </CardHeader>
      <CardContent>
        <table className="w-full text-center">
          <thead>
            <tr>
              <th className="text-sm text-muted-foreground font-normal text-left"></th>
              <th className="text-sm text-muted-foreground font-normal py-2">Usage (kWh)</th>
              <th className="text-sm text-muted-foreground font-normal py-2">Deficit</th>
              <th className="text-sm text-muted-foreground font-normal py-2">Cost without Solar</th>
              <th className="text-sm text-muted-foreground font-normal py-2">Cost with Solar</th>
              <th className="text-sm text-muted-foreground font-normal py-2">Solar Savings</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="text-sm py-2 text-left">{stats.year1Label}</td>
              <td className="text-sm py-2">{formatKwh(stats.usage1)}</td>
              <td className="text-sm py-2">{formatKwh(stats.deficit1)}</td>
              <td className="text-sm py-2">{formatCurrency(stats.costWithoutSolar1)}</td>
              <td className="text-sm py-2">{formatCurrency(stats.costWithSolar1)}</td>
              <td className="text-sm py-2">{formatCurrency(stats.solarSavings1)}</td>
            </tr>
            <tr>
              <td className="text-sm py-2 text-left">{stats.year2Label}</td>
              <td className="text-sm py-2">{formatKwh(stats.usage2)}</td>
              <td className="text-sm py-2">{formatKwh(stats.deficit2)}</td>
              <td className="text-sm py-2">{formatCurrency(stats.costWithoutSolar2)}</td>
              <td className="text-sm py-2">{formatCurrency(stats.costWithSolar2)}</td>
              <td className="text-sm py-2">{formatCurrency(stats.solarSavings2)}</td>
            </tr>
            <tr className="border-t">
              <td className="text-lg text-muted-foreground font-normal py-2 text-left">Average</td>
              <td className="text-lg font-bold py-2">
                {formatKwh((stats.usage1 + stats.usage2) / 2)}
              </td>
              <td className="text-lg font-bold py-2">
                {formatKwh((stats.deficit1 + stats.deficit2) / 2)}
              </td>
              <td className="text-lg font-bold py-2">
                {formatCurrency((stats.costWithoutSolar1 + stats.costWithoutSolar2) / 2)}
              </td>
              <td className="text-lg font-bold py-2">
                {formatCurrency((stats.costWithSolar1 + stats.costWithSolar2) / 2)}
              </td>
              <td className="text-lg font-bold py-2">{formatCurrency(avgSolarSavings)}</td>
            </tr>
          </tbody>
        </table>

        <div className="mt-6 flex gap-4 items-center">
          <div className="flex items-center gap-2">
            <label className="text-sm">Total Install Cost</label>
            <Input
              type="number"
              value={installCost}
              onChange={(e) => setInstallCost(Number(e.target.value))}
              className="w-32"
            />
          </div>
          <div className="flex items-center gap-2">
            <label className="text-sm">Years Until Paid Back</label>
            <span className="text-sm font-bold">{formatYears(yearsUntilPaidBack)}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}