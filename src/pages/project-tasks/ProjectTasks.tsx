import React, { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import HeaderOptionsProjectTasks from "../../components/molecules/HeaderOptionsProjectTasks";
import ProjectsTaskTable from "../../components/organisms/ProjectsTaskTable";
import { useTasks } from "../../hooks/useTasks";
import { useProjects } from "../../hooks/useProjects";
import CircularLoader from "../../components/atoms/Loaders/CircularLoader";

const ProjectTasks: React.FC = () => {
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const { setProjectId, refetchTasks, tasks } = useTasks();
  const { projects } = useProjects();

  useEffect(() => {
    if (!id) return;

    const numericId = parseInt(id, 10);

    const fetchTasks = async () => {
      try {
        setProjectId(numericId);
        refetchTasks();
      } catch (err) {
        return;
      } finally {
        setLoading(false);
      }
    };

    fetchTasks();
  }, [id]);

  const currentProject = useMemo(
    () => projects.find((project) => project.id === parseInt(id || "0", 10)),
    [projects, id]
  );

  return (
    <section>
      {loading ? (
        <div className="bg-white my-6 p-4 relative flex items-center justify-center overflow-hidden rounded-3xl min-h-[80vh] h-full">
          <CircularLoader />
        </div>
      ) : (
        <>
          <div className="flex w-full pb-4 justify-end">
            <HeaderOptionsProjectTasks />
          </div>
          <ProjectsTaskTable
            tasks={tasks}
            project={currentProject?.idea_title || "Project"}
          />
        </>
      )}
    </section>
  );
};

export default ProjectTasks;
