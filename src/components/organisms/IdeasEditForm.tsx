import ButtonRed from "../atoms/ButtonRed";
import InputString from "../atoms/InputString";
import InputCreatableSelect from "../atoms/InputCreatableSelect";
import ButtonWhite from "../atoms/ButtonWhite";
import { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { ideaCreateSchema } from "../../schemas/ideas.shcema";
import { edit_idea } from "../../services/ideas.service";
import { useChannel } from "../../contexts/ChannelContext";
import { useIdeas } from "../../hooks/useIdeas";
import { useToast } from "../../hooks/useToast";
import { useModal } from "../../hooks/useModal";
import { useCategories } from "../../hooks/useCategories";
import InputSingleSelect from "../atoms/InputSingleSelect";
import ErrorMessage from "../atoms/ErrorMessage";
type IdeasFormInput = {
  title: string;
  summary: string;
  priority_id: number;
  channel_id: number;
  categories: string[];
};

interface Option {
  value: string;
  label: string;
}

interface ideasEdit {
  title: string;
  summary: string;
  priority_id: number;
  categories_set: string[];
  id: number;
  state_id: number;
}

const IdeasEditForm: React.FC<ideasEdit> = ({
  title,
  summary,
  priority_id,
  categories_set,
  id,
  state_id,
}) => {
  const { closeModal } = useModal();
  const { showToast } = useToast();
  const [initialOptions, setInitialOptions] = useState<Option[]>([]);
  const { refetchIdeas } = useIdeas();
  const [generalError, setGeneralError] = useState("");
  const { channelsSelected, workspaceSelected } = useChannel();
  const { categories } = useCategories();

  const [channelId, setChannelId] = useState<number | undefined>(
    channelsSelected?.id
  );

  useEffect(() => {
    setChannelId(channelsSelected?.id);
  }, []);

  const form = useForm<IdeasFormInput>({
    resolver: yupResolver(ideaCreateSchema),
    mode: "onBlur",
    defaultValues: {
      title: title,
      summary: summary,
      priority_id: priority_id,
      channel_id: channelId,
      categories: categories_set,
    },
  });

  const register = form.register;
  const handleSubmit = form.handleSubmit;
  const errors = form.formState.errors;

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSucces, setIsSucces] = useState<boolean>(false);

  const onSubmit = async (data: IdeasFormInput) => {
    setIsLoading(true);
    setGeneralError("");

    try {
      await edit_idea(
        data.title,
        data.priority_id,
        data.summary,
        state_id,
        data.channel_id ?? channelId!,
        id,
        data.categories
      );

      setIsSucces(true);
      refetchIdeas();
      showToast({
        type: "success",
        title: "Idea updated",
        description: `Your idea "${title}" was successfully updated!`,
      });
      closeModal();
    } catch (error) {
      console.error(error);
      setGeneralError("Something went wrong while editing the idea.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    setChannelId(channelsSelected?.id);
    if (!workspaceSelected) return;

    const options = categories.map((cat) => ({
      value: cat.name,
      label: cat.name,
    }));

    setInitialOptions(options);
  }, [channelsSelected?.id, categories, workspaceSelected]);

  useEffect(() => {
    if (categories && categories.length > 0) {
      form.setValue("categories", categories_set);
    }
  }, [categories_set]);

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-y-4 mt-10"
    >
      {generalError && <ErrorMessage>{generalError}</ErrorMessage>}
      <InputString
        type="text"
        label="Title"
        {...register("title")}
        placeholder="Ex: 5 Common Mistakes New Creators Make"
        error={errors.title?.message}
      />

      <Controller
        control={form.control}
        name="categories"
        render={({ field }) => (
          <InputCreatableSelect
            workspaceId={workspaceSelected}
            label="Category (optional)"
            placeholder="Select or add category"
            options={initialOptions}
            error={errors.categories?.message}
            value={field.value || []}
            onChange={(selectedOptions) => field.onChange(selectedOptions)}
          />
        )}
      />

      <Controller
        control={form.control}
        name="priority_id"
        render={({ field }) => (
          <InputSingleSelect
            label="Priority"
            placeholder="Select the priority"
            error={errors.priority_id?.message}
            options={[
              { value: 1, label: "High" },
              { value: 2, label: "Medium" },
              { value: 3, label: "Low" },
            ]}
            value={field.value}
            onChange={field.onChange}
          />
        )}
      />

      <InputString
        type=""
        label="Idea Summary (optional)"
        asTextarea
        placeholder="Enter the text here"
        rows={4}
        {...register("summary")}
        error={errors.summary?.message}
      />

      {generalError && (
        <p className="text-red-500 text-sm mt-1">{generalError}</p>
      )}

      <div className="flex w-full mt-5 justify-end gap-x-2">
        <ButtonWhite onClick={closeModal} h="h-9" w="w-30">
          Cancel
        </ButtonWhite>
        <ButtonRed succes={isSucces} load={isLoading} h="h-9" w="w-30">
          Edit idea
        </ButtonRed>
      </div>
    </form>
  );
};

export default IdeasEditForm;
