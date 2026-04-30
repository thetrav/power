import React, { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  parseCSV,
  loadWorkspaces,
  loadWorkspace,
  type Workspace,
} from "@/lib/csvParser";

const Home = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [workspaceList, setWorkspaceList] = useState<string[]>(() => loadWorkspaces());

  const handleLoadDemo = async () => {
    const fileName = "detailed_power_usage_20240424_20260424.csv";
    const response = await fetch(`${import.meta.env.BASE_URL}${fileName}`);
    const content = await response.text();
    const workspace = parseCSV(content, fileName);
    localStorage.setItem(fileName, JSON.stringify(workspace));

    const existing = loadWorkspaces();
    if (!existing.includes(fileName)) {
      const updated = [...existing, fileName];
      localStorage.setItem("workspaces", JSON.stringify(updated));
      setWorkspaceList(updated);
    }

    navigate(`/workspace/${encodeURIComponent(fileName)}`);
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const content = await file.text();
    const workspace = parseCSV(content, file.name);
    localStorage.setItem(file.name, JSON.stringify(workspace));

    const existing = loadWorkspaces();
    if (!existing.includes(file.name)) {
      const updated = [...existing, file.name];
      localStorage.setItem("workspaces", JSON.stringify(updated));
      setWorkspaceList(updated);
    }

    navigate(`/workspace/${encodeURIComponent(file.name)}`);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleLoadWorkspace = (fileName: string) => {
    const ws = loadWorkspace(fileName);
    if (ws) {
      navigate(`/workspace/${encodeURIComponent(fileName)}`);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-background p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-heading text-primary tracking-wider">Power</h1>
          <p className="text-muted-foreground font-body">Solar power analysis tool</p>
        </div>

        <div className="space-y-4">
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
          <Button onClick={handleLoadDemo} variant="outline" className="w-full">
            Use Demo Data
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
      </div>
    </div>
  );
};

export default Home;