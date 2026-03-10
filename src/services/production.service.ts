// production.service.ts

import type { Project } from "../types/projects";
import axios from "./axios.init.service";
import type { AxiosResponse } from "axios";
import type { Task } from "../types/projects";

export interface taskResponse {
  tasks: Task[];
}

export async function get_projects_by_channel(
  channel_id: number | undefined,
  priority_id?: number | undefined,
  status_id?: number | undefined
) {
  if (!channel_id) return [];
  try {
    const response: AxiosResponse<Project[]> = await axios.get("/projects", {
      params: {
        channel_id,
        priority_id,
        status_id,
      },
    });

    return response.data;
  } catch (error: any) {
    if (axios.isAxiosError(error)) {
      console.error(
        "Axios error:",
        error.response?.data?.detail || error.message
      );
    } else {
      console.error("Unexpected error:", error);
    }

    throw error;
  }
}

export async function get_tasks_by_project(project_id: number | undefined) {
  if (!project_id) return [];
  try {
    const response: AxiosResponse<taskResponse> = await axios.get(
      `/projects/${project_id}/tasks`
    );

    return response.data.tasks;
  } catch (error: any) {
    if (axios.isAxiosError(error)) {
      console.error(
        "Axios error:",
        error.response?.data?.detail || error.message
      );
    } else {
      console.error("Unexpected error:", error);
    }

    throw error;
  }
}

export async function assign_task(
  task_id: number | undefined,
  assignee_id: number | undefined,
  instructions: string | undefined
) {
  if (!task_id || !assignee_id) return;

  try {
    const response: AxiosResponse<Task> = await axios.put(
      `/project-tasks/${task_id}/assign-collaborator`,
      {},
      {
        params: {
          assignee_id: assignee_id,
          instruction: instructions,
        },
      }
    );

    return response.data;
  } catch (error: any) {
    if (axios.isAxiosError(error)) {
      console.error(
        "Axios error:",
        error.response?.data?.detail || error.message
      );
    } else {
      console.error("Unexpected error:", error);
    }
    throw error;
  }
}

export async function get_project(project_details_id: number) {
  try {
    const response = await axios.get(`/projects/${project_details_id}`);

    return response;
  } catch (error: any) {
    if (axios.isAxiosError(error)) {
      console.error(
        "Axios error:",
        error.response?.data?.detail || error.message
      );
    } else {
      console.error("Unexpected error:", error);
    }

    throw error;
  }
}

export async function update_project(
  project_details_id: number,
  data: Partial<Project>
) {
  try {
    const response = await axios.patch(`/projects/${project_details_id}`, data);
    return response;
  } catch (error: any) {
    if (axios.isAxiosError(error)) {
      console.error(
        "Axios error:",
        error.response?.data?.detail || error.message
      );
    } else {
      console.error("Unexpected error:", error);
    }
    throw error;
  }
}

export async function create_freestyleproject(
  channel_id: number | undefined,
  task_name: string,
  assignee_id: number,
  instructions?: string | null,
  deadline?: Date | null
) {
  try {
    const response = await axios.post(`/projects/freestyleproject`, {
      channel_id,
      task_name,
      assignee_id,
      deadline,
      instructions,
    });
    return response;
  } catch (error: any) {
    if (axios.isAxiosError(error)) {
      console.error("Axios error:", error);
    } else {
      console.error("Unexpected error:", error);
    }
    throw error;
  }
}

export async function create_freestyletask(
  project_id: number,
  channel_id: number | undefined,
  task_name: string,
  assignee_id: number,
  instructions?: string | null,
  deadline?: Date | null
) {
  try {
    const response = await axios.post(`/projects/${project_id}/freestyletask`, {
      channel_id,
      task_name,
      assignee_id,
      deadline,
      instructions,
    });
    return response;
  } catch (error: any) {
    if (axios.isAxiosError(error)) {
      console.error("Axios error:", error);
    } else {
      console.error("Unexpected error:", error);
    }
    throw error;
  }
}

export async function delete_project(project_details_id: number) {
  try {
    const response = await axios.delete(`/projects/${project_details_id}`);

    return response;
  } catch (error: any) {
    if (axios.isAxiosError(error)) {
      console.error(
        "Axios error:",
        error.response?.data?.detail || error.message
      );
    } else {
      console.error("Unexpected error:", error);
    }

    throw error;
  }
}

export async function complete_project(project_details_id: string) {
  try {
    const response = await axios.patch(
      `/projects/${project_details_id}/complete`
    );

    return response;
  } catch (error: any) {
    if (axios.isAxiosError(error)) {
      console.error(
        "Axios error:",
        error.response?.data?.detail || error.message
      );
    } else {
      console.error("Unexpected error:", error);
    }

    throw error;
  }
}
