import StatusIndicator from "../atoms/Projects/StatusIndicator";
import ScheduleTag from "../atoms/Projects/ScheduleTag";
import ActionsCell from "../atoms/Projects/ActionCell";
import { Star } from "lucide-react";
import { useNavigate } from "react-router-dom";
import type { Project } from "../../types/projects";
import { useModal } from "../../hooks/useModal";
import { useState } from "react";
import { EllipsisVertical, Trash2 } from "lucide-react";
import MiniModal from "../atoms/Modals/MiniModal";
import ProjectDelete from "../organisms/ProjectDelete";
import { useClickOutside } from "../../hooks/useClickOutside";
const ProjectRow = ({ project }: { project: Project }) => {
  const navigate = useNavigate();
  const { openModal } = useModal();
  const handleManageClick = () => {
    navigate(`/production/project/${project.id}`);
  };
  const [isOpen, setIsOpen] = useState<boolean>(false);

  const modalRef = useClickOutside(() => {
    if (isOpen) setIsOpen(false);
  });

  const handleRemoveModal = () => {
    openModal(
      "Are you sure?",
      <>
        <ProjectDelete id={project.id} title={project.idea_title} />
      </>
    );
  };

  return (
    <tr
      onClick={(e) => {
        const target = e.target as HTMLElement;
        if (target.closest("button, [data-no-nav]")) return;
        handleManageClick();
      }}
      className="cursor-pointer inter hover:bg-gray-50 transition-all"
    >
      <td className="py-3 pl-8 text-sm flex items-center gap-x-3 font-semibold border-t border-[#E6E6E6] bg-white">
        {project.total_tasks === 1 && project.freelance === true && (
          <Star color="#FB2D16" fill="#FB2D16" />
        )}
        {project.idea_title}
      </td>

      <td className="py-3 border-t bg-white border-[#E6E6E6]">
        <StatusIndicator
          done={project.completed_tasks}
          total={project.uncompleted_tasks}
        />
      </td>

      <td className="py-3 border-t bg-white border-[#E6E6E6]">
        <ScheduleTag date={project.publish_date} alert={false} />
      </td>

      <td className="py-3 border-t bg-white border-[#E6E6E6]">
        <ActionsCell note={project.actions} />
      </td>

      <td className="py-3 pr-4 text-right relative whitespace-nowrap border-t bg-white border-[#E6E6E6]">
        <div
          ref={modalRef}
          className="flex justify-end items-center gap-2"
          data-no-nav
        >
          <EllipsisVertical size={20} onClick={() => setIsOpen(!isOpen)} />
          <div className="absolute right-10 top-3.5 z-10">
            {isOpen && (
              <MiniModal>
                <ul className="text-sm inter flex flex-col">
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

export default ProjectRow;
