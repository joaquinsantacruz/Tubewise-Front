import ButtonRed from "../atoms/ButtonRed";
import { useState } from "react";
import { delete_task } from "../../services/tasks.service";
import { useToast } from "../../hooks/useToast";
import { useModal } from "../../hooks/useModal";
import ErrorMessage from "../atoms/ErrorMessage";
import ButtonWhite from "../atoms/ButtonWhite";
import { useTasks } from "../../hooks/useTasks";
import { useProjects } from "../../hooks/useProjects";

interface IdeasDeleteProps {
  id: number;
  title: string;
}

const ProjectTaskDelete: React.FC<IdeasDeleteProps> = ({ id, title }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [isDeleted, setIsDeleted] = useState(false);
  const { closeModal } = useModal();
  const { refetchTasks } = useTasks();
  const { refetchProjects } = useProjects();
  const [error, setError] = useState("");
  const { showToast } = useToast();
  const handleDelete = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      await delete_task(id);
      setIsDeleted(true);
      showToast({
        type: "success",
        title: "Task deleted",
        description: `"${title}" was successfully deleted!`,
      });
      refetchTasks();
      closeModal();
      refetchProjects();
    } catch (err) {
      console.error(err);
      setError("Only 'Not Started' tasks can be deleted.");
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
      {error && <ErrorMessage>{error}</ErrorMessage>}
      <div className="flex flex-col gap-y-2 text-sm">
        <p>{title}</p>
      </div>

      <form
        onSubmit={handleDelete}
        className="flex w-full mt-5 justify-end gap-x-2"
      >
        <ButtonWhite h="h-9" w="w-30" onClick={closeModal}>
          Cancel
        </ButtonWhite>
        <ButtonRed load={isLoading} succes={isDeleted} h="h-9" w="w-30">
          Delete task
        </ButtonRed>
      </form>
    </div>
  );
};

export default ProjectTaskDelete;
