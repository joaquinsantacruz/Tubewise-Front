import axios from "./axios.init.service";
import { rawExternalAxios } from "./axios.raw";
import type { AxiosResponse } from "axios";
import type { Task } from "../types/projects";

interface service_response {
  channel_name: string;
  channel_logo?: string;
  project_name: string;
  task: Task;
}

export async function get_my_tasks(workspace_id: number | undefined, priority_id?: number | undefined, status_id?: number | undefined) {
  try {
    if(workspace_id){
      const response: AxiosResponse<service_response[]> = await axios.get(
      `/project-tasks/my-tasks`,
      {
        params: {
          workspace_id,
          priority_id,
          status_id
        },
      }
    );

    return response.data;
    }else{
      return []
    }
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

export async function get_task_by_id(task_id: number | undefined) {
  if (!task_id) return null;
  try {
    const response: AxiosResponse<service_response> = await axios.get(
      `/project-tasks/${task_id}`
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

export async function delete_task(task_id: number | undefined) {
  if (!task_id) return null;
  try {
    const response = await axios.delete(`/project-tasks/${task_id}`);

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

export async function confirm_task(task_id: number | undefined) {
  if (!task_id) return null;
  try {
    const response = await axios.patch(`/project-tasks/${task_id}`, {
      status_id: 5,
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

interface attachments {
  id: number;
  task_id: number;
  file_url: string;
  file_name: string;
  file_type: string;
  uploaded_by: number;
  uploaded_at: string;
  download_url: string;
  delivery_message_id: number;
}

interface external_links {
  id: number;
  task_id: number;
  url: string;
  url_description: string;
  uploaded_by: number;
  uploaded_at: string;
}

import type { User } from "../types/user";

interface delivery_response {
  attachments: attachments[];
  external_links: external_links[];
  user?: User | null;
  text?: string | null;
  req_text?: string | null;
  created_at?: string
}

export async function get_deliver(task_id: number | undefined) {
  if (!task_id) return null;
  try {
    const response: AxiosResponse<delivery_response> = await axios.get(
      `/project-tasks/${task_id}/attachments`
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

export async function approve_delivery(task_id: number | undefined) {
  if (!task_id) return null;
  try {
    const response = await axios.patch(
      `/project-tasks/${task_id}/approve-delivery`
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

export async function request_modify_delivery(task_id: number | undefined, text: string) {
  if (!task_id) return null;
  try {
    const response = await axios.patch(
      `/project-tasks/${task_id}/request-modification`, {
        text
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

// export async function upload_attachments(task_id: number, files: File[]) {
//   if (!task_id || !files?.length) return null;

//   try {
//     const formData = new FormData();

//     files.forEach((file) => {
//       formData.append("files", file);
//     });

//     const response = await axios.post(
//       `/project-tasks/${task_id}/attachments`,
//       formData,
//       {
//         headers: {
//           "Content-Type": "multipart/form-data",
//         },
//       }
//     );

//     return response.data;
//   } catch (error: any) {
//     if (axios.isAxiosError(error)) {
//       console.error(
//         "Axios error:",
//         error.response?.data?.detail || error.message
//       );
//     } else {
//       console.error("Unexpected error:", error);
//     }

//     throw error;
//   }
// }

interface Link {
  url_description: string;
  url: string;
}
interface ConfirmUploadPayload {
  s3_key: string;
  file_name: string;
  file_size: number;
  file_type: string;
  chat_message_id: number;
}

export async function confirm_attachment(
  task_id: number,
  data: ConfirmUploadPayload
) {
  console.log(data)
  try {
    const response = await axios.post(
      `/project-tasks/${task_id}/attachments/confirm`,
      data
    );
    return response.data;
  } catch (error) {
    console.error("Error confirming upload:", error);
    throw error;
  }
}

export async function upload_to_s3(file: File, presigned: any) {
  const formData = new FormData();

  for (const key in presigned.upload_fields) {
    formData.append(key, presigned.upload_fields[key]);
  }

  formData.append("file", file);

  try {
    const response = await rawExternalAxios.post(
      presigned.upload_url,
      formData
    );
    return response;
  } catch (error: any) {
    return false;
  }
}

export async function upload_and_confirm_all(
  task_id: number,
  files: File[],
  presignedList: any[],
  chat_message_id: number
) {
  for (const file of files) {
    const presigned = presignedList.find(
      (p) => p.file_name === file.name && p.max_file_size >= file.size
    );

    if (!presigned) {
      console.warn(`No presigned URL found for file: ${file.name}`);
      continue;
    }

    const uploaded = await upload_to_s3(file, presigned);
    if (!uploaded) {
      console.error(`Failed to upload: ${file.name}`);
      continue;
    }

    await confirm_attachment(task_id, {
      s3_key: presigned.s3_key,
      file_name: file.name,
      file_size: file.size,
      file_type: file.type,
      chat_message_id: chat_message_id
    });
  }
}

export async function send_delivery(
  task_id: number,
  files: File[],
  links: Link[],
  message: string
) {
  if (!task_id || (!files?.length && !links?.length && !message)) return null;

  try {
    const filesMetadata = files.map((file) => ({
      file_name: file.name,
      file_size: file.size,
      file_type: file.type,
    }));

    const payload = {
      files: filesMetadata,
      links: links,
      message: message,
    };

    const response = await axios.post(
      `/project-tasks/${task_id}/deliveries`,
      payload,
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    

    if (response.data) {
      await upload_and_confirm_all(
        task_id,
        files,
        response.data.files_upload_urls,
        response.data.chat_message_id
      );

      await submit(task_id);

      return response.data;
    }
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

export async function submit(task_id: number) {
  try {
    const response = await axios.post(`/project-tasks/${task_id}/submit`);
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


export async function get_messages_task() {
  // try {
  //   const response = await axios.get(`/delivery-messages/task/${task_id}`);
  //   return response.data;
  // } catch (error: any) {
  //   if (axios.isAxiosError(error)) {
  //     console.error(
  //       "Axios error:",
  //       error.response?.data?.detail || error.message
  //     );
  //   } else {
  //     console.error("Unexpected error:", error);
  //   }

  //   throw error;
  // }
}

