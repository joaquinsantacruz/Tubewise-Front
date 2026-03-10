import { useEffect, useState } from "react";
import ToggleSwitch from "../atoms/ToggleSwitch";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import type { DragEndEvent } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import HeaderOptionsTasks from "../molecules/HeaderOptionsTasks";
import { get_collaborators_by_channel } from "../../services/channels.service";
import type { User } from "../../types/user";
import { useChannel } from "../../contexts/ChannelContext";
import CollaboratorDropdown from "../molecules/CollaboratorDropDown";
import { useModal } from "../../hooks/useModal";
import { TemplateTasksProvider } from "../../contexts/TemplateTasksContext";
import TemplateTasksCreateForm from "./TemplateTasksCreateForm";
import type { TemplateTask } from "../../types/projects";
import { useTemplateTasks } from "../../hooks/useTemplateTasks";
import profilePlaceholder from "../../assets/profile-placeholder.png";
import DeleteTemplateTask from "./DeleteTemplateTask";
import SettingsTabLoader from "../molecules/SettingsTabLoader";

interface ChannelUser extends User {
  role?: string;
}

const SortableRow = ({
  task,
  users,
  loadingUsers,
  collab,
  onToggle,
  onEdit,
  onDelete,
  onCollaboratorChange,
}: {
  task: TemplateTask;
  users: ChannelUser[];
  loadingUsers: boolean;
  collab: ChannelUser | null;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onCollaboratorChange: (value: number | null) => void;
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 1000 : "auto",
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="grid grid-cols-4 gap-4 py-4 border-b border-gray-200 
            first:rounded-t-3xl last:rounded-b-3xl last:border-b-0"
    >
      <div className="px-6 font-medium text-gray-800">{task.name}</div>

      <div className="px-2 relative">
        {collab ? (
          <div className="flex items-center gap-2">
            <img
              src={collab.profile_picture || profilePlaceholder}
              alt={collab.name}
              className="w-8 h-8 rounded-full object-cover"
            />
            <span className="text-sm font-medium text-gray-700">
              {collab.name}
            </span>
          </div>
        ) : (
          <div className="relative">
            <CollaboratorDropdown
              users={users}
              value={task.default_collaborator_id ?? 0}
              onChange={(newVal) => {
                const newCollaboratorId =
                  newVal === null ? null : Number(newVal);
                onCollaboratorChange(newCollaboratorId);
              }}
              loading={loadingUsers}
            />
          </div>
        )}
      </div>

      <div className="px-3">
        {task.default_collaborator_id !== null && (
          <ToggleSwitch checked={task.auto_assign} onChange={onToggle} />
        )}
      </div>

      <div className="px-4 flex items-center justify-end gap-2">
        <button
          onClick={onEdit}
          className="border border-gray-300 cursor-pointer px-4 py-2 rounded-full text-sm font-medium text-gray-700 hover:bg-gray-100 transition"
        >
          Edit
        </button>
        <button
          onClick={onDelete}
          className="border border-red-500 px-4 py-2 cursor-pointer rounded-full text-sm font-medium text-red-700 hover:bg-red-200 transition"
        >
          Delete
        </button>
        <span
          {...attributes}
          {...listeners}
          className="select-none text-2xl leading-none cursor-grab active:cursor-grabbing"
        >
          ⋮⋮
        </span>
      </div>
    </div>
  );
};

const ProjectSettings = ({ template_id }: { template_id: number }) => {
  const [users, setUsers] = useState<ChannelUser[]>([]);
  const [loadingUsers, setLoadingUsers] = useState<boolean>(false);

  const { channelsSelected } = useChannel();
  const {
    templatetasks: tasks,
    setTemplateId,
    updateTask,
    setTemplateTasks,
    isLoading,
  } = useTemplateTasks();
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  useEffect(() => {
    setTemplateId(template_id);
  }, [template_id, setTemplateId]);

  useEffect(() => {
    const fecthUsers = async () => {
      if (!channelsSelected?.id) return;
      setLoadingUsers(true);
      const response = await get_collaborators_by_channel(channelsSelected?.id);
      setUsers(response);
      setLoadingUsers(false);
    };

    fecthUsers();
  }, [channelsSelected]);

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!active || !over || active.id === over.id) return;

    const oldIndex = tasks.findIndex((t) => t.id === Number(active.id));
    const newIndex = tasks.findIndex((t) => t.id === Number(over.id));
    if (oldIndex === -1 || newIndex === -1) return;

    const reorderedTasks = [...tasks];
    const [movedTask] = reorderedTasks.splice(oldIndex, 1);
    reorderedTasks.splice(newIndex, 0, movedTask);

    const updatedTasks = reorderedTasks.map((task, idx) => ({
      ...task,
      order: idx + 1,
    }));

    const tasksToUpdate = updatedTasks.filter((task) => {
      const original = tasks.find((t) => t.id === task.id);
      return original?.order !== task.order;
    });

    try {
      await Promise.all(
        tasksToUpdate.map((task) => updateTask(task.id, { order: task.order }))
      );
      setTemplateTasks(updatedTasks);
    } catch (err) {
      console.error("Failed to update task order", err);
    }
  };

  const handleToggle = (idx: number) => {
    const task = tasks[idx];
    updateTask(task.id, { auto_assign: !task.auto_assign });
  };

  const { openModal } = useModal();

  const openEditModal = (task: TemplateTask) => {
    openModal(
      "Edit Task",
      <TemplateTasksProvider>
        <TemplateTasksCreateForm
          template_id={template_id}
          initialData={{
            id: task.id,
            name: task.name,
            default_collaborator_id: task.default_collaborator_id ?? null,
            auto_assign: task.auto_assign,
            order: task.order ?? 1,
          }}
        />
      </TemplateTasksProvider>
    );
  };

  const openDeleteModal = (task: TemplateTask) => {
    openModal(
      "Delete Task",
      <TemplateTasksProvider>
        <DeleteTemplateTask task_id={task.id} name={task.name} />
      </TemplateTasksProvider>
    );
  };

  if (isLoading) {
    return (
      <SettingsTabLoader
        title="Project Settings"
        description="Manage your project template tasks and settings"
      />
    );
  }

  return (
    <div className="bg-white rounded-3xl border border-[#E7E7E7] overflow-hidden">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <div className="px-8 py-6 border-b border-[#E7E7E7]">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-gray-800">Project Settings</h2>
              <p className="text-sm text-gray-500 mt-1">Manage your project template tasks and settings</p>
            </div>
            <HeaderOptionsTasks template_id={template_id} />
          </div>
        </div>

        <div>
          <div className="grid grid-cols-4 gap-4 p-5 font-bold bg-white border-b border-gray-200">
            <div>Task</div>
            <div>Default Collaborator</div>
            <div>Auto-assign?</div>
            <div></div>
          </div>

          {tasks.length === 0 ? (
            <div className="px-8 py-12 text-center min-h-[400px] flex items-center justify-center">
              <div className="flex flex-col items-center justify-center gap-2">
                <h3 className="text-lg font-medium text-gray-600">No template tasks found</h3>
                <p className="text-sm text-gray-500">Create your first template task to get started</p>
              </div>
            </div>
          ) : (
            <SortableContext
              items={tasks.map((task) => task.id)}
              strategy={verticalListSortingStrategy}
            >
              {tasks.map((task, idx) => {
                const collab =
                  task.default_collaborator_id !== null &&
                  task.default_collaborator_id !== undefined
                    ? users.find((c) => c.id === task.default_collaborator_id) ??
                      null
                    : null;

                return (
                  <SortableRow
                    key={task.id}
                    task={task}
                    users={users}
                    loadingUsers={loadingUsers}
                    collab={collab}
                    onToggle={() => handleToggle(idx)}
                    onEdit={() => openEditModal(task)}
                    onDelete={() => openDeleteModal(task)}
                    onCollaboratorChange={(newCollaboratorId) => {
                      updateTask(task.id, {
                        default_collaborator_id: newCollaboratorId,
                      });
                      setTemplateTasks((prev) => {
                        const updated = [...prev];
                        updated[idx] = {
                          ...updated[idx],
                          default_collaborator_id: newCollaboratorId,
                        };
                        return updated;
                      });
                    }}
                  />
                );
              })}
            </SortableContext>
          )}
        </div>
      </DndContext>
    </div>
  );
};

export default ProjectSettings;
