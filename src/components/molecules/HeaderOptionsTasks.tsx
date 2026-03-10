import React from "react";
import { useModal } from "../../hooks/useModal";
import { Plus } from "lucide-react";
import ButtonRed from "../atoms/ButtonRed";
import TemplateTasksCreateForm from "../organisms/TemplateTasksCreateForm";
import { TemplateTasksProvider } from "../../contexts/TemplateTasksContext";

interface HeaderOptionsTasksProps {
  template_id: number;
}
const HeaderOptionsTasks: React.FC<HeaderOptionsTasksProps> = ({template_id}) => {
  const { openModal } = useModal();

  const openModalHandler = () => {
    openModal("New Default Task", <TemplateTasksProvider>
        <TemplateTasksCreateForm template_id={template_id} />
      </TemplateTasksProvider>);
  };

  return (
    <div className="flex items-center gap-x-2">
      <ButtonRed click={openModalHandler} h="h-9.5" w="w-35">
        <Plus strokeWidth={4} className="w-4 h-4" /> Add New Task
      </ButtonRed>
    </div>
  );
};

export default HeaderOptionsTasks;
