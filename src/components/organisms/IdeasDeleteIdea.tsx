import ButtonRed from "../atoms/ButtonRed";
import { useState } from "react";
import { delete_idea } from "../../services/ideas.service";
import { useToast } from "../../hooks/useToast";
import { useIdeas } from "../../hooks/useIdeas";
import { useModal } from "../../hooks/useModal";
import ErrorMessage from "../atoms/ErrorMessage";
import ButtonWhite from "../atoms/ButtonWhite";

interface IdeasDeleteProps {
  id: number;
  title: string;
}

const IdeasDeleteIdea: React.FC<IdeasDeleteProps> = ({
  id,
  title
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [isDeleted, setIsDeleted] = useState(false);
  const {closeModal} = useModal();
  const [error, setError] = useState("");
  const { refetchIdeas } = useIdeas();
  const { showToast } = useToast();
  const handleDelete = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      await delete_idea(id);
      setIsDeleted(true);
      refetchIdeas();
      showToast({
        type: "success",
        title: "Idea deleted",
        description: `Your idea "${title}" was successfully deleted!`,
      });
      closeModal();
    } catch (err) {
      console.error(err);
      setError("Something went wrong while deleting the idea.");
    } finally {
      setIsLoading(false);
    }
  };

  if (isDeleted) {
    return (
      <div className="p-4 text-green-600 text-center">
        Idea deleted successfully.
      </div>
    );
  }



  return (
    <div className="flex flex-col gap-y-4 mt-10">
       {
        error && <ErrorMessage>{error}</ErrorMessage>
      }
      <div className="flex flex-col gap-y-2 text-sm">
          <p>{title}</p>
      </div>

      {error && <p className="text-red-500 text-sm">{error}</p>}

      <form
        onSubmit={handleDelete}
        className="flex w-full mt-5 justify-end gap-x-2"
      > 
        <ButtonWhite h="h-9" w="w-30" onClick={closeModal}>Cancel</ButtonWhite>
        <ButtonRed load={isLoading} succes={isDeleted} h="h-9" w="w-30">
          Delete idea
        </ButtonRed>
      </form>
    </div>
  );
};

export default IdeasDeleteIdea;
