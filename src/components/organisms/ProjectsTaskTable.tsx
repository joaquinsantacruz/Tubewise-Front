import { useMemo } from "react";
import ProjectTaskRow from "../molecules/ProjectTaskRow";
import { useNavigate } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import type { Task } from "../../types/projects";

const ProjectsTaskTable = ({
  tasks,
  project,
}: {
  tasks: Task[];
  project: string;
}) => {
  const navigate = useNavigate();

  const sortedTasks = useMemo(() => {
    const toTime = (d?: string) => {
      const ms = d ? Date.parse(d) : NaN;
      return Number.isNaN(ms) ? Number.POSITIVE_INFINITY : ms;
    };

    return (tasks ?? []).slice().sort((a, b) => {
      const ta = toTime(a.deadline as unknown as string);
      const tb = toTime(b.deadline as unknown as string);
      if (ta !== tb) return ta - tb;

      return (a.id as number) - (b.id as number);
    });
  }, [tasks]);

  return (
    <div>
      {sortedTasks && sortedTasks.length > 0 ? (
        <div className="w-full bg-white border border-[#E7E7E7] rounded-3xl">
          <table className="min-w-full bg-white pt-6  rounded-3xl ">
            <thead>
              <tr className="text-left text-base inter">
                <th className="pl-8 py-4 font-medium rounded-tl-3xl bg-white">
                  <div className="flex items-center gap-x-2">
                    <button
                      className="w-8 h-8 flex items-center justify-center cursor-pointer bg-[#2FC3E6] hover:opacity-85 transition-all rounded-full"
                      onClick={() => navigate("/production")}
                      aria-label="Back to Production"
                    >
                      <ChevronLeft size={22} color="#fff" />
                    </button>
                    {project}
                  </div>
                </th>
                <th className="py-4 font-medium text-base bg-white">
                  Responsible
                </th>
                <th className="py-4 font-medium text-base bg-white">Status</th>
                <th className="rounded-tr-3xl bg-white"></th>
              </tr>
            </thead>
            <tbody className="[&>tr:last-child>td:first-child]:rounded-bl-3xl [&>tr:last-child>td:last-child]:rounded-br-3xl">
              {sortedTasks.map((task) => (
                <ProjectTaskRow key={task.id} task={task} project={project} />
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="w-full bg-white p-4 relative rounded-3xl border border-[#E7E7E7] min-h-[80vh] h-full flex items-center justify-center py-8">
          <p className="text-gray-500 text-center">No tasks found</p>
        </div>
      )}
    </div>
  );
};

export default ProjectsTaskTable;
