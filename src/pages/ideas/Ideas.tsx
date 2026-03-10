import React, { useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import HeaderOptionsIdeas from "../../components/molecules/HeaderOptionsIdeas";
import IdeasTableDnd from "../../components/organisms/IdeasTableDnd";
import IdeasFilterCategory from "../../components/organisms/IdeasFilterCategory";
import TitleSection from "../../components/atoms/TitleSection";
import { Link } from "react-router-dom";
import { useToast } from "../../hooks/useToast";
import { useProjects } from "../../hooks/useProjects";
import { undo_project } from "../../services/ideas.service";
import { useIdeas } from "../../hooks/useIdeas";
import RefreshData from "../../components/molecules/RefreshData";
const Ideas: React.FC = () => {
  const { lastProject, setLastProject, setInProduction, in_production } =
    useProjects();
  const { refetchIdeas } = useIdeas();
  const [searchParams] = useSearchParams();
  const { showToast } = useToast();
  const highlightedIdeaId = searchParams.get("ideaId");

  useEffect(() => {
    if (!lastProject?.id) return;

    const key = `lastProjectExpiresAt:${lastProject.id}`;
    const now = Date.now();

    let expiresAt = parseInt(localStorage.getItem(key) || "0", 10);
    if (!expiresAt) {
      expiresAt = now + 10000;
      localStorage.setItem(key, expiresAt.toString());
    }

    const remaining = expiresAt - now;

    if (remaining <= 0) {
      setLastProject(null);
      localStorage.removeItem(key);
      return;
    }

    const t = setTimeout(() => {
      setLastProject(null);
      localStorage.removeItem(key);
      localStorage.removeItem("idea_converted");
    }, remaining);

    return () => clearTimeout(t);
  }, [lastProject?.id, setLastProject]);

  const deleteProd = async () => {
    try {
      localStorage.removeItem("idea_converted");
      if (lastProject?.idea_id) {
        await undo_project(lastProject.idea_id);
      }
      if (lastProject?.id) {
        localStorage.removeItem(`lastProjectExpiresAt:${lastProject.id}`);
      }
      setInProduction(in_production - 1);
      setLastProject(null);
      refetchIdeas();
      showToast({
        type: "info",
        title: "Undo successful",
        description: `The idea was returned from production.`,
      });
    } catch (error) {
      showToast({
        type: "error",
        title: "Undo failed",
        description: `Something went wrong. Please try again.`,
      });
    }
  };

  return (
    <section>
      <div className="flex w-full items-center">
        {lastProject?.id ? (
          <>
            <div className="flex justify-between bg-[#E0FFE8] border inter p-2 px-4 rounded-full border-[#62A94D] w-full">
              <p className="text-sm">{lastProject.title} moved to Production</p>
              <div className="flex gap-x-4 items-center">
                <Link
                  className="text-sm inter-bold"
                  to={`/production/project/${lastProject.id}`}
                >
                  Manage Project
                </Link>
                <p
                  onClick={deleteProd}
                  className="text-red-600 cursor-pointer select-none inter-semibold text-sm"
                >
                  Undo
                </p>
              </div>
            </div>
          </>
        ) : (
          <></>
        )}
        <div className="flex w-full inter gap-x-2.5 justify-end">
          <RefreshData func={refetchIdeas} />
          <TitleSection showFilters={true} title="Ideas Overview">
            <IdeasFilterCategory />
          </TitleSection>
          <HeaderOptionsIdeas />
        </div>
      </div>
      <IdeasTableDnd
        highlightedIdeaId={
          highlightedIdeaId ? parseInt(highlightedIdeaId) : undefined
        }
      />
    </section>
  );
};

export default Ideas;
