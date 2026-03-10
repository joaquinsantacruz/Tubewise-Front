import ButtonRed from "../atoms/ButtonRed";
import InputString from "../atoms/InputString";
import { useEffect, useState } from "react";
import { useForm, Controller, useWatch } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import {
  templateTaskCreateSchema,
  templateTaskUpdateSchema,
  type TemplateTaskCreateFormValues,
  type TemplateTaskUpdateFormValues,
} from "../../schemas/template_task.schema";
import ButtonWhite from "../atoms/ButtonWhite";
// import { create_task, edit_task } from "../../services/templateTasks.service";
import { useChannel } from "../../contexts/ChannelContext";
import { useToast } from "../../hooks/useToast";
import { useModal } from "../../hooks/useModal";
import { useTemplateTasks } from "../../hooks/useTemplateTasks";
import ErrorMessage from "../atoms/ErrorMessage";
import ToggleSwitch from "../atoms/ToggleSwitch";
import CollaboratorDropdown from "../molecules/CollaboratorDropDown";
import type { User } from "../../types/user";
import { get_collaborators_by_channel } from "../../services/channels.service";

export interface TaskFormProps {
  template_id: number;
  initialData?: {
    id: number;
    name: string;
    default_collaborator_id: number | null;
    auto_assign: boolean;
    order: number;
  };
  onSuccess?: () => void;
}
interface ChannelUser extends User {
  role?: string;
}

export default function TemplateTasksCreateForm({
  template_id,
  initialData,
  onSuccess,
}: TaskFormProps) {
  const isEditing = Boolean(initialData?.id);
  const { showToast } = useToast();
  const { closeModal } = useModal();
  const { setTemplateId, createTask, updateTask, refetchTemplateTasks } = useTemplateTasks();

  const [generalError, setGeneralError] = useState("");
  const [users, setUsers] = useState<ChannelUser[]>([]);
  const [loadingUsers, setLoadingUsers] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const { channelsSelected } = useChannel();
  
  useEffect(() => {
    setTemplateId(template_id);
  }, [template_id, setTemplateId]);

  useEffect(() => {
    const fetchUsers = async () => {
      if (!channelsSelected?.id) return;
      setLoadingUsers(true);
      const response = await get_collaborators_by_channel(channelsSelected.id);
      setUsers(response);
      setLoadingUsers(false);
    };

    fetchUsers();
  }, [channelsSelected]);

  const getDefaultValues = () => {
    if (isEditing) {
      return {
        name: initialData?.name ?? "",
        template_id,
        default_collaborator_id: initialData?.default_collaborator_id ?? null,
        auto_assign: initialData?.auto_assign ?? false,
        order: initialData?.order ?? 1,
      } as TemplateTaskUpdateFormValues;
    } else {
      return {
        name: initialData?.name ?? "",
        template_id,
        default_collaborator_id: initialData?.default_collaborator_id ?? null,
        auto_assign: initialData?.auto_assign ?? false,
        order: initialData?.order ?? 1,
      } as TemplateTaskCreateFormValues;
    }
  };

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<any>({
    resolver: yupResolver(
      isEditing ? templateTaskUpdateSchema : templateTaskCreateSchema
    ),
    mode: "onBlur",
    defaultValues: getDefaultValues(),
  });
  
  const defaultCollaboratorId = useWatch({
    control,
    name: "default_collaborator_id",
  });
  
  useEffect(() => {
    reset(getDefaultValues());
  }, [initialData, template_id]);

  const onSubmit = async (data: any) => {
    setIsLoading(true);
    try {
      if (isEditing && initialData) {
        await updateTask(initialData.id, {
          name: data.name,
          default_collaborator_id: data.default_collaborator_id,
          auto_assign: data.auto_assign,
        });
        showToast({
          type: "success",
          title: "Task updated",
          description: `Task "${data.name}" updated successfully.`,
        });
      } else {
        await createTask({
          name: data.name,
          template_id: data.template_id,
          default_collaborator_id: data.default_collaborator_id,
          auto_assign: data.auto_assign,
        });
        showToast({
          type: "success",
          title: "Task created",
          description: `Task "${data.name}" created successfully.`,
        });
      }

      refetchTemplateTasks();
      setIsSuccess(true);
      closeModal();
      onSuccess?.();
    } catch (err) {
      console.error("Task save error:", err);
      setGeneralError("Something went wrong while saving the task.");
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
        label="Task Name"
        {...register("name")}
        placeholder="Enter the task name"
        error={errors.name?.message as string}
      />

      <Controller
        name="default_collaborator_id"
        control={control}
        render={({ field }) => (
          <div>
            <CollaboratorDropdown
              users={users}
              value={field.value ?? null}
              onChange={field.onChange}
              loading={loadingUsers}
            />
            {errors.default_collaborator_id && (
              <p className="text-red-500 text-sm mt-1">
                {errors.default_collaborator_id.message as string}
              </p>
            )}
          </div>
        )}
      />
      {defaultCollaboratorId &&(

      <Controller
        control={control}
        name="auto_assign"
        render={({ field }) => (
          <>
            <label className="font-medium text-gray-700">Auto-assign?</label>
            <div className="flex items-center gap-3">
              <ToggleSwitch checked={field.value ?? false} onChange={field.onChange} />
            </div>
          </>
        )}
      />
      )}

      <div className="flex w-full mt-5 justify-end gap-x-2">
        <ButtonWhite
          h="h-9"
          w="w-30"
          onClick={() => reset(getDefaultValues())}
        >
          {isEditing ? "Reset" : "Clear All"}
        </ButtonWhite>

        <ButtonRed
          succes={isSuccess}
          load={isLoading}
          h="h-9"
          w="w-30"
          type="submit"
        >
          {isEditing ? "Update Task" : "Create Task"}
        </ButtonRed>
      </div>
    </form>
  );
}
