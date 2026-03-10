import ProjectRow from "../molecules/ProjectRow";
import CircularLoader from "../atoms/Loaders/CircularLoader";
import type { Project } from "../../types/projects";
import { Inbox, Star } from "lucide-react";

const ProjectsTable = ({
  projects,
  isLoading = false,
}: {
  projects: Project[];
  isLoading?: boolean;
}) => {
  return (
    <div className=" relative">
      {isLoading ? (
        <div className="w-full p-4  relative rounded-3xl min-h-[85vh] h-full flex items-center justify-center py-8">
          <CircularLoader />
        </div>
      ) : projects && projects.length > 0 ? (
        <>
          <div className="w-full bg-white border border-[#E7E7E7] rounded-3xl mb-2">
            <table className="min-w-full bg-white pt-6 rounded-3xl">
              <thead>
                <tr className="text-left text-base font-semibold inter bg-white">
                  <th className="pl-8 rounded-tl-3xl py-4 bg-white font-medium">
                    Project
                  </th>
                  <th className="py-4 font-medium">Status</th>
                  <th className="py-4 font-medium">Schedule</th>
                  <th className="py-4  font-medium">Action(s)</th>
                  <th className="rounded-tr-3xl bg-white"></th>
                </tr>
              </thead>
              <tbody className="[&>tr:last-child>td:first-child]:rounded-bl-3xl [&>tr:last-child>td:last-child]:rounded-br-3xl">
                {projects.map((project) => (
                  <ProjectRow key={project.id} project={project} />
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex gap-x-2 py-2 items-center italic ">
            <Star color="#FB2D16" size={22} fill="#FB2D16" />
            <p>Freestyle Project</p>
          </div>
        </>
      ) : (
        <div className="w-full p-4 relative rounded-3xl min-h-[80vh] h-full flex flex-col items-center justify-center py-8">
          <Inbox className="w-12 h-12 text-gray-400 mb-3" />
          <p className="text-gray-500 text-lg font-medium">No projects found</p>
          <p className="text-gray-400 text-sm mt-1">
            Try adjusting filters or creating a new project.
          </p>
        </div>
      )}
    </div>
  );
};

export default ProjectsTable;
