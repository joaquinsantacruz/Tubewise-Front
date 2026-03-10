import React from "react";
import { useModal } from "../../hooks/useModal";
import { Plus } from "lucide-react";
import ButtonRed from "../atoms/ButtonRed";
import FreestyleTaskCreateForm from "../organisms/FreestyleTaskCreateForm";
import { useParams } from "react-router-dom";

const HeaderOptionsProjectTasks: React.FC = () => {
  const { openModal } = useModal();
  const { id } = useParams();

  const openModalHandler = () => {
    openModal(
      "New Freestyle Task",
      <>{id && <FreestyleTaskCreateForm id={Number(id)} />}</>
    );
  };

  return (
    <div className="flex items-center gap-x-2">
      <ButtonRed click={openModalHandler} h="h-9.5" w="w-55">
        <Plus strokeWidth={4} className="w-4 h-4" />
        <span>Add New Freestyle Task</span>
      </ButtonRed>
    </div>
  );
};

export default HeaderOptionsProjectTasks;
