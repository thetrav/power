import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { HashRouter, Routes, Route, useParams } from "react-router-dom";
import Home from "./pages/Home";
import WorkspacePage from "./pages/WorkspacePage";
import NotFound from "./pages/NotFound";
import { loadWorkspace } from "./lib/csvParser";
import { useEffect, useState } from "react";
import type { Workspace } from "./lib/csvParser";

const queryClient = new QueryClient();

function WorkspaceLoader() {
  const { fileName } = useParams<{ fileName: string }>();
  const [workspace, setWorkspace] = useState<Workspace | null>(null);

  useEffect(() => {
    if (fileName) {
      const ws = loadWorkspace(decodeURIComponent(fileName));
      setWorkspace(ws);
    }
  }, [fileName]);

  if (!workspace) {
    return <div>Loading...</div>;
  }

  return <WorkspacePage workspace={workspace} />;
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <HashRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/workspace/:fileName" element={<WorkspaceLoader />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </HashRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;