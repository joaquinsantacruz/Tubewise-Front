import React, { useEffect, useState } from "react";
import { DndContext, DragOverlay } from "@dnd-kit/core";
import Card from "../atoms/Ideas/Card";
import IdeasMoveProduction from "../molecules/IdeasMoveProduction";
import CircularLoader from "../atoms/Loaders/CircularLoader";
import { useIdeas } from "../../hooks/useIdeas";
import type { IdeasCreateResponse } from "../../types/ideas";
import ConfirmProject from "../molecules/ConfirmProject";
import { useProjects } from "../../hooks/useProjects";
import { useModal } from "../../hooks/useModal";
import { Inbox } from "lucide-react";

interface IdeasTableDndProps {
  highlightedIdeaId?: number;
}

const IdeasTableDnd: React.FC<IdeasTableDndProps> = ({ highlightedIdeaId }) => {
  const { ideas, grid, isLoading } = useIdeas();
  const { openModal } = useModal();
  const { in_production } = useProjects();

  const [ideasB, setIdeasB] = useState<IdeasCreateResponse[]>([]);
  const [activeId, setActiveId] = useState<number | null>(null);
  const [, setTempRemovedIdea] = useState<IdeasCreateResponse | null>(null);

  const handleDialog = (idea: IdeasCreateResponse) => {
    openModal(
      "Confirm",
      <ConfirmProject
        idea_id={idea.id}
        title={idea.title}
        onCancel={() => {
          setIdeasB((prev) => [idea, ...prev]);
          setTempRemovedIdea(null);
        }}
      />
    );
  };

  useEffect(() => {
    setIdeasB(ideas);
  }, [ideas]);

  useEffect(() => {
    if (highlightedIdeaId && ideasB.length > 0) {
      const element = document.querySelector(
        `[data-id="${highlightedIdeaId}"]`
      );
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "center" });
        element.classList.add("ring-2", "ring-blue-500", "ring-opacity-50");
        setTimeout(() => {
          element.classList.remove(
            "ring-2",
            "ring-blue-500",
            "ring-opacity-50"
          );
        }, 3000);
        const url = new URL(window.location.href);
        url.searchParams.delete("ideaId");
        window.history.replaceState({}, "", url.toString());
      }
    }
  }, [highlightedIdeaId, ideasB]);

  const handleDragStart = (event: any) => {
    setActiveId(parseInt(event.active.id));
  };

  const handleDragEnd = (event: any) => {
    const { over } = event;
    if (over?.id === "droppable" && activeId !== null) {
      const droppedIdea = ideasB.find((idea) => idea.id === activeId);
      if (!droppedIdea) return;

      setIdeasB((prev) => prev.filter((idea) => idea.id !== activeId));
      setTempRemovedIdea(droppedIdea);
      handleDialog(droppedIdea);
      setActiveId(null);
    } else {
      setActiveId(null);
    }
  };

  const activeIdea = ideasB.find((idea) => idea.id === activeId);

  // 🔹 Caso "Not Found" totalmente aparte
  if (!isLoading && ideasB.length === 0) {
    return (
      <div className="w-full p-4 relative rounded-3xl min-h-[80vh] h-full flex flex-col items-center justify-center py-8">
        <Inbox className="w-12 h-12 text-gray-400 mb-3" />
        <p className="text-gray-500 text-lg font-medium">No ideas found</p>
        <p className="text-gray-400 text-sm mt-1">
          Try adjusting filters or creating a new idea.
        </p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <>
        {isLoading && (
          <div className="w-full p-4 relative rounded-3xl min-h-[80vh] h-full flex flex-col items-center justify-center py-8">
            <div className="absolute inset-0 flex items-center justify-center bg-opacity-90 z-10">
              <CircularLoader />
            </div>
          </div>
        )}
      </>
    );
  }

  // 🔹 Si hay ideas (o está cargando), muestro el grid/DnD
  return (
    <div className="bg-white my-5 p-8 relative overflow-hidden rounded-4xl min-h-[80vh] h-full border border-[#E7E7E7]">
      <DndContext onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
        <div
          className={`${
            grid
              ? "flex flex-col gap-4 max-md:w-full md:flex md:flex-row md:flex-wrap md:gap-6"
              : "flex flex-col gap-4"
          } h-full`}
        >
          {ideasB.map((idea) =>
            idea.id === activeId ? (
              <div
                key={idea.id}
                className={`transition-all duration-200 ease-in-out ${
                  grid ? "h-45 md:w-[200px] w-full" : "h-10 w-full"
                } border border-dashed bg-gray-200 rounded-3xl opacity-70 shadow-inner`}
              ></div>
            ) : (
              <Card
                grid_state={grid}
                key={idea.id}
                title={idea.title}
                summary={idea.summary}
                state_id={idea.state_id}
                priority_id={idea.priority_id}
                id={idea.id}
                categories={idea.categories}
              />
            )
          )}

          {activeIdea && (
            <div
              className={`${
                grid
                  ? "md:right-8 fixed md:bottom-8 max-md:bottom-[-100px] max-md:left-1/2 max-md:transform max-md:translate-[-50%] p-6 max-md:w-full"
                  : "left-1/2 max-md:fixed md:absolute bottom-[-100px] w-full p-4 transform translate-[-50%]"
              }`}
            >
              <IdeasMoveProduction in_production={in_production} />
            </div>
          )}
        </div>

        <DragOverlay>
          {activeIdea && (
            <Card
              grid_state={grid}
              title={activeIdea.title}
              summary={activeIdea.summary}
              state_id={activeIdea.state_id}
              priority_id={activeIdea.priority_id}
              id={activeIdea.id}
              categories={activeIdea.categories}
            />
          )}
        </DragOverlay>
      </DndContext>
    </div>
  );
};

export default IdeasTableDnd;
