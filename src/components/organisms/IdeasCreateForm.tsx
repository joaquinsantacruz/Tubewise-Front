import ButtonRed from "../atoms/ButtonRed";
import InputString from "../atoms/InputString";
import InputCreatableSelect from "../atoms/InputCreatableSelect";
import { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { ideaCreateSchema } from "../../schemas/ideas.shcema";
import ButtonWhite from "../atoms/ButtonWhite";
import { create_idea } from "../../services/ideas.service";
import { useChannel } from "../../contexts/ChannelContext";
import { useIdeas } from "../../hooks/useIdeas";
import { useCategories } from "../../hooks/useCategories";
import { useToast } from "../../hooks/useToast";
import { useModal } from "../../hooks/useModal";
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

// interface Channel {
//   id: number;
//   logo?: string;
//   name: string;
// }

const IdeasCreateForm = () => {
  const { categories } = useCategories();
  const { showToast } = useToast();
  const [initialOptions, setInitialOptions] = useState<Option[]>([]);
  const { refetchIdeas } = useIdeas();
  const { closeModal } = useModal();
  const [generalError, setGeneralError] = useState("");
  const { channelsSelected, workspaceSelected } = useChannel();

  const [channelId, setChannelId] = useState<number | undefined>(
    channelsSelected?.id
  );

  useEffect(() => {
    setChannelId(channelsSelected?.id);
    if (!workspaceSelected) return;

    const options = categories.map((cat) => ({
      value: cat.name,
      label: cat.name,
    }));

    setInitialOptions(options);
  }, [channelsSelected?.id, categories, workspaceSelected]);

  const form = useForm<IdeasFormInput>({
    resolver: yupResolver(ideaCreateSchema),
    mode: "onBlur",
    defaultValues: {
      title: "",
      summary: "",
      priority_id: 0,
      channel_id: channelId,
      categories: [],
    },
  });

  const register = form.register;
  const handleSubmit = form.handleSubmit;
  const errors = form.formState.errors;
  const reset = form.reset;

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSucces, setIsSucces] = useState<boolean>(false);

  const onSubmit = async (data: IdeasFormInput) => {
    setIsLoading(true);
    setGeneralError("");

    const title = data.title;
    const summary = data.summary;
    const priority_id = data.priority_id;
    const channel_id = data.channel_id ?? channelId;
    const state_id = 2;
    const categories = data.categories || [];

    try {
      await create_idea({
        title,
        priority_id,
        summary,
        state_id,
        channel_id,
        categories,
      });

      refetchIdeas();
      setIsSucces(true);
      showToast({
        type: "success",
        title: "Idea created",
        description: `Your idea "${title}" was successfully added!`,
      });
      closeModal();
    } catch (error) {
      setGeneralError("Something went wrong while creating the idea.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-y-4 mt-10"
    >
      {
        generalError && <ErrorMessage>{generalError}</ErrorMessage>
      }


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

      <div className="flex w-full mt-5 justify-end gap-x-2">
        <span
          onClick={() => {
            setIsSucces(false);
            reset({
              title: "",
              summary: "",
              priority_id: 0,
              channel_id: channelId,
              categories: [],
            });
          }}
        >
          <ButtonWhite h="h-9" w="w-30">
            Clear all
          </ButtonWhite>
        </span>
        <ButtonRed succes={isSucces} load={isLoading} h="h-9" w="w-30" type="submit">
          Create idea
        </ButtonRed>
      </div>
    </form>
  );
};

export default IdeasCreateForm;
