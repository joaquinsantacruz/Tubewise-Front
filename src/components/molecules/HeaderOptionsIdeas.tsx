import React, { useState } from "react";
import PriorityFilterIdeas from "./ideas/PriorityFilterIdeas";
import IconRounded from "../atoms/IconRounded";
import GirdIcon from "@/assets/icons/ideas-mark/border_all.svg";
import { useIdeas } from "../../hooks/useIdeas";
import { useModal } from "../../hooks/useModal";
import IdeasCreateForm from "../organisms/IdeasCreateForm";
import { Plus } from "lucide-react";
import ButtonRed from "../atoms/ButtonRed";
import Guider from "../atoms/Guider";

const HeaderOptionsIdeas: React.FC = () => {
  const { openModal } = useModal();
  const { grid, handleGrid } = useIdeas();
  const [openGuider, setOpenGuider] = useState<boolean>(false);

  const openModalHandler = () => {
    openModal("New Idea", <IdeasCreateForm />);
  };

  return (
    <div className="flex items-center gap-x-2">
      <div
        className="relative"
        onClick={() => handleGrid(!grid)}
        onMouseEnter={() => setOpenGuider(true)}
        onMouseLeave={() => setOpenGuider(false)}
      >
        <IconRounded focus={!grid} img={GirdIcon} />

        <Guider show={openGuider} position="left-1/2 bottom-[-30px] -translate-x-1/2">
          <p>Grid layout</p>
        </Guider>
      </div>
      <PriorityFilterIdeas />
      <ButtonRed click={openModalHandler} h="h-9.5" w="w-35">
        <div className="flex items-center gap-x-1">
          <Plus strokeWidth={4} className="w-4 h-4" />
          <span>Add New Idea</span>
        </div>
      </ButtonRed>
    </div>
  );
};

export default HeaderOptionsIdeas;
