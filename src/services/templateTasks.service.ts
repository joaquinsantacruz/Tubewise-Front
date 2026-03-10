import axios from "./axios.init.service";
import type { AxiosResponse } from "axios";
import type { TemplateTask } from "../types/projects";

export interface CreateTaskPayload {
  name: string;
  template_id: number;
  default_collaborator_id?: number | null;
  auto_assign: boolean;
}

export interface UpdateTaskPayload {
  name?: string;
  default_collaborator_id?: number | null;
  auto_assign?: boolean;
  order?: number;
}

export async function create_task(
  payload: CreateTaskPayload
): Promise<TemplateTask> {
  try {
    const response: AxiosResponse<TemplateTask> = await axios.post(
      `/template-tasks/`,
      payload
    );
    return response.data;
  } catch (error: any) {
    if (axios.isAxiosError(error)) {
      console.error(
        "Axios error creating template task:",
        error.response?.data?.detail || error.message
      );
    } else {
      console.error("Unexpected error creating template task:", error);
    }
    throw error;
  }
}

export async function edit_task(
  task_id: number,
  payload: UpdateTaskPayload
): Promise<TemplateTask> {
  try {
    const response: AxiosResponse<TemplateTask> = await axios.patch(
      `/template-tasks/${task_id}`,
      payload
    );
    return response.data;
  } catch (error: any) {
    if (axios.isAxiosError(error)) {
      console.error(
        "Axios error updating template task:",
        error.response?.data?.detail || error.message
      );
    } else {
      console.error("Unexpected error updating template task:", error);
    }
    throw error;
  }
}

export async function list_tasks(channel_id: number): Promise<TemplateTask[]> {
  try {
    const response: AxiosResponse<TemplateTask[]> = await axios.get(
      `/template-tasks/channel/${channel_id}`
    );
    return response.data;
  } catch (error: any) {
    if (axios.isAxiosError(error)) {
      console.error(
        "Axios error listing template tasks:",
        error.response?.data?.detail || error.message
      );
    } else {
      console.error("Unexpected error listing template tasks:", error);
    }
    throw error;
  }
}

export async function get_task(task_id: number): Promise<TemplateTask> {
  try {
    const response: AxiosResponse<TemplateTask> = await axios.get(
      `/template-tasks/${task_id}`
    );
    return response.data;
  } catch (error: any) {
    if (axios.isAxiosError(error)) {
      console.error(
        "Axios error fetching template task:",
        error.response?.data?.detail || error.message
      );
    } else {
      console.error("Unexpected error fetching template task:", error);
    }
    throw error;
  }
}

export async function delete_task(task_id: number): Promise<void> {
  try {
    await axios.delete(`/template-tasks/${task_id}`);
  } catch (error: any) {
    if (axios.isAxiosError(error)) {
      console.error(
        "Axios error deleting template task:",
        error.response?.data?.detail || error.message
      );
    } else {
      console.error("Unexpected error deleting template task:", error);
    }
    throw error;
  }
}
