import React, { createContext, type ReactNode, useState, useEffect } from "react";
import { useChannel } from "./ChannelContext";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  list_tasks,
  create_task,
  edit_task,
  delete_task,
} from "../services/templateTasks.service";
import type { TemplateTask } from "../types/projects";

interface TemplateTasksContextType {
  templatetasks: TemplateTask[];
  isLoading: boolean;
  template_id: number;
  setTemplateId: (id: number) => void;
  createTask: (data: any) => Promise<void>;
  updateTask: (id: number, data: any) => Promise<void>;
  DeleteTask: (id: number) => Promise<void>;
  refetchTemplateTasks: () => void;
  setTemplateTasks: React.Dispatch<React.SetStateAction<TemplateTask[]>>;

}

export const TemplateTasksContext = createContext<
  TemplateTasksContextType | undefined
>(undefined);

interface TemplateTasksProviderProps {
  children: ReactNode;
}

export const TemplateTasksProvider: React.FC<TemplateTasksProviderProps> = ({
  children,
}) => {
  const {channelsSelected} = useChannel();
  const [template_id, setTemplateId] = useState<number>(channelsSelected?.id ?? 1);
  const queryClient = useQueryClient();
  const [localTemplateTasks, setLocalTemplateTasks] = useState<TemplateTask[]>(
    []
  );

  const {
    data: templatetasks = [],
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["template-tasks", template_id],
    queryFn: () => list_tasks(template_id),
    enabled: template_id > 0,
  });

  const createMutation = useMutation({
    mutationFn: create_task,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["template-tasks", template_id],
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) =>
      edit_task(id, data),

    onMutate: async ({ id, data }) => {
      await queryClient.cancelQueries({
        queryKey: ["template-tasks", template_id],
      });
      const previous = queryClient.getQueryData<TemplateTask[]>([
        "template-tasks",
        template_id,
      ]);
      queryClient.setQueryData<TemplateTask[]>(
        ["template-tasks", template_id],
        (old = []) =>
          old
            .map((t) => (t.id === id ? { ...t, ...data } : t))
            .sort((a, b) => a.order! - b.order!)
      );
      return { previous };
    },

    onError: (_err, _vars, context: any) => {
      if (context?.previous) {
        queryClient.setQueryData(
          ["template-tasks", template_id],
          context.previous
        );
      }
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["template-tasks", template_id],
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: delete_task,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["template-tasks", template_id],
      });
    },
  });

  const createTask = async (data: any) => {
    await createMutation.mutateAsync(data);
  };

  const updateTask = async (id: number, data: any) => {
    await updateMutation.mutateAsync({ id, data });
  };
  const DeleteTask = async (id: number) => {
    return deleteMutation.mutateAsync(id);
  };

  useEffect(() => {
    if (templatetasks.length) {
      setLocalTemplateTasks(templatetasks);
    }
  }, [templatetasks]);

  const contextValue: TemplateTasksContextType = {
    templatetasks: localTemplateTasks,
    isLoading,
    template_id,
    setTemplateId,
    setTemplateTasks: setLocalTemplateTasks,
    createTask,
    updateTask,
    DeleteTask,
    refetchTemplateTasks: refetch,
  };

  return (
    <TemplateTasksContext.Provider value={contextValue}>
      {children}
    </TemplateTasksContext.Provider>
  );
};
