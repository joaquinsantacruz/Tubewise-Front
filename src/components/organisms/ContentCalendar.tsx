import React, { useMemo, useState } from "react";
import {
  DndContext,
  useDraggable,
  useDroppable,
  DragOverlay,
  closestCenter,
} from "@dnd-kit/core";
import dayjs from "dayjs";
import { useProjects } from "../../hooks/useProjects";
import { useTasks } from "../../hooks/useTasks";
import { useChannel } from "../../contexts/ChannelContext";
import { update_project } from "../../services/production.service";
import CircularLoader from "../atoms/Loaders/CircularLoader";
import RectangleSkeletonLoader from "../atoms/Loaders/RectangleSkeletonLoader";
import { Inbox } from "lucide-react";

type User = any;

export interface Task {
  id: number;
  project_id: number;
  template_task_id: number;
  is_from_template: boolean;
  name: string;
  instruction?: string;
  assignee_id: number;
  deadline: string; // ISO
  priority_id: number;
  status_id: number;
  created_by: number;
  created_at: string;
  user?: User;
}

interface MyTask {
  channel_name: string;
  channel_logo?: string;
  project_name: string;
  task: Task;
}

export type Video = { id: string; title: string; color: string };

const WEEKDAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

// --- Semana ISO (lunes a domingo) ---
function getISOWeekStart(date: Date) {
  const d = new Date(date);
  const day = (d.getDay() + 6) % 7; // 0=lunes ... 6=domingo
  d.setDate(d.getDate() - day);
  d.setHours(0, 0, 0, 0);
  return d;
}
function getWeekDates(anchor: Date, offset: number): string[] {
  const start = getISOWeekStart(anchor);
  const base = new Date(start);
  base.setDate(base.getDate() + offset * 7);
  return Array.from({ length: 7 }, (_, i) =>
    dayjs(base).add(i, "day").format("YYYY-MM-DD")
  );
}
function formatRangeTitle(firstDate: string, lastDate: string) {
  const a = dayjs(firstDate);
  const b = dayjs(lastDate);
  if (a.year() === b.year() && a.month() === b.month()) {
    return `${MONTHS[a.month()]} ${a.date()}–${b.date()}, ${a.year()}`;
  }
  if (a.year() === b.year()) {
    return `${MONTHS[a.month()]} ${a.date()} – ${
      MONTHS[b.month()]
    } ${b.date()}, ${a.year()}`;
  }
  return `${MONTHS[a.month()]} ${a.date()}, ${a.year()} – ${
    MONTHS[b.month()]
  } ${b.date()}, ${b.year()}`;
}

const VideoCard: React.FC<{ video: Video; drag?: boolean }> = ({
  video,
  drag,
}) => {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: video.id,
  });
  return (
    <div
      ref={drag ? setNodeRef : undefined}
      {...(drag ? attributes : {})}
      {...(drag ? listeners : {})}
      className={`rounded-xl p-3 text-center text-sm font-semibold ${
        drag ? "cursor-pointer select-none" : "cursor-default"
      } ${video.color} ${isDragging ? "opacity-50" : ""}`}
      style={drag ? { zIndex: 10 } : {}}
      aria-disabled={!drag}
      title={drag ? undefined : "Read-only"}
    >
      {video.title}
    </div>
  );
};

const ContentCalendar: React.FC = () => {
  const { projects, isLoading, refetchProjects } = useProjects();
  const { myTasks = [] } = useTasks() as { myTasks: MyTask[] };
  const { channelRole } = useChannel();

  const readOnly = channelRole === "collaborator";
  const canArrange = !readOnly;

  // Ventana deslizante de 2 columnas: izquierda=weekOffset, derecha=weekOffset+1
  const [anchorDate] = useState<Date>(new Date());
  const [weekOffset, setWeekOffset] = useState<number>(0);
  const leftWeek = getWeekDates(anchorDate, weekOffset);
  const rightWeek = getWeekDates(anchorDate, weekOffset + 1);
  const allVisibleDays = [...leftWeek, ...rightWeek];
  const titleText = formatRangeTitle(
    allVisibleDays[0],
    allVisibleDays[allVisibleDays.length - 1]
  );

  const [activeProject, setActiveProject] = useState<any | null>(null);
  const [_, setDragOrigin] = useState<null | "available" | string>(null);
  const [optimisticProjects, setOptimisticProjects] = useState<any[] | null>(
    null
  );
  const [optimisticError, setOptimisticError] = useState<string | null>(null);

  const tasksGroupedByDateProject = useMemo(() => {
    const bucket: Record<
      string,
      Map<number, { project_name: string; count: number }>
    > = {};
    for (const mt of myTasks) {
      const d = dayjs(mt.task.deadline);
      if (!d.isValid()) continue;
      const dateKey = d.format("YYYY-MM-DD");
      if (!bucket[dateKey]) bucket[dateKey] = new Map();
      const pid = mt.task.project_id;
      const prev = bucket[dateKey].get(pid) ?? {
        project_name: mt.project_name,
        count: 0,
      };
      bucket[dateKey].set(pid, {
        project_name: prev.project_name || mt.project_name,
        count: prev.count + 1,
      });
    }
    return bucket;
  }, [myTasks]);

  const noDeadlineProjects = useMemo(() => {
    const m = new Map<number, { project_name: string; count: number }>();
    for (const mt of myTasks) {
      const d = dayjs(mt.task.deadline);
      if (d.isValid()) continue;
      const pid = mt.task.project_id;
      const prev = m.get(pid) ?? { project_name: mt.project_name, count: 0 };
      m.set(pid, {
        project_name: prev.project_name || mt.project_name,
        count: prev.count + 1,
      });
    }
    return Array.from(m.entries()).map(([projectId, info]) => ({
      id: String(projectId),
      title:
        info.count > 1
          ? `${info.project_name} (${info.count})`
          : info.project_name,
    }));
  }, [myTasks]);

  const getCollaboratorVideosForDate = (dateStr: string): Video[] => {
    const group = tasksGroupedByDateProject[dateStr];
    if (!group) return [];
    return Array.from(group.entries()).map(([projectId, info]) => ({
      id: String(projectId),
      title:
        info.count > 1
          ? `${info.project_name} (${info.count})`
          : info.project_name,
      color: "bg-blue-200",
    }));
  };

  const AvailableDrop = ({
    children,
    className = "",
  }: {
    children: React.ReactNode;
    className?: string;
  }) => {
    const { setNodeRef, isOver } = useDroppable({ id: "available" });
    const showHighlight = canArrange && isOver;
    return (
      <div
        ref={setNodeRef}
        className={`rounded-3xl min-h-[40px] p-0 flex flex-col gap-3 bg-white transition-all relative ${
          showHighlight
            ? "ring-2 ring-red-600 border-red-600"
            : "border-[#b1b1b1]"
        } ${className}`}
        aria-readonly={readOnly}
      >
        {children}
      </div>
    );
  };

  const DayDrop = ({
    dateStr,
    children,
    isToday = false,
  }: {
    dateStr: string;
    children: React.ReactNode;
    isToday?: boolean;
  }) => {
    const { setNodeRef, isOver } = useDroppable({ id: dateStr });
    const showHighlight = canArrange && isOver;
    return (
      <div
        ref={setNodeRef}
        className={`rounded-3xl border min-h-[56px] p-0 flex gap-4 transition-all relative ${
          showHighlight
            ? "ring-2 ring-red-600 border-red-600"
            : "border-[#b1b1b1]"
        } ${isToday ? "" : "bg-white"} ${readOnly ? "cursor-default" : ""}`}
        style={isToday ? { backgroundColor: "#C7FBFF" } : {}}
        aria-readonly={readOnly}
      >
        {children}
      </div>
    );
  };

  const filteredProjects = useMemo(() => {
    if (channelRole === "collaborator") return projects;
    return projects.filter((p) => !p.freelance);
  }, [projects, channelRole]);
  const getCurrentProjects = () => optimisticProjects ?? filteredProjects;

  const findProjectById = (id: string) =>
    getCurrentProjects().find((p) => String(p.id) === id);

  const handleDragStart = (event: any) => {
    if (!canArrange) return;
    const { active } = event;
    const found = findProjectById(active.id);
    let origin: null | "available" | string = null;
    if (found) origin = found.publish_date ? found.publish_date : "available";
    setActiveProject(found || null);
    setDragOrigin(origin);
  };

  const handleDragEnd = async (event: any) => {
    if (!canArrange) return;
    const { active, over } = event;
    if (!over) {
      setActiveProject(null);
      setDragOrigin(null);
      return;
    }
    const projectId = Number(active.id);
    const overId = over.id;
    if (!activeProject) return;

    const newProjects = getCurrentProjects().map((p) =>
      p.id === projectId
        ? {
            ...p,
            publish_date:
              overId === "available"
                ? null
                : typeof overId === "string"
                ? overId
                : p.publish_date,
          }
        : p
    );
    setOptimisticProjects(newProjects);
    setOptimisticError(null);

    try {
      if (overId === "available") {
        await update_project(projectId, { publish_date: null });
      } else if (typeof overId === "string") {
        await update_project(projectId, { publish_date: overId });
      }
      await refetchProjects();
      setOptimisticProjects(null);
    } catch {
      setOptimisticError("Failed to update project. Please try again.");
      setOptimisticProjects(null);
    }
    setActiveProject(null);
    setDragOrigin(null);
  };

  function getDotColor(dateStr: string) {
    if (readOnly) {
      const group = tasksGroupedByDateProject[dateStr];
      return group && group.size > 0 ? "bg-green-400" : "bg-gray-400";
    }
    return getCurrentProjects().some((p) => p.publish_date === dateStr)
      ? "bg-green-400"
      : "bg-gray-400";
  }

  const availableProjects = getCurrentProjects().filter(
    (p) =>
      !p.publish_date ||
      p.publish_date === null ||
      p.publish_date === "" ||
      p.publish_date === "null" ||
      p.publish_date === "undefined" ||
      (typeof p.publish_date === "string" && p.publish_date.trim() === "")
  );

  const goPrev = () => setWeekOffset((w) => w - 1); // mueve 1 columna (7 días) hacia atrás
  const goNext = () => setWeekOffset((w) => w + 1); // mueve 1 columna (7 días) hacia adelante

  const todayStr = dayjs().format("YYYY-MM-DD");

  return (
    <DndContext
      collisionDetection={closestCenter}
      onDragStart={canArrange ? handleDragStart : undefined}
      onDragEnd={canArrange ? handleDragEnd : undefined}
    >
      <div className="flex flex-row justify-center items-start w-full h-full gap-6">
        <div className="flex flex-col items-center h-full min-h-0 bg-white rounded-3xl border border-[#e6e6e6] py-6 px-5 flex-6">
          <div className="flex items-center justify-center w-full relative mb-2">
            <span className="absolute left-0 flex gap-1 top-1/2 -translate-y-1/2 right-0 justify-end">
              <button
                onClick={goPrev}
                className="cursor-pointer rounded-full w-8 h-8 flex items-center justify-center border border-[#a1a1a1] text-xl bg-white hover:bg-gray-100 mr-2"
                aria-label="Previous"
              >
                <span className="material-icons" style={{ fontSize: 24 }}>
                  &#x2039;
                </span>
              </button>
              <button
                onClick={goNext}
                className="cursor-pointer rounded-full w-8 h-8 flex items-center justify-center border border-[#a1a1a1] text-xl bg-white hover:bg-gray-100"
                aria-label="Next"
              >
                <span className="material-icons" style={{ fontSize: 24 }}>
                  &#x203A;
                </span>
              </button>
            </span>
            <h2 className="text-base font-semibold text-center w-full">
              {titleText}
            </h2>
          </div>

          {/* Dos columnas: izquierda y derecha */}
          <div className="w-full h-full rounded-3xl pt-6 px-0 flex flex-row gap-5 min-h-0">
            {[leftWeek, rightWeek].map((week, colIdx) => (
              <div key={colIdx} className="flex flex-col gap-4 flex-1 min-h-0">
                {week.map((dateStr) => {
                  const d = dayjs(dateStr);
                  const weekdayIdx = (d.day() + 6) % 7; // lunes=0
                  const weekdayName = WEEKDAYS[weekdayIdx];
                  const dayNum = d.date();

                  const dayVideos = readOnly
                    ? getCollaboratorVideosForDate(dateStr)
                    : getCurrentProjects()
                        .filter((p) => p.publish_date === dateStr)
                        .map((project) => ({
                          id: String(project.id),
                          title: project.idea_title,
                          color: "bg-green-200",
                        }));

                  const isToday = dateStr === todayStr;

                  return isLoading ? (
                    <RectangleSkeletonLoader
                      key={dateStr}
                      className="h-20 w-full rounded-3xl bg-gray-200"
                    />
                  ) : (
                    <DayDrop key={dateStr} dateStr={dateStr} isToday={isToday}>
                      <div className="flex items-start flex-col gap-1 p-4 pr-0 rounded-3xl w-full flex-1">
                        <span className="text-xs text-gray-700 font-medium truncate">
                          {weekdayName}
                        </span>
                        <div className="flex min-w-0 items-center gap-1">
                          <span
                            className={`w-3 h-3 rounded-full ${getDotColor(
                              dateStr
                            )}`}
                          ></span>
                          <span className="text-xl text-gray-500 truncate">
                            {dayNum}
                          </span>
                        </div>
                      </div>

                      {dayVideos.length > 0 && (
                        <div className="flex flex-col justify-center gap-2 py-4 pr-4 w-full flex-5">
                          {dayVideos.map((v) => (
                            <VideoCard
                              key={v.id + dateStr}
                              video={v}
                              drag={canArrange}
                            />
                          ))}
                        </div>
                      )}
                    </DayDrop>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        <AvailableDrop className="flex-3">
          <div className="bg-white rounded-3xl p-8 pb-10 flex flex-col border border-[#e6e6e6] h-full min-h-0 gap-4">
            {canArrange ? (
              <>
                <h3 className="text-2xl font-bold mb-4 text-center">
                  Available Videos
                </h3>
                {isLoading ? (
                  <div className="flex justify-center items-center h-32">
                    <CircularLoader size={40} />
                  </div>
                ) : availableProjects.length === 0 ? (
                  <div className="w-full p-4 relative rounded-3xl h-full flex flex-col items-center justify-center py-8">
                    <Inbox className="w-12 h-12 text-gray-400 mb-3" />
                    <p className="text-gray-500 text-lg font-medium">
                      No videos found
                    </p>
                    <p className="text-gray-400 text-sm mt-1">
                      Try creating a new project.
                    </p>
                  </div>
                ) : (
                  availableProjects.map((project) => (
                    <VideoCard
                      key={project.id}
                      video={{
                        id: String(project.id),
                        title: project.idea_title,
                        color: "bg-green-200",
                      }}
                      drag={canArrange}
                    />
                  ))
                )}
                {optimisticError && canArrange && (
                  <div className="text-red-500 text-center mt-2">
                    {optimisticError}
                  </div>
                )}
              </>
            ) : (
              <>
                <h3 className="text-2xl font-bold text-center">Calendar</h3>
                {noDeadlineProjects.length === 0 ? (
                  <div className="flex justify-center items-center h-24 text-gray-600 text-sm">
                    All your tasks have deadlines.
                  </div>
                ) : (
                  <div className="flex flex-col gap-2 max-h-[360px] overflow-y-auto mt-2">
                    <div className="flex justify-center items-center pb-4 text-gray-600 text-sm">
                      Projects without deadlines.
                    </div>
                    {noDeadlineProjects.map((p) => (
                      <div
                        key={p.id}
                        className="rounded-xl p-3 text-center bg-green-200 text-sm font-medium "
                        title="This project has tasks without a deadline"
                      >
                        {p.title}
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </AvailableDrop>
      </div>

      {canArrange && (
        <DragOverlay>
          {activeProject ? (
            <VideoCard
              video={{
                id: String(activeProject.id),
                title: activeProject.idea_title,
                color: "bg-green-200",
              }}
              drag
            />
          ) : null}
        </DragOverlay>
      )}
    </DndContext>
  );
};

export default ContentCalendar;
