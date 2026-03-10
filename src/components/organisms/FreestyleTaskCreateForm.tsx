import ButtonRed from "../atoms/ButtonRed";
import InputString from "../atoms/InputString";
import CollaboratorDropdown from "../molecules/CollaboratorDropDown";
import ErrorMessage from "../atoms/ErrorMessage";
import { useState, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { useTasks } from "../../hooks/useTasks";
import { yupResolver } from "@hookform/resolvers/yup";
import { useProjects } from "../../hooks/useProjects";
import { useModal } from "../../hooks/useModal";
import { get_collaborators_by_channel } from "../../services/channels.service";
import { useChannel } from "../../contexts/ChannelContext";
import type { User } from "../../types/user";
import { freestyleSchema } from "../../schemas/freestyletask.schema";
import { useToast } from "../../hooks/useToast";
import InputDate from "../atoms/InputDate";
import type { InferType } from "yup";
import {
  create_freestyletask,
  create_freestyleproject,
} from "../../services/production.service";

type FreestyleFormInput = InferType<typeof freestyleSchema>;

interface ChannelUser extends User {
  role?: string;
}

const FreestyleTaskCreateForm = ({ id }: { id?: number }) => {
  const { showToast } = useToast();
  const { closeModal } = useModal();
  const [generalError, setGeneralError] = useState("");
  const [loadingUsers, setLoadingUsers] = useState<boolean>(false);
  const { channelsSelected } = useChannel();
  const { refetchProjects } = useProjects();
  const [users, setUsers] = useState<ChannelUser[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSucces, setIsSucces] = useState<boolean>(false);
   const { refetchTasks } = useTasks();
  const form = useForm<FreestyleFormInput>({
    resolver: yupResolver(freestyleSchema),
    mode: "onBlur",
  });

  const register = form.register;
  const handleSubmit = form.handleSubmit;
  const errors = form.formState.errors;
  const control = form.control;

  useEffect(() => {
    const fecthUsers = async () => {
      if (!channelsSelected?.id) return;
      setLoadingUsers(true);
      const response = await get_collaborators_by_channel(channelsSelected?.id);
      setUsers(response);
      setLoadingUsers(false);
    };

    fecthUsers();
  }, [channelsSelected]);

  const onSubmit = async (data: FreestyleFormInput) => {
    if (!data.collaborator || data.collaborator === 0) {
      setGeneralError("Please select a collaborator to assign the task.");
      return;
    }

    setIsLoading(true);
    setGeneralError("");

    const task = data.task;
    const assignee_id = data.collaborator;
    const instructions = data?.instructions;
    const deadlinde = data.deadline;
    const channel_id = channelsSelected?.id;
    try {
      if (!id) {
        await create_freestyleproject(
          channel_id,
          task,
          assignee_id,
          instructions,
          deadlinde
        );
      } else {
        await create_freestyletask(
          id,
          channel_id,
          task,
          assignee_id,
          instructions,
          deadlinde
        );
        refetchTasks();
      }
      setIsSucces(true);
      showToast({
        type: "success",
        title: "Freestyletask created",
        description: `The freestyletask was successfully created!`,
      });
      refetchProjects();
      closeModal();
    } catch (error) {
      setGeneralError("An error occurred while assigning the task.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-y-4 mt-10"
    >
      {generalError && <ErrorMessage>{generalError}</ErrorMessage>}
      <InputString
        type="text"
        label="Task"
        {...register("task")}
        placeholder=""
        error={errors.task?.message}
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

      <InputDate
        label="Deadline (optional)"
        error={errors.deadline?.message}
        {...register("deadline")}
      />

      <InputString
        type=""
        label="Instructions (optional)"
        asTextarea
        placeholder="Enter the text here"
        rows={4}
        {...register("instructions")}
        error={errors.instructions?.message}
      />

      <div className="flex w-full mt-5 justify-end gap-x-2">
        <ButtonRed succes={isSucces} load={isLoading} h="h-9" w="w-30">
          Create task
        </ButtonRed>
      </div>
    </form>
  );
};

export default FreestyleTaskCreateForm;
