import React, {
  createContext,
  type ReactNode,
  useEffect,
  useState,
} from "react";
import type { Project } from "../types/projects";
import { useChannel } from "./ChannelContext";
import { useQuery } from "@tanstack/react-query";
import { get_projects_by_channel } from "../services/production.service";

interface last {
  id: number | undefined;
  idea_id: number | undefined;
  title: string | undefined;
}

interface ProjectsContextType {
  projects: Project[];
  projectsData: Project[];
  setPriority: (val: number | undefined) => void;
  status: number | undefined;
  priority: number | undefined;
  setStatus: (val: number | undefined) => void;
  refetchProjects: () => void;
  filterProjects: (priority: number, status: number) => void;
  lastProject: last | null;
  setLastProject: React.Dispatch<React.SetStateAction<last | null>>;
  isLoading: boolean;
  in_production: number;
  setInProduction: (val: number) => void;
}

export const ProjectsContext = createContext<ProjectsContextType | undefined>(
  undefined
);

interface ProjectsProviderProps {
  children: ReactNode;
}

export const ProjectsProvider: React.FC<ProjectsProviderProps> = ({
  children,
}) => {
  const { channelsSelected: channel } = useChannel();
  const [in_production, setInProduction] = useState<number>(0);
  const [priority, setPriority] = useState<number | undefined>(undefined);
  const [status, setStatus] = useState<number | undefined>(undefined);
  const [lastProject, setLastProject] = useState<last | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const channelId = channel?.id;

  const {
    data: projectsData = [],
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["production", "projects", channelId],
    queryFn: async () => {
      if (!channelId) return [];
      return await get_projects_by_channel(channelId);
    },
    enabled: !!channelId,
    retry: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    refetchInterval: false,
  });

  const filterProjects = (priority?: number, status?: number) => {
    if (projectsData.length === 0) return;

    let projectsFilter = [...projectsData];

    if (status) {
      projectsFilter = projectsFilter.filter((p) => p.status_id === status);
    }
    if (priority) {
      projectsFilter = projectsFilter.filter((p) => p.priority_id === priority);
    }

    setProjects(projectsFilter);
  };

  useEffect(() => {
    if (projectsData && projectsData.length > 0) {
      setInProduction(projectsData.length);
      setProjects((prev) => {
        const sameLength = prev.length === projectsData.length;
        const sameIds = prev.every((p, i) => p.id === projectsData[i].id);
        if (sameLength && sameIds) return prev; 
        return projectsData;
      });
    }
  }, [projectsData]);

  useEffect(() => {
    filterProjects(priority, status);
  }, [status, priority]);

  useEffect(() => {
    if (lastProject) {
      localStorage.setItem("idea_converted", JSON.stringify(lastProject));
    }
  }, [lastProject]);

  useEffect(() => {
    const saved = localStorage.getItem("idea_converted");
    if (saved) {
      setLastProject(JSON.parse(saved));
    }
  }, []);

  return (
    <ProjectsContext.Provider
      value={{
        lastProject,
        filterProjects,
        projectsData,
        setLastProject,
        projects,
        setPriority,
        priority,
        setStatus,
        status,
        setInProduction,
        in_production,
        refetchProjects: refetch,
        isLoading,
      }}
    >
      {children}
    </ProjectsContext.Provider>
  );
};
