import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Workspace } from "@/lib/csvParser";

interface RawTabProps {
  workspace: Workspace;
}

export function RawTab({ workspace }: RawTabProps) {
  const formatDate = (date: Date) => {
    return date.toISOString().split("T")[0];
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Raw Data</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-auto max-h-[500px]">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-background">
              <tr>
                <th className="border p-1">Date</th>
                {Array.from({ length: 48 }, (_, i) => (
                  <th key={i} className="border p-1">
                    {Math.floor(i / 2)}:{i % 2 === 0 ? "00" : "30"}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {workspace.data.data.map((row, rowIdx) => {
                const date = new Date(workspace.data.startDate);
                date.setDate(date.getDate() + rowIdx);
                return (
                  <tr key={rowIdx}>
                    <td className="border p-1">{formatDate(date)}</td>
                    {row.map((val, colIdx) => (
                      <td key={colIdx} className="border p-1 text-right">
                        {val.toFixed(2)}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}