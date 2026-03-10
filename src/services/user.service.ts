import axios from "./axios.init.service";
// import type { AxiosResponse } from "axios";

export interface UserProfile {
  id: number;
  name: string;
  email: string;
  profile_picture: string;
}

export const user_info = async (id: number | string) => {
  try {
    const response = await axios.get(`/users/${id}`);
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
};

export async function get_users_by_name(user_name: string) {
  try {
    const response = await axios.get(`/users/name/${user_name}`);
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

export async function updateProfilePicture(file: File) {
  try {
    const formData = new FormData();
    formData.append("file", file);

    const response = await axios.post(`/users/me/profile-picture`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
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

export async function updateProfileInfo(profileData: UserProfile) {
  try {
    const response = await axios.patch(`/users/me`, profileData);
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
