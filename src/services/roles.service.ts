import axios from "./axios.init.service";
import type { AxiosResponse } from "axios";

export const changeUserRole = async (
  channelUserId: number,
  newRole: string
): Promise<AxiosResponse<{ message: string; channel_user_id: number; role: string }>> => {
  try {
    const response = await axios.put(
      `/roles/change-role/${channelUserId}`,
      null,
      { params: { new_role: newRole } }
    );

    return response;
  } catch (error: any) {
    console.error("Error al cambiar el rol del usuario:", error);
    throw error.response?.data || { message: "Error al cambiar el rol" };
  }
};
