// chat.service.ts
import axios from "./axios.init.service";
import type { AxiosResponse } from "axios";
import type {
  UnreadCountsResponse,
  ThreadUnreadCountResponse,
  MarkReadRequest,
  MarkReadResponse,
} from "../types/chat";

// Types based on OpenAPI schema
export interface ChatMessageCreate {
  content: string;
}

export interface ChatMessageResponse {
  id: number;
  sender_id: number;
  content: string;
  created_at: string;
  sender_name?: string;
  sender_profile_picture?: string;
  type?: string;
}

export interface ChatGroupCreate {
  name: string;
  workspace_id: number;
}

export interface ChatGroupResponse {
  id: number;
  name: string;
  workspace_id: number;
  created_at: string;
}

export interface ChatGroupUpdate {
  name: string;
}

export interface ProjectThreadResponse {
  id: number;
  project_id: number;
  created_at: string;
  project_title?: string;
}

export interface TaskThreadResponse {
  id: number;
  task_id: number;
  created_at: string;
}

export interface ChatProjectThread {
  id: number | null;
  project_id: number;
  created_at: string;
}

export interface ChatTaskThread {
  id: number | null;
  task_id: number;
  created_at: string;
}

// Group Chat APIs
export const listGroupChats = async (
  workspaceId: number
): Promise<ChatGroupResponse[]> => {
  const response: AxiosResponse<ChatGroupResponse[]> = await axios.get(
    `/chat/workspaces/${workspaceId}/groups`
  );
  return response.data;
};

export const updateGroupChat = async (
  workspaceId: number,
  threadId: number,
  data: ChatGroupUpdate
): Promise<ChatGroupResponse> => {
  const response: AxiosResponse<ChatGroupResponse> = await axios.patch(
    `/chat/workspaces/${workspaceId}/groups/${threadId}`,
    data
  );
  console.log(data, response.data)
  return response.data;
};


export const createGroupChat = async (
  workspaceId: number,
  data: ChatGroupCreate
): Promise<ChatGroupResponse> => {
  const response: AxiosResponse<ChatGroupResponse> = await axios.post(
    `/chat/workspaces/${workspaceId}/groups`,
    data
  );
  return response.data;
};

export const deleteGroupChat = async (
  workspaceId: number,
  groupId: number
): Promise<void> => {
  await axios.delete(`/chat/workspaces/${workspaceId}/groups/${groupId}`);
};

export const listGroupMessages = async (
  workspaceId: number,
  groupId: number,
  page: number = 1,
  limit: number = 50
): Promise<ChatMessageResponse[]> => {
  const response: AxiosResponse<ChatMessageResponse[]> = await axios.get(
    `/chat/workspaces/${workspaceId}/groups/${groupId}/messages`,
    {
      params: { page, limit },
    }
  );
  return response.data;
};

export const sendGroupMessage = async (
  workspaceId: number,
  groupId: number,
  data: ChatMessageCreate
): Promise<ChatMessageResponse> => {
  const response: AxiosResponse<ChatMessageResponse> = await axios.post(
    `/chat/workspaces/${workspaceId}/groups/${groupId}/messages`,
    data
  );
  return response.data;
};

// Project Chat APIs
export const listProjectThreads = async (
  workspaceId: number
): Promise<ProjectThreadResponse[]> => {
  const response: AxiosResponse<ProjectThreadResponse[]> = await axios.get(
    `/chat/workspaces/${workspaceId}/projects`
  );
  return response.data;
};

export const getProjectThread = async (
  workspaceId: number,
  projectId: number
): Promise<ChatProjectThread | null> => {
  const response: AxiosResponse<ChatProjectThread | null> = await axios.get(
    `/chat/workspaces/${workspaceId}/projects/${projectId}/thread`
  );
  return response.data;
};

export const createProjectThread = async (
  workspaceId: number,
  projectId: number
): Promise<ChatProjectThread> => {
  const response: AxiosResponse<ChatProjectThread> = await axios.post(
    `/chat/workspaces/${workspaceId}/projects/${projectId}/thread`
  );
  return response.data;
};

export const deleteProjectThread = async (
  workspaceId: number,
  threadId: number
): Promise<void> => {
  await axios.delete(`/chat/workspaces/${workspaceId}/projects/${threadId}`);
};

export const listProjectMessages = async (
  workspaceId: number,
  threadId: number,
  page: number = 1,
  limit: number = 50
): Promise<ChatMessageResponse[]> => {
  const response: AxiosResponse<ChatMessageResponse[]> = await axios.get(
    `/chat/workspaces/${workspaceId}/projects/${threadId}/messages`,
    {
      params: { page, limit },
    }
  );
  return response.data;
};

export const sendProjectMessage = async (
  workspaceId: number,
  threadId: number,
  data: ChatMessageCreate
): Promise<ChatMessageResponse> => {
  const response: AxiosResponse<ChatMessageResponse> = await axios.post(
    `/chat/workspaces/${workspaceId}/projects/${threadId}/messages`,
    data
  );
  return response.data;
};

// Task Chat APIs
export const listTaskThreads = async (
  workspaceId: number
): Promise<TaskThreadResponse[]> => {
  const response: AxiosResponse<TaskThreadResponse[]> = await axios.get(
    `/chat/workspaces/${workspaceId}/tasks`
  );
  return response.data;
};

export const getTaskThread = async (
  workspaceId: number,
  taskId: number
): Promise<ChatTaskThread | null> => {
  const response: AxiosResponse<ChatTaskThread | null> = await axios.get(
    `/chat/workspaces/${workspaceId}/tasks/${taskId}/thread`
  );
  return response.data;
};

export const createTaskThread = async (
  workspaceId: number,
  taskId: number
): Promise<ChatTaskThread> => {
  const response: AxiosResponse<ChatTaskThread> = await axios.post(
    `/chat/workspaces/${workspaceId}/tasks/${taskId}/thread`
  );
  return response.data;
};

export const deleteTaskThread = async (
  workspaceId: number,
  threadId: number
): Promise<void> => {
  await axios.delete(`/chat/workspaces/${workspaceId}/tasks/${threadId}`);
};

export const listTaskMessages = async (
  workspaceId: number,
  threadId: number,
  page: number = 1,
  limit: number = 50
): Promise<ChatMessageResponse[]> => {
  const response: AxiosResponse<ChatMessageResponse[]> = await axios.get(
    `/chat/workspaces/${workspaceId}/tasks/${threadId}/messages`,
    {
      params: { page, limit },
    }
  );
  return response.data;
};

export const sendTaskMessage = async (
  workspaceId: number,
  threadId: number,
  data: ChatMessageCreate
): Promise<ChatMessageResponse> => {
  const response: AxiosResponse<ChatMessageResponse> = await axios.post(
    `/chat/workspaces/${workspaceId}/tasks/${threadId}/messages`,
    data
  );
  return response.data;
};

// Unread Count APIs
export const getUnreadCounts = async (): Promise<UnreadCountsResponse> => {
  const response: AxiosResponse<UnreadCountsResponse> = await axios.get(
    `/chat/unread-counts`
  );
  return response.data;
};

export const getThreadUnreadCount = async (
  threadType: "group" | "project" | "task",
  threadId: number
): Promise<ThreadUnreadCountResponse> => {
  const response: AxiosResponse<ThreadUnreadCountResponse> = await axios.get(
    `/chat/${threadType}/${threadId}/unread-count`
  );
  return response.data;
};

export const markThreadAsRead = async (
  threadType: "group" | "project" | "task",
  threadId: number,
  data?: MarkReadRequest
): Promise<MarkReadResponse> => {
  const response: AxiosResponse<MarkReadResponse> = await axios.post(
    `/chat/${threadType}/${threadId}/mark-read`,
    data || {}
  );
  return response.data;
};

export const markAllThreadsAsRead = async (): Promise<UnreadCountsResponse> => {
  const response: AxiosResponse<UnreadCountsResponse> = await axios.post(
    `/chat/mark-all-read`
  );
  return response.data;
};
