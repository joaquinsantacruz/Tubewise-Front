import ButtonRed from "../atoms/ButtonRed";
import { useState } from "react";
import { useToast } from "../../hooks/useToast";
import { useModal } from "../../hooks/useModal";
import ErrorMessage from "../atoms/ErrorMessage";
import ButtonWhite from "../atoms/ButtonWhite";
import { useTemplateTasks } from "../../hooks/useTemplateTasks";

interface TemplateTaskDeleteProps {
  task_id: number;
  name: string;
}

const DeleteTemplateTask: React.FC<TemplateTaskDeleteProps> = ({
  task_id: id,
  name
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [isDeleted, setIsDeleted] = useState(false);
  const {closeModal} = useModal();
  const [error, setError] = useState("");
  const {DeleteTask,refetchTemplateTasks} = useTemplateTasks();
  const { showToast } = useToast();
  const handleDelete = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      await DeleteTask(id);
      setIsDeleted(true);
      refetchTemplateTasks();
      showToast({
        type: "success",
        title: "Task deleted",
        description: `Your task "${name}" was successfully deleted!`,
      });
      closeModal();
    } catch (err) {
      console.error(err);
      setError("Something went wrong while deleting the task.");
    } finally {
      setIsLoading(false);
    }
  };

  if (isDeleted) {
    return (
      <div className="p-4 text-green-600 text-center">
        Task deleted successfully.
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-y-4 mt-10">
       {
        error && <ErrorMessage>{error}</ErrorMessage>
      }
      <div className="flex flex-col gap-y-2 text-sm">
          <p>{name}</p>
      </div>

      {error && <p className="text-red-500 text-sm">{error}</p>}

      <form
        onSubmit={handleDelete}
        className="flex w-full mt-5 justify-end gap-x-2"
      > 
        <ButtonWhite h="h-9" w="w-30" onClick={closeModal}>Cancel</ButtonWhite>
        <ButtonRed type="submit" load={isLoading} succes={isDeleted} h="h-9" w="w-30">
          Delete Task
        </ButtonRed>
      </form>
    </div>
  );
};

export default DeleteTemplateTask;
