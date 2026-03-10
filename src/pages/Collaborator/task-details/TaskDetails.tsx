import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { get_task_by_id } from "../../../services/tasks.service";
import { useTasks } from "../../../hooks/useTasks";
import type { Task } from "../../../types/projects";
import CircularLoader from "../../../components/atoms/Loaders/CircularLoader";
import { ChevronLeft } from "lucide-react";
const TABS = ["Activity & Chat", "Instructions", "Delivery"];
import TabView from "../../../components/molecules/TabView";
import TaskDelivery from "../../../components/organisms/TaskDelivery";
import { CircleCheck } from "lucide-react";
import TaskChat from "../../../components/organisms/TaskChat";
import { useChat } from "../../../contexts/ChatContext";

interface all_task {
  channel_name: string;
  channel_logo?: string;
  project_name: string;
  task: Task;
}

const TaskDetails = () => {
  const navigate = useNavigate();
  const { taskId } = useParams();
  const [tabSelected, setTabSelected] = useState(TABS[0]);
  const {setActiveChat} = useChat();
  const [loading, setLoading] = useState(true);
  const { myTasks } = useTasks();
  const [allInfo, setAllInfo] = useState<all_task | null>(null);
  const [currentTask, setCurrentTask] = useState<Task | null>(null);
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
        // Fallback: try to find task in the tasks list
        const fallbackTask = myTasks.find(
          (task) => task.task.id === Number(taskId)
        );

        setCurrentTask(fallbackTask?.task || null);
      } finally {
        setLoading(false);
      }
    };
    fetchTaskDetails();
  }, [taskId, myTasks]);

  useEffect(() => {
  if (tabSelected !== "Activity & Chat") {
    // resetea chat si no estás en ese tab
    setActiveChat(null, null);
  }
}, [tabSelected]);


  if (loading) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <CircularLoader size={40} />
      </div>
    );
  }

  if (!currentTask) {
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
      <div className="w-full  bg-white px-8 pt-4 pb-0 flex items-center gap-2 rounded-t-3xl border border-white">
        {/* Back Button */}
        <div
          onClick={() => navigate(-1)}
          className="flex  items-center rounded-full bg-[#C1F4FF]"
        >
          <button className="w-8 h-8 cursor-pointer flex items-center justify-center bg-[#2FC3E6] hover:opacity-85 transition-all rounded-full">
            <ChevronLeft size={22} color="#fff" />
          </button>
          <span className="px-2 pr-3 font-semibold">
            {allInfo?.project_name}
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
      <div className={`${tabSelected === TABS[0] ? 'pb-4' : 'pb-8'} flex-1 bg-white rounded-b-3xl  pt-6 overflow-y-auto`}>
        {tabSelected === TABS[0] && <TaskChat currentTask={currentTask} />}
        {tabSelected === TABS[1] && (
          <div className="bg-gray-50 border border-gray-200 mx-8 rounded-xl p-4 text-gray-700 whitespace-pre-line">
            {currentTask.instruction ||
              "No instructions provided for this task."}
          </div>
        )}
        {tabSelected === TABS[2] && (
          <TaskDelivery
            project={allInfo?.project_name}
            status_id={currentTask.status_id}
            title={currentTask.name}
            task_id={currentTask.id}
          />
        )}
      </div>
    </div>
  );
};

export default TaskDetails;
