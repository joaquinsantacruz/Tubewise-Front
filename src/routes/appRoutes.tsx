import { lazy, Suspense } from "react";
import type { RouteObject } from "react-router-dom";
import AppSuspenseLoader from "../components/atoms/Loaders/AppSuspenseLoader";
import ChatPage from "../pages/chat/Chat";

const AppLayout = lazy(() => import("../layouts/App/AppLayout"));
const Dashboard = lazy(() => import("../pages/dashboard/Dashboard"));
const Settings = lazy(() => import("../pages/settings/Settings"));
const Ideas = lazy(() => import("../pages/ideas/Ideas"));
const NotFound = lazy(() => import("../pages/NotFound"));
const Production = lazy(() => import("../pages/production/Production"));
const Tasks = lazy(() => import("../pages/project-tasks/ProjectTasks"));
const CalendarPage = lazy(
  () => import("../pages/content-calendar/ContentCalendar")
);
const ProjectTaskManage = lazy(
  () => import("../pages/project-tasks/ProjectTaskManage")
);
const TasksCollaborator = lazy(
  () => import("../pages/Collaborator/tasks/Tasks")
);
const TaskDetailsCollaborator = lazy(
  () => import("../pages/Collaborator/task-details/TaskDetails")
);
const Unauthorized = lazy(() => import("../pages/unauthorized/Unauthorized"));

export const appRoutes: RouteObject = {
  element: <AppLayout />,
  children: [
    {
      path: "/dashboard",
      element: (
        <Suspense fallback={<AppSuspenseLoader />}>
          <Dashboard />
        </Suspense>
      ),
    },
    {
      path: "/unauthorized",
      element: (
        <Suspense fallback={<AppSuspenseLoader />}>
          <Unauthorized />
        </Suspense>
      ),
    },
    {
      path: "/production",
      element: (
        <Suspense fallback={<AppSuspenseLoader />}>
          <Production />
        </Suspense>
      ),
    },
    {
      path: "/tasks",
      element: (
        <Suspense fallback={<AppSuspenseLoader />}>
          <>
            <TasksCollaborator />
          </>
        </Suspense>
      ),
    },
    {
      path: "/tasks/details/:taskId",
      element: (
        <Suspense fallback={<AppSuspenseLoader />}>
          <>
            <TaskDetailsCollaborator />
          </>
        </Suspense>
      ),
    },
    {
      path: "/production/project/:id",
      element: (
        <Suspense fallback={<AppSuspenseLoader />}>
          <Tasks />
        </Suspense>
      ),
    },
    {
      path: "/production/project/:projectId/task/:taskId/manage",
      element: (
        <Suspense fallback={<AppSuspenseLoader />}>
          <ProjectTaskManage />
        </Suspense>
      ),
    },
    {
      path: "/ideas",
      element: (
        <Suspense fallback={<AppSuspenseLoader />}>
          <Ideas />
        </Suspense>
      ),
    },
    {
      path: "/calendar",
      element: (
        <Suspense fallback={<AppSuspenseLoader />}>
          <CalendarPage />
        </Suspense>
      ),
    },
    {
      path: "/chat",
      element: (
        <Suspense fallback={<AppSuspenseLoader />}>
          <ChatPage />
        </Suspense>
      ),
    },
    {
      path: "/settings",
      element: (
        <Suspense fallback={<AppSuspenseLoader />}>
          <Settings />
        </Suspense>
      ),
    },
    {
      path: "*",
      element: (
        <Suspense fallback={<AppSuspenseLoader />}>
          <NotFound />
        </Suspense>
      ),
    },
  ],
};
