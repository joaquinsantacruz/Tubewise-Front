import React, {
  createContext,
  type ReactNode,
  useEffect,
  useState,
} from "react";

import type { Task } from "../types/projects";
import { useQuery } from "@tanstack/react-query";
import { get_tasks_by_project } from "../services/production.service";
import { get_my_tasks } from "../services/tasks.service";
import { useChannel } from "./ChannelContext";

interface mytasks {
  channel_name: string;
  channel_logo?: string;
  project_name: string;
  task: Task;
}

interface TaskContextType {
  tasks: Task[];
  refetchTasks: () => void;
  isLoading: boolean;
  project_id: number;
  setProjectId: (val: number) => void;
  myTasks: mytasks[];
  setPriority: (val: number | undefined) => void;
  setStatus: (val: number | undefined) => void;
  refetchMyTasks: () => void;
  setEnableTasks: (val: boolean) => void;
}

export const TasksContext = createContext<TaskContextType | undefined>(
  undefined
);

interface TasksProviderProps {
  children: ReactNode;
}

export const TasksProvider: React.FC<TasksProviderProps> = ({ children }) => {
  const [project_id, setProjectIdState] = useState<number>(() => {
    const storedId = localStorage.getItem("project_id");
    return storedId ? Number(storedId) : 0;
  });
  const [priority, setPriority] = useState<number | undefined>(undefined);
  const [status, setStatus] = useState<number | undefined>(undefined);
  const [myTasks, setMyTasks] = useState<mytasks[]>([]);
  const [enableTasks, setEnableTasks] = useState<boolean>(false);
  const {workspaceSelected} = useChannel();

  useEffect(() => {
    if (project_id) {
      localStorage.setItem("project_id", String(project_id));
    }
  }, [project_id]);

  const {
    data: tasks = [],
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["tasks", project_id],
    queryFn: () => get_tasks_by_project(project_id),
    enabled: !!project_id,
    retry: false,
  });

  const { data: myTasksData = [], refetch: refetchMyTasks } = useQuery<
    mytasks[],
    Error
  >({
    queryKey: ["my-tasks", workspaceSelected],
    queryFn: () => get_my_tasks(workspaceSelected),
    enabled: enableTasks,
    retry: false,
  });

  const setProjectId = (val: number) => {
    setProjectIdState(val);
  };

  const filterMyTasks = (priority?: number, status?: number) => {
    if (myTasksData.length === 0) return;

    let taskFilter = [...myTasksData];

    if (status) {
      taskFilter = taskFilter.filter((t) => t.task.status_id === status);
    }
    if (priority) {
      taskFilter = taskFilter.filter((t) => t.task.priority_id === priority);
    }

    setMyTasks(taskFilter);
  };

  useEffect(() => {
     if(enableTasks){
      setMyTasks(myTasksData);
     }
  },[myTasksData])

  useEffect(() => {
      filterMyTasks(priority, status)
  }, [status, priority]);

  const contextValue: TaskContextType = {
    setStatus,
    tasks,
    refetchTasks: refetch,
    isLoading,
    project_id,
    setProjectId,
    myTasks,
    setEnableTasks,
    setPriority,
    refetchMyTasks,
  };

  return (
    <TasksContext.Provider value={contextValue}>
      {children}
    </TasksContext.Provider>
  );
};
