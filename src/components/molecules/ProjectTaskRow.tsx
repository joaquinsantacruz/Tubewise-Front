import ButtonRed from "../atoms/ButtonRed";
import type { Task } from "../../types/projects";
import AssignTaskForm from "../organisms/AssignTaskForm";
import { useModal } from "../../hooks/useModal";
import profilePlaceholder from "../../assets/profile-placeholder.png";
import { useNavigate } from "react-router-dom";
import { EllipsisVertical, CheckCheck, Trash2 } from "lucide-react";
import MiniModal from "../atoms/Modals/MiniModal";
import { useClickOutside } from "../../hooks/useClickOutside";
import ProjectTaskDelete from "../organisms/ProjectTaskDelete";
import ProjectTaskComplete from "../organisms/ProjectTaskComplete";
import { useState } from "react";

const statusMap: { [key: number]: string } = {
  1: "Not started",
  2: "In progress",
  3: "Submitted",
  4: "Modification requested",
  5: "Completed",
};

const ProjectTaskRow = ({ task, project }: { task: Task; project: string }) => {
  const { openModal } = useModal();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState<boolean>(false);

  const modalRef = useClickOutside(() => {
    if (isOpen) setIsOpen(false);
  });

  const handleRemoveModal = () => {
    openModal(
      "Are you sure?",
      <>
        <ProjectTaskDelete id={task.id} title={task.name} />
      </>
    );
  };

  const handelComplete = () => {
    openModal("Confirm task", <>
    <ProjectTaskComplete id={task.id} title={task.name}/>
    </>)
  }

  const openModalHandler = () => {
    openModal(
      "Assign Task",
      <AssignTaskForm
        task_id={task.id}
        task_title={task.name}
        project={project}
        instruction={task.instruction}
      />
    );
  };

  const openModalReassignHandler = (collaborator?: number) => {
    openModal(
      "Reassign Task",
      <AssignTaskForm
        task_id={task.id}
        task_title={task.name}
        project={project}
        collab={collaborator}
        instruction={task.instruction}
      />
    );
  };

  const handleManageClick = () => {
    navigate(`/production/project/${task.project_id}/task/${task.id}/manage`);
  };

  return (
    <tr
      onClick={(e) => {
        const target = e.target as HTMLElement;
        if (target.closest("button, [data-no-nav]")) return;
        handleManageClick();
      }}
      className={` cursor-pointer ${
        task.status_id === 5
          ? "bg-green-300/40 hover:bg-green-300 "
          : "bg-white hover:bg-gray-50 "
      } transition-all inter relative`}
    >
      <td className="py-3 pl-8 text-sm font-semibold border-t border-[#E6E6E6]">
        {task.name}
      </td>

      <td className="py-3 border-t border-[#E6E6E6]">
        {!task.assignee_id ? (
          <div data-no-nav>
            <ButtonRed click={openModalHandler} w={"w-22"} h={"h-9.5"}>
              Assign
            </ButtonRed>
          </div>
        ) : (
          <div data-no-nav>
            <button
              onClick={() => {
                if (task.status_id === 1 || task.status_id === 2) {
                  openModalReassignHandler(task.user?.id);
                }
              }}
              className="flex border hover:border-gray-300 border-transparent cursor-pointer rounded-2xl w-fit pr-3 overflow-hidden line-clamp-1 items-center gap-x-2"
            >
              <div>
                <img
                  src={task.user?.profile_picture || profilePlaceholder}
                  alt={task.user?.name || "User image"}
                  className="w-8 h-8 rounded-full object-cover"
                />
              </div>
              <p className="line-clamp-1">{task.user?.name}</p>
            </button>
          </div>
        )}
      </td>

      <td className="py-3 text-sm border-t border-[#E6E6E6] text-gray-500">
        {statusMap[task.status_id] || "unknown"}
      </td>

      <td className="py-3 pr-4 text-right whitespace-nowrap border-t border-[#E6E6E6]">
        <div
          ref={modalRef}
          className="flex justify-end items-center gap-2"
          data-no-nav
        >
          <EllipsisVertical size={20} onClick={() => setIsOpen(!isOpen)} />
          <div className="absolute right-11 top-4.5 z-10">
            {isOpen && (
              <MiniModal>
                <ul className="text-sm inter flex flex-col">
                  <li
                    onClick={handelComplete}
                    className="cursor-pointer hover:bg-[#D1D1D1] flex gap-x-2 items-center p-3 py-1.5"
                  >
                    <CheckCheck size={15} /> Mark as completed
                  </li>
                  <li
                    onClick={handleRemoveModal}
                    className="cursor-pointer hover:bg-[#D1D1D1] flex gap-x-2 items-center p-3 py-1.5"
                  >
                    <Trash2 size={15} /> Remove
                  </li>
                </ul>
              </MiniModal>
            )}
          </div>
        </div>
      </td>
    </tr>
  );
};

export default ProjectTaskRow;
