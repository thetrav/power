import { UsageChart } from "@/components/UsageChart";
import type { Workspace } from "@/lib/csvParser";

interface UsageTabProps {
  workspace: Workspace;
}

export function UsageTab({ workspace }: UsageTabProps) {
  return <UsageChart workspace={workspace} />;
}