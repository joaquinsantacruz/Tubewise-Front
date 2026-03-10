import ButtonRed from "../atoms/ButtonRed";
import InputString from "../atoms/InputString";
import { useState, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { assignTaskSchema } from "../../schemas/task.schema";
import { useToast } from "../../hooks/useToast";
import { assign_task } from "../../services/production.service";
import { get_collaborators_by_channel } from "../../services/channels.service";
import { useChannel } from "../../contexts/ChannelContext";
import type { User } from "../../types/user";
import CollaboratorDropdown from "../molecules/CollaboratorDropDown";
import { useProjects } from "../../hooks/useProjects";
import { useTasks } from "../../hooks/useTasks";
import { useModal } from "../../hooks/useModal";
import ErrorMessage from "../atoms/ErrorMessage";


type AssignFromInput = yup.InferType<typeof assignTaskSchema>;


interface Props {
  task_id: number;
  task_title: string;
  project: string;
  collab?: number; // Optional as it should be
  instruction?: string; // Optional and consistent naming
}

interface ChannelUser extends User {
  role?: string;
}

const AssignTaskForm: React.FC<Props> = ({
  task_id,
  task_title,
  project,
  collab,
  instruction,
}) => {
  const { closeModal } = useModal();
  const { channelsSelected } = useChannel();
  const { refetchProjects } = useProjects();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSucces, setIsSucces] = useState<boolean>(false);
  const [generalError, setGeneralError] = useState("");
  const [users, setUsers] = useState<ChannelUser[]>([]);
  const [loadingUsers, setLoadingUsers] = useState<boolean>(false);
  const { showToast } = useToast();
  const { refetchTasks } = useTasks();
  
  const form = useForm<AssignFromInput>({
    resolver: yupResolver(assignTaskSchema),
    mode: "onBlur",
    defaultValues: {
      task: task_title,
      project: project || "TITLE PROJECT",
      collaborator: collab ?? 0, 
      instructions: instruction || undefined, 
    },
  });

  const register = form.register;
  const handleSubmit = form.handleSubmit;
  const errors = form.formState.errors;
  const control = form.control;

  const onSubmit = async (data: AssignFromInput) => {
    if (!data.collaborator || data.collaborator === 0) {
      setGeneralError("Please select a collaborator to assign the task.");
      return;
    }

    setIsLoading(true);
    setGeneralError("");

    const assignee_id = data.collaborator;
    const instructions = data.instructions;
    const id = task_id;

    try {
      await assign_task(id, assignee_id, instructions);
      setIsSucces(true);
      showToast({
        type: "success",
        title: "Task assigned",
        description: `The task was successfully assigned!`,
      });
      refetchProjects();
      refetchTasks();
      closeModal();
    } catch (error) {
      setGeneralError("An error occurred while assigning the task.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const fetchUsers = async () => { 
      if (!channelsSelected?.id) return;
      setLoadingUsers(true);
      try {
        const response = await get_collaborators_by_channel(channelsSelected.id);
        setUsers(response);
      } catch (error) {
        console.error("Error fetching users:", error);
        setUsers([]);
      } finally {
        setLoadingUsers(false);
      }
    };

    fetchUsers();
  }, [channelsSelected]);

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-y-4 mt-10"
    >
      {generalError && <ErrorMessage>{generalError}</ErrorMessage>}
      
      <InputString
        type="text"
        readOnly
        label="Task"
        {...register("task")}
        placeholder=""
        error={errors.task?.message}
      />
      
      <InputString
        type="text"
        readOnly
        label="Project"
        {...register("project")}
        placeholder=""
        error={errors.project?.message} // Fixed: Use correct error field
      />

      <Controller
        name="collaborator"
        control={control}
        render={({ field }) => (
          <div>
            <CollaboratorDropdown
              users={users}
              value={field.value}
              onChange={field.onChange}
              loading={loadingUsers}
            />
            {errors.collaborator && (
              <p className="text-red-500 text-sm mt-1">
                {errors.collaborator.message}
              </p>
            )}
          </div>
        )}
      />

      <InputString
        type="text" 
        label="Instructions (optional)"
        asTextarea
        placeholder="Enter the text here"
        rows={4}
        {...register("instructions")}
        error={errors.instructions?.message}
      />

      <div className="flex w-full mt-5 justify-end gap-x-2">
        <ButtonRed
          succes={isSucces}
          load={isLoading}
          h="h-9"
          w="w-30"
          type="submit"
        >
          Assign Task
        </ButtonRed>
      </div>
    </form>
  );
};

export default AssignTaskForm;