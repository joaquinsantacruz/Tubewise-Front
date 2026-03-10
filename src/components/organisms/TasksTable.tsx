import { useMemo } from "react";
import CircularLoader from "../atoms/Loaders/CircularLoader";
import type { Task } from "../../types/projects";
import TaskRow from "../molecules/TaskRow"
import { Inbox } from "lucide-react"; 

interface type_tasks {
  channel_name: string;
  channel_logo?: string;
  project_name: string;
  task: Task; // task.deadline es ISO string
}

const TasksTable = ({
  tasks = [],
  isLoading = false,
}: {
  tasks: type_tasks[] | undefined;
  isLoading?: boolean;
}) => {
  // Orden dinámico por deadline (asc). Sin/invalid deadline => al final.
  const sorted = useMemo(() => {
    const toTime = (iso?: string) => {
      const ms = iso ? Date.parse(iso) : NaN;
      return Number.isNaN(ms) ? Number.POSITIVE_INFINITY : ms;
    };
    return (tasks ?? []).slice().sort((a, b) => {
      const ta = toTime(a.task?.deadline as unknown as string);
      const tb = toTime(b.task?.deadline as unknown as string);
      if (ta !== tb) return ta - tb;
      // Desempate estable opcional por id
      return (a.task?.id ?? 0) - (b.task?.id ?? 0);
    });
  }, [tasks]);

  return (
    <div className="overflow-x-auto relative">
      {isLoading ? (
        <div className="w-full  p-4  relative rounded-3xl min-h-[80vh] h-full flex items-center justify-center py-8">
          <CircularLoader />
        </div>
      ) : sorted && sorted.length > 0 ? (
        <div className="w-full bg-white border border-[#E7E7E7] rounded-3xl">
          <table className="min-w-full bg-white pt-6 overflow-hidden rounded-3xl">
            <thead>
              <tr className="text-left text-base font-semibold inter bg-white">
                <th className="pl-8 py-4 font-medium">Channel</th>
                <th className="py-4 font-medium">Project</th>
                <th className="py-4 font-medium">Task</th>
                <th className="py-4 font-medium">Deadline</th>
                <th className="py-4 font-medium">Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((row) => (
                <TaskRow key={row.task.id} tasks={row} />
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="w-full p-4 relative rounded-3xl min-h-[80vh] h-full flex flex-col items-center justify-center py-8">
          <Inbox className="w-12 h-12 text-gray-400 mb-3" />
          <p className="text-gray-500 text-lg font-medium">No tasks found</p>
          <p className="text-gray-400 text-sm mt-1">
            Try adjusting filters.
          </p>
        </div>
      )}
    </div>
  );
};

export default TasksTable;
