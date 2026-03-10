import React from "react";
import { useModal } from "../../hooks/useModal";
import { Plus } from "lucide-react";
import ButtonRed from "../atoms/ButtonRed";
import FreestyleTaskCreateForm from "../organisms/FreestyleTaskCreateForm";

const HeaderOptionsProjects: React.FC = () => {
  const { openModal } = useModal();

  const openModalHandler = () => {
    openModal("New Freestyle Project", <><FreestyleTaskCreateForm /></>);
  };

  return (
    <div className="flex items-center gap-x-2">
      <ButtonRed click={openModalHandler} h="h-9.5" w="w-60">
        <Plus strokeWidth={4} className="w-4 h-4" />
        <span>Add New Freestyle Project</span>
      </ButtonRed>
    </div>
  );
};

export default HeaderOptionsProjects;
