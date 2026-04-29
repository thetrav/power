import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { deleteWorkspace } from "@/lib/csvParser";
import type { Workspace } from "@/lib/csvParser";

interface WorkspaceTabProps {
  workspace: Workspace;
}

export function WorkspaceTab({ workspace }: WorkspaceTabProps) {
  const navigate = useNavigate();

  const handleClose = () => {
    navigate("/");
  };

  const handleDelete = () => {
    deleteWorkspace(workspace.fileName);
    navigate("/");
  };

  return (
    <div className="space-y-2">
      <Button
        variant="outline"
        className="w-full justify-start"
        onClick={handleClose}
      >
        Close
      </Button>
      <Button
        variant="destructive"
        className="w-full justify-start"
        onClick={handleDelete}
      >
        Delete
      </Button>
    </div>
  );
}
