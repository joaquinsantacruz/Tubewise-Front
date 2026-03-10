import axios from "./axios.init.service";
import type { AxiosResponse } from "axios";

interface category {
  name: string;
  id: number;
  workspace_id: number;
  created_by: number;
  created_at: string;
}

export async function get_categories_by_workspace_id(
  workspace_id: number
): Promise<category[]> {
  try {
    const response: AxiosResponse<category[]> = await axios.get(
      `/categories/${workspace_id}`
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

export async function create_category(
  workspace_id: number | undefined,
  category_name: string
) {
  try {
    const response: AxiosResponse<category> = await axios.post('/categories',{
      workspace_id,
      category_name
    });
    return response.data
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
