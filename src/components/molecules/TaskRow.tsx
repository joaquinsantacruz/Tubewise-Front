import ScheduleTag from "../atoms/Projects/ScheduleTag";


import type { Task } from "../../types/projects";
import { useNavigate } from "react-router-dom";

interface type_tasks {
  channel_name: string;
  channel_logo?: string;
  project_name: string;
  task: Task;
}

const   TaskRow = ({ tasks }: { tasks: type_tasks }) => {
  const navigate = useNavigate();

  const handleRedirectTaskDetails = () => {
    navigate(`/tasks/details/${tasks.task.id}`);
  };
  const statusMap: Record<number, string> = {
    1: "Not started",
    2: "In progress",
    3: "Submitted",
    4: "Modification requested",
    5: "Completed",
  };

  return (
    <>
      <tr
        onClick={handleRedirectTaskDetails}
        className={` cursor-pointer ${tasks.task.status_id === 5 ? 'bg-green-300/40 hover:bg-green-300 ' : 'bg-white hover:bg-gray-50 '} transition-all inter`}
      >
        <td className="py-3 pl-8 text-sm font-semibold border-t border-[#E6E6E6]">
          <div className="flex gap-x-3 items-center">
            <div className="w-10 h-10 rounded-full overflow-hidden">
              <img
                className="w-full h-full object-contain"
                src={tasks.channel_logo}
                alt=""
              />
            </div>
            <p>{tasks.channel_name}</p>
          </div>
        </td>
        <td className="py-3 text-sm font-semibold border-t border-[#E6E6E6]">
          <p>{tasks.project_name}</p>
        </td>
        <td className="py-3 text-sm font-semibold border-t border-[#E6E6E6]">
          <p>{tasks.task.name}</p>
        </td>
        <td className="py-3 border-t border-[#E6E6E6]">
          <ScheduleTag date={tasks.task.deadline} alert={false} />
        </td>
        <td className="py-3 border-t border-[#E6E6E6]">
          <span className="text-sm text-gray-600">
            {statusMap[tasks.task.status_id] || "unknown"}
          </span>
        </td>
        <td className="py-3 pr-4 text-right whitespace-nowrap border-t border-[#E6E6E6]">
        
        </td>
      </tr>
    </>
  );
};

export default TaskRow;
