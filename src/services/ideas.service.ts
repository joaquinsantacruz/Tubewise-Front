import axios from "./axios.init.service";
import type { AxiosResponse } from "axios";
import type { IdeasCreateResponse, IdeasType } from "../types/ideas";

export async function create_idea({
  title,
  priority_id,
  summary,
  state_id = 2,
  channel_id,
  categories
}: IdeasType): Promise<IdeasCreateResponse> {
  try {
    const response: AxiosResponse<IdeasCreateResponse> = await axios.post(
      "/ideas",
      {
        title,
        priority_id,
        summary,
        state_id,
        channel_id,
        categories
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

export async function get_ideas_by_channel(
  channel_id: number | undefined,
  priority?: number,
  categories?: number[]
) {
  try {
    const response: AxiosResponse<IdeasCreateResponse[]> = await axios.get(
      `/ideas/channel/${channel_id}`,
      {
        params: {
          priority,
          categories, 
        },
        paramsSerializer: (params) => {
          const query = new URLSearchParams();
          if (params.priority !== undefined) {
            query.append("priority", params.priority);
          }
          if (Array.isArray(params.categories)) {
            params.categories.forEach((cat: number) =>
              query.append("category", cat.toString())
            );
          }
          return query.toString();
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



export async function edit_idea(
  title: string,
  priority_id: number,
  summary: string,
  state_id: number = 2,
  channel_id: number,
  ideas_id: number,
  categories: string[],
) {
  try {
    const response: AxiosResponse<IdeasCreateResponse> = await axios.put(
      `/ideas/${ideas_id}`,
      {
        title,
        priority_id,
        state_id,
        summary,
        categories,
        channel_id,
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

export async function delete_idea(idea_id: number) {
  try {
    const response = await axios.delete(`/ideas/${idea_id}`);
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

export async function convert_idea_to_project(idea_id: number) {
  try {
    const response: AxiosResponse<IdeasCreateResponse> = await axios.put(
      `/ideas/${idea_id}/convert-to-project`
    );
    return response.data;
  } catch (error) {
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


export async function undo_project(idea_id: number) {
  try {
    const response: AxiosResponse<IdeasCreateResponse> = await axios.put(
      `/ideas/${idea_id}/undo-project-conversion`
    );
    return response.data;
  } catch (error) {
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
