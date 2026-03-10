// channels-invites.service.ts

import axios from "./axios.init.service";
import type { AxiosResponse } from "axios";

import { getErrorMessage } from "../utils/catchErrors";

interface Channel {
  id: number;
  logo?: string;
  channel_name: string;
}

interface invite {
  id: number;
  user_invited_email: string;
  workspace_channel_id: number;
  workspace_id: number;
  invite_token: string;
  status: string;
  channel_name?: string;
  workspace_channel: Channel;
  created_at: string;
  expires_at: string;
  updated_at: string;
}

export async function accept_invite(
  invite_token: string,
  type: string = "accept"
) {
  try {
    const response: AxiosResponse<invite> = await axios.patch(
      `/workspace-channel-invites/${invite_token}/${type}`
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

interface send_invite {
  user_email: string;
  workspace_channel_id: number;
}

export async function send_invite(
  user_invited_email: string,
  workspace_channel_id: number
) {
  try {
    const response: AxiosResponse<invite> = await axios.post(
      `/workspace-channel-invites/`,
      { user_invited_email, workspace_channel_id }
    );
    return response.data;
  } catch (error: any) {
    if (axios.isAxiosError(error)) {
      const msg = getErrorMessage(error);
      throw new Error(msg);
    } else {
      const msg = getErrorMessage(error);
      throw new Error(msg);
    }

    throw error;
  }
}

export async function get_invites_of_channel(channel: number | undefined) {
  if (!channel) return [];
  try {
    const response: AxiosResponse<invite[]> = await axios.get(
      `/workspace-channel-invites/channel/send/`,
      {
        params: {
          channel,
        },
      }
    );
    return response.data;
  } catch (error: any) {
    if (axios.isAxiosError(error)) {
      const msg = getErrorMessage(error);
      throw new Error(msg);
    } else {
      const msg = getErrorMessage(error);
      throw new Error(msg);
    }
  }
}

export async function get_invites() {
  try {
    const response: AxiosResponse<invite[]> = await axios.get(
      `/workspace-channel-invites/received`
    );
    return response.data;
  } catch (error: any) {
    if (axios.isAxiosError(error)) {
      const msg = getErrorMessage(error);
      throw new Error(msg);
    } else {
      const msg = getErrorMessage(error);
      throw new Error(msg);
    }
  }
}

export async function delete_invite(id: number) {
  try {
    const response = await axios.delete(`/workspace-channel-invites/${id}`);
    return response.data;
  } catch (error: any) {
    if (axios.isAxiosError(error)) {
      const msg = getErrorMessage(error);
      throw new Error(msg);
    } else {
      const msg = getErrorMessage(error);
      throw new Error(msg);
    }

    throw error;
  }
}
