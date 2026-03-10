import React from "react";
import ProjectsTable from "../../components/organisms/ProjectsTable";
import { useProjects } from "../../hooks/useProjects";
import HeaderOptionsProjects from "../../components/molecules/HeaderOptionsProjects";
import PriorityFilterProjects from "../../components/atoms/PriorityFilterProjects";
const Production: React.FC = () => {
  const { projects, isLoading } = useProjects();

  return (
    <section>
      <div className="flex gap-y-3 mb-5 gap-x-3  justify-end">
        <PriorityFilterProjects />
        <HeaderOptionsProjects />
      </div>
      <ProjectsTable projects={projects ?? []} isLoading={isLoading} />
      
    </section>
  );
};

export default Production;
