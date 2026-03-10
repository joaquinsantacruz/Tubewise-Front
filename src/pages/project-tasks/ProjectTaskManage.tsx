import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import TabView from "../../components/molecules/TabView";
import { useTasks } from "../../hooks/useTasks";
import { useProjects } from "../../hooks/useProjects";
import CircularLoader from "../../components/atoms/Loaders/CircularLoader";
import { get_task_by_id } from "../../services/tasks.service";
import type { Task } from "../../types/projects";
import ProjectTaskDeliver from "../../components/organisms/ProjectTaskDeliver";
import { CircleCheck } from "lucide-react";
import TaskChat from "../../components/organisms/TaskChat";
import { useChat } from "../../contexts/ChatContext";
const TABS = ["Activity & Chat", "Instructions", "Delivery"];
interface all_task {
  channel_name: string;
  channel_logo?: string;
  project_name: string;
  task: Task;
}

const ProjectTaskManage: React.FC = () => {
  const navigate = useNavigate();
  const { setActiveChat } = useChat();
  const { projectId, taskId } = useParams();
  const [tabSelected, setTabSelected] = useState(TABS[0]);
  const [loading, setLoading] = useState(true);
  const [allInfo, setAllInfo] = useState<all_task | null>(null);
  const [currentTask, setCurrentTask] = useState<Task | null>(null);

  const { tasks, setProjectId, refetchTasks } = useTasks();
  const { projects } = useProjects();

  const currentProject = projects.find(
    (project) => project.id === Number(projectId)
  );

  useEffect(() => {
    if (tabSelected !== "Activity & Chat") {
      setActiveChat(null, null);
    }
  }, [tabSelected]);
  useEffect(() => {
    if (projectId) {
      setProjectId(Number(projectId));
      refetchTasks();
    }
  }, [projectId, setProjectId, refetchTasks]);

  useEffect(() => {
    if (tabSelected === "Delivery" && currentTask?.id) {
      get_task_by_id(Number(currentTask.id)).then((data) => {
        if (data?.task) {
          setAllInfo(data);
          setCurrentTask(data.task);
        }
      });
    }
  }, [tabSelected]);

  useEffect(() => {
    const fetchTaskDetails = async () => {
      if (!taskId) return;

      try {
        setLoading(true);
        const taskData = await get_task_by_id(Number(taskId));

        if (taskData?.task) {
          setAllInfo(taskData);
          setCurrentTask(taskData.task);
        }
      } catch (error) {
        console.error("Error fetching task details:", error);
        const fallbackTask = tasks.find((task) => task.id === Number(taskId));
        setCurrentTask(fallbackTask || null);
      } finally {
        setLoading(false);
      }
    };

    fetchTaskDetails();
  }, [taskId]);

  if (loading) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <CircularLoader size={40} />
      </div>
    );
  }

  if (!currentTask || !currentProject) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <div className="text-center">
          <h3 className="text-lg font-semibold mb-2">Task not found</h3>
          <p className="text-gray-500">
            The requested task could not be found.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full  flex flex-col gap-3 rounded-3xl border border-[#E6E6E6] bg-white mb-8">
      {/* Header */}
      <div className="w-full bg-white px-8 pt-4 pb-0 flex items-center gap-2 rounded-t-3xl border border-white">
        {/* Back Button */}
        <div
          onClick={() => navigate(-1)}
          className="flex items-center rounded-full bg-[#C1F4FF]"
        >
          <button className="w-8 h-8 flex items-center justify-center cursor-pointer hover:opacity-85 transition-all bg-[#2FC3E6] rounded-full">
            <ChevronLeft size={22} color="#fff" />
          </button>
          <span className="px-2 pr-3 font-semibold">
            {currentProject.idea_title ?? allInfo?.project_name}
          </span>
        </div>

        {/* Task Name Pill */}
        <span className="bg-[#EAFBFF] text-[#222] font-semibold px-3 py-1 rounded-full text-sm ml-1">
          {currentTask.name}
        </span>
      </div>
      {/* Tabs */}
      <TabView
        tabs={TABS}
        selected={tabSelected}
        onSelect={setTabSelected}
        className="bg-white pt-2"
        renderTabFirst={(tab) => {
          if (tab === "Delivery" && currentTask.status_id === 5) {
            return <CircleCheck size={18} color="green" />;
          }
          return null;
        }}
      />
      {/* Tab content */}
      <div
        className={`${
          tabSelected === TABS[0] ? "pb-4" : "pb-8"
        } flex-1 bg-white rounded-b-3xl  pt-6 overflow-y-auto`}
      >
        {tabSelected === TABS[0] && <TaskChat currentTask={currentTask} />}
        {tabSelected === TABS[1] && (
          <div className="bg-gray-50 border border-gray-200 mx-8 rounded-xl p-4 text-gray-700 whitespace-pre-line">
            {currentTask.instruction ||
              "No instructions provided for this task."}
          </div>
        )}
        {tabSelected === TABS[2] && (
          <ProjectTaskDeliver
            project={allInfo?.project_name}
            title={allInfo?.task.name}
            task_id={allInfo?.task?.id}
            status_id={currentTask.status_id}
          />
        )}
      </div>
    </div>
  );
};

export default ProjectTaskManage;
