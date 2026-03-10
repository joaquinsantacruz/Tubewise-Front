import React, {
  createContext,
  type ReactNode,
  useEffect,
  useState,
} from "react";
import { useQuery } from "@tanstack/react-query";
import { useId } from "../hooks/useSession";
import { get_workspace_by_owner_id } from "../services/workspace.service";
import { is_token_valid } from "../utils/token";

interface Channel {
  id: number;
  channel_name: string;
  logo: string;
}

interface WorkspaceType {
  name: string;
  id: number;
  channels: Channel[];
}

interface WorkspaceContextValue {
  workspace: WorkspaceType | null;
  workspace_id: number | undefined;
  refetchWorkspace: () => void;
  resetWorkspace: () => void;
}

export const WorkspaceContext = createContext<WorkspaceContextValue | null>(
  null
);

interface WorkspaceProps {
  children: ReactNode;
}

export const WorkspaceProvider: React.FC<WorkspaceProps> = ({ children }) => {
  const id = useId();
  const [workspace, setWorkspace] = useState<WorkspaceType | null>(null);
  const [workspace_id, setWorkspaceId] = useState<number | undefined>(
    undefined
  );

  const { data, refetch } = useQuery({
    queryKey: ["workspace", id],
    queryFn: () => get_workspace_by_owner_id(),
    staleTime: 500,
    enabled: !!is_token_valid(),
  });

  useEffect(() => {
    if (!data || Object.keys(data).length === 0) {
      setWorkspace(null);
      setWorkspaceId(undefined);
    } else {
      setWorkspace(data[0]);
      setWorkspaceId(data[0].id);
    }
  }, [data, id]);

  const resetWorkspace = () => {
    setWorkspace(null);
    setWorkspaceId(undefined);
  };


  return (
    <WorkspaceContext.Provider
      value={{
        workspace,
        workspace_id,
        refetchWorkspace: refetch,
        resetWorkspace,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
};
