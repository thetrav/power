import React, { useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { UsageChart } from "@/components/UsageChart";
import {
  parseCSV,
  loadWorkspaces,
  loadWorkspace,
  saveWorkspace,
  type Workspace,
} from "@/lib/csvParser";

const Home = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [currentWorkspace, setCurrentWorkspace] = useState<Workspace | null>(null);
  const [workspaceList, setWorkspaceList] = useState<string[]>(() => loadWorkspaces());

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const content = await file.text();
    const workspace = parseCSV(content, file.name);
    saveWorkspace(workspace);

    const existing = loadWorkspaces();
    if (!existing.includes(file.name)) {
      const updated = [...existing, file.name];
      localStorage.setItem("workspaces", JSON.stringify(updated));
      setWorkspaceList(updated);
    }

    setCurrentWorkspace(workspace);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleLoadWorkspace = (fileName: string) => {
    const ws = loadWorkspace(fileName);
    if (ws) {
      setCurrentWorkspace(ws);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-background p-4">
      <div className="w-full max-w-6xl space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-heading text-primary tracking-wider">Power</h1>
          <p className="text-muted-foreground font-body">Solar power analysis tool</p>
        </div>

        <div className="flex gap-6 flex-col lg:flex-row">
          <div className="space-y-4 w-full lg:w-64 shrink-0">
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              onChange={handleFileSelect}
              className="hidden"
            />
            <Button onClick={() => fileInputRef.current?.click()} className="w-full">
              Upload CSV
            </Button>

            {workspaceList.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Workspaces</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {workspaceList.map((name) => (
                    <Button
                      key={name}
                      variant="outline"
                      onClick={() => handleLoadWorkspace(name)}
                      className="w-full justify-start"
                    >
                      {name}
                    </Button>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>

          <div className="flex-1">
            {currentWorkspace && (
              <Card className="w-full">
                <CardHeader>
                  <CardTitle className="text-lg">{currentWorkspace.fileName}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">
                    {currentWorkspace.data.startDate.toLocaleDateString()} -{" "}
                    {currentWorkspace.data.endDate.toLocaleDateString()}
                  </p>
                  <UsageChart workspace={currentWorkspace} />
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;