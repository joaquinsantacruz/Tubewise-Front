// workspace.service.ts

import axios from "./axios.init.service";
import type { AxiosResponse } from "axios";

// interface User {
//   id: number;
//   name: string;
//   email: string;
// }

// interface Channel {
//   id: number;
//   name: string;
//   logo: string;
//   collaborators: User[];
// }

interface WorkspaceCreate {
  id: number;
  name: string;
  owner_id: number;
  created_at: string;
  updated_at: string;
}

export async function create_workspace(name: string) {
  try {
    const resposne: AxiosResponse<WorkspaceCreate> = await axios.post(
      "/workspaces/",
      {
        name,
      }
    );

    return resposne;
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

export async function get_workspace_by_owner_id() {
    try {
    const resposne: AxiosResponse = await axios.get(
      "/workspaces/my-workspaces",
    );
    return resposne.data;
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
