// channels.service.ts

import axios from "./axios.init.service";
import type { AxiosResponse } from "axios";

interface Channel {
  id: number;
  channel_name: string;
  logo?: string;
  role?: string;
}

interface Workspace {
  id: number;
  name: string;
  owner_id: number;
  channels: Channel[];
}



export async function get_channels_by_user() {
  try {
    const response: AxiosResponse<Workspace[]> = await axios.get(
      "/workspace-channels/all/user"
    );

    console.log(response.data)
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

export async function remove_user_channel(channel_id: number, user_id: number) {
  try {
    const response: AxiosResponse<Workspace[]> = await axios.delete(
      `/workspace-channels/${channel_id}/users/${user_id}`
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



export async function get_collaborators_by_channel(channel_id: number){
  try {
    const response = await axios.get(
      `/workspace-channels/${channel_id}/users`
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



export async function get_user_role(channel_id: number){
  try {
    const response = await axios.get(
      `/workspace-channels/${channel_id}/user-role`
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

