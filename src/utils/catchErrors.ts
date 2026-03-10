
import axios from "../services/axios.init.service";

export function getErrorMessage(error: any): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data;

    if (!data) return error.message;

    if (typeof data.detail === "string") {
      return data.detail;
    }

    if (Array.isArray(data.detail)) {
      // FastAPI validation errors
      return data.detail.map((d: any) => d.msg).join(", ");
    }

    return JSON.stringify(data);
  }

  return "Unexpected error occurred";
}

