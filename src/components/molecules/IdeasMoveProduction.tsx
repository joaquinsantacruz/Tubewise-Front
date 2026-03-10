import React from "react";
import { useDroppable } from "@dnd-kit/core";
import { useIdeas } from "../../hooks/useIdeas";
interface Props {
  in_production: number;
}

const IdeasMoveProduction: React.FC<Props> = ({ in_production }) => {
  const { grid } = useIdeas();
  const { isOver, setNodeRef } = useDroppable({
    id: "droppable",
  });

  return (
    <div
      ref={setNodeRef}
      className={`h-45 ${
        grid ? "w-[200px] max-md:w-full" : "w-full"
      } flex flex-col items-center justify-center rounded-3xl border-dashed border-2 ${
        isOver ? "border-[#FA280F] bg-red-50" : "border-[#D1D1D1] bg-white"
      }`}
    >
      <p className="text-4xl inter-semibold text-[#FA280F]">{in_production}</p>
      <p className="mb-3 inter-semibold">in production</p>
      <p className="text-center text-black/60 text-xs w-35">
        Drag and drop the idea card here
      </p>
    </div>
  );
};

export default IdeasMoveProduction;
