import { useModal } from "../../hooks/useModal";
import { useToast } from "../../hooks/useToast";
import ButtonRed from "../atoms/ButtonRed";
import { convert_idea_to_project } from "../../services/ideas.service";
import { useProjects } from "../../hooks/useProjects";
import { useQueryClient } from "@tanstack/react-query";
import { useIdeas } from "../../hooks/useIdeas";
import { useState } from "react";

interface ConfirmProjectProps {
  idea_id: number;
  title: string;
  onCancel: () => void;
}

const ConfirmProject: React.FC<ConfirmProjectProps> = ({
  idea_id,
  title,
  onCancel,
}) => {
  const { closeModal } = useModal();
  const { showToast } = useToast();
  const [success, setSucces] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const { refetchIdeas } = useIdeas();
  const { refetchProjects, setLastProject, setInProduction, in_production } =
    useProjects();
  const queryClient = useQueryClient();

  const handleConvert = async () => {
    try {
      setIsLoading(true);
      const project = await convert_idea_to_project(idea_id);
      refetchProjects();
      queryClient.invalidateQueries({ queryKey: ["chat", "projectThreads"] });

      showToast({
        type: "success",
        title: "Idea converted",
        description: `The idea "${title}" was successfully turned into a project.`,
      });

      setLastProject({ id: project.id, idea_id, title });
      setInProduction(in_production + 1);
      refetchIdeas();
      setIsLoading(false);
      setSucces(true);
      closeModal();
    } catch (error) {
      showToast({
        type: "error",
        title: "Error converting idea",
        description: "Something went wrong. Please try again.",
      });
    }
  };

  return (
    <div className="flex flex-col gap-6 p-4">
      <div className="text-center">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Confirm conversion
        </h3>
        <p className="text-sm text-gray-600">
          Are you sure you want to convert <strong>{title}</strong> into a
          project?
        </p>
      </div>
      <div className="flex gap-3 justify-end">
        <button
          onClick={() => {
            closeModal();
            onCancel();
          }}
          className="px-4 py-2 cursor-pointer text-sm border border-gray-300 rounded-full hover:bg-gray-50 transition-colors"
        >
          Cancel
        </button>
        <ButtonRed
          succes={success}
          load={isLoading}
          click={handleConvert}
          w="w-24"
          h="h-9"
        >
          Convert
        </ButtonRed>
      </div>
    </div>
  );
};

export default ConfirmProject;
