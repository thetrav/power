import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function BatteryTab() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Battery</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">Coming soon...</p>
      </CardContent>
    </Card>
  );
}