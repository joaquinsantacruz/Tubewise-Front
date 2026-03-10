import React, { useState, useEffect } from "react";
import { useDraggable } from "@dnd-kit/core";
import { useClickOutside } from "../../../hooks/useClickOutside";
import { Pencil, Trash2 } from "lucide-react";
import dots from "@/assets/icons/more_horiz.svg";
import prio_yellow from "@/assets/icons/ideas-mark/bookmark_star_yellow.svg";
import prio_blue from "@/assets/icons/ideas-mark/bookmark_star_blue.svg";
import prio_red from "@/assets/icons/ideas-mark/bookmark_star.svg";
import MiniModal from "../Modals/MiniModal";
import IdeasEditForm from "../../organisms/IdeasEditForm";
import IdeasDeleteForm from "../../organisms/IdeasDeleteIdea";
import { useModal } from "../../../hooks/useModal";

interface Props {
  title: string;
  priority_id: number;
  id: number;
  state_id: number;
  summary: string;
  categories: string[];
  grid_state: boolean;
}

const Card: React.FC<Props> = ({
  title,
  priority_id,
  id,
  summary,
  state_id,
  categories,
  grid_state,
}) => {
  const [open, setOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const { openModal } = useModal();
  const dropdownRef = useClickOutside(() => setOpen(false));

  const handleModal = () => setOpen(!open);

  const openModalEditHandler = () => {
    setOpen(false);
    openModal(
      "Edit Idea",
      <IdeasEditForm
        title={title}
        priority_id={priority_id}
        state_id={state_id}
        summary={summary}
        categories_set={categories}
        id={id}
      />
    );
  };

  const openModalDeleteHandler = () => {
    setOpen(false);
    openModal("Are you sure?", <IdeasDeleteForm title={title} id={id} />);
  };

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    isDragging: dragging,
  } = useDraggable({ id: id.toString() });

  useEffect(() => {
    setIsDragging(dragging);
  }, [dragging]);

  const style = transform
    ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` }
    : undefined;

  const getPriorityIcon = (priority_id: number) => {
    switch (priority_id) {
      case 3:
        return prio_blue;
      case 2:
        return prio_yellow;
      case 1:
        return prio_red;
      default:
        return null;
    }
  };

  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      style={style}
      data-id={id}
      data-priority={priority_id}
      data-categorys={categories}
      className={`${
        grid_state ? "h-45 md:w-[200px] w-full p-3.5" : "h-10 w-full px-2 p-1.5"
      } relative border-[#D1D1D1] border bg-white inter rounded-3xl ${
        isDragging ? "cursor-grabbing" : "cursor-grab"
      }`}
    >
      <div
        className={`${
          grid_state ? "flex-col h-full justify-between" : "items-center"
        } flex w-full relative`}
      >
        <div className="flex items-center justify-end">
          {/* {grid_state && <IdeasStatus state_id={state_id} />} */}
          <div
            ref={dropdownRef}
            onClick={handleModal}
            onPointerDown={(e) => {
              e.stopPropagation();
              e.preventDefault(); // evita que dnd-kit lo capture como drag
            }}
            className={`cursor-pointer ${
              grid_state ? "relative p-2" : "absolute right-0 p-2"
            } select-none`}
          >
            <img src={dots} alt="More options" />
            <div className="absolute right-1.5 top-4.5 z-10">
              {open && (
                <MiniModal>
                  <ul className="text-sm inter flex flex-col">
                    <li
                      onClick={openModalEditHandler}
                      className="w-full select-none cursor-pointer hover:bg-[#D1D1D1] flex gap-x-2 items-center p-3 py-1.5"
                    >
                      <Pencil size={15} fill="black" /> Edit
                    </li>
                    <li
                      onClick={openModalDeleteHandler}
                      className="w-full select-none cursor-pointer hover:bg-[#D1D1D1] flex gap-x-2 items-center p-3 py-1.5"
                    >
                      <Trash2 size={15} /> Delete
                    </li>
                  </ul>
                </MiniModal>
              )}
            </div>
          </div>
        </div>

        <div
          className={`${
            grid_state ? "md:w-[150px] w-full absolute" : "w-full"
          } md:h-full h-[70%] flex items-start`}
        >
          <p
            className={`inter-normal w-full ${
              grid_state ? "pt-7 px-1" : "px-2"
            } line-clamp-4 text-pretty break-words`}
          >
            {title}
          </p>
        </div>

        <div className="flex w-full px-1 mr-7 justify-end">
          {getPriorityIcon(priority_id) && (
            <img
              className="h-5 w-5"
              src={getPriorityIcon(priority_id)!}
              alt={`Priority ${priority_id}`}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default Card;
