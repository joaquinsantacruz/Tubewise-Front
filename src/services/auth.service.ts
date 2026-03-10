// auth.service.ts
import axios from "./axios.init.service";
import type { AxiosResponse } from "axios";
import { isAxiosError } from "axios";
import type { LoginResponse } from "../types/auth";
import { rawAxios } from "./axios.raw";
interface Credentials {
  email: string;
  password: string;
}

/**
 * Logs in a user with email and password credentials.
 * The access token and user ID are stored in localStorage upon success.
 *
 * @param {Object} credentials - User credentials.
 * @param {string} credentials.email - User's email address.
 * @param {string} credentials.password - User's password.
 * @returns {Promise<{ token: string; id: number }>} - Access token and user ID.
 */
export async function login({
  email,
  password,
}: Credentials): Promise<{ token: string; id: number; refresh_token: string }> {
  const response: AxiosResponse<LoginResponse> = await axios.post(
    "/auth/login",
    {
      email,
      password,
    }
  );

  const tokenStorage = localStorage.getItem("token");
  if (tokenStorage) {
    localStorage.removeItem("token");
    localStorage.removeItem("id");
    localStorage.removeItem("refresh_token");
  }

  const token = response.data.access_token;
  const id = response.data.user.id;
  const user = response.data.user;
  const refresh_token = response.data.refresh_token;

  localStorage.setItem("id", id.toString());
  localStorage.setItem("token", token);
  localStorage.setItem("refresh_token", refresh_token);
  localStorage.setItem("user", JSON.stringify(user));

  return { token, id, refresh_token };
}

interface RegisterCredentials {
  name: string;
  email: string;
  password: string;
  profile_picture?: File;
}

export async function register({
  name,
  email,
  password,
  profile_picture,
}: RegisterCredentials) {
  try {
    const formData = new FormData();
    formData.append("name", name);
    formData.append("email", email);
    formData.append("password", password);

    if (profile_picture) {
      formData.append("profile_picture", profile_picture);
    }

    const response = await axios.post("/auth/register", formData);

    return response;
  } catch (error: any) {
    if (axios.isAxiosError(error)) {
      console.error("Register error:", error);
      const errorMessage = error.response?.data?.detail || "Registration failed.";
      throw new Error(errorMessage);
    }
  }
}


export async function verify_token() {
  try {
    const refresh_token = localStorage.getItem("refresh_token");
    const access_token = localStorage.getItem("token");

    if (!refresh_token || !access_token) {
      throw new Error("Missing tokens");
    }

    const response = await rawAxios.post(
      "/auth/refresh-token",
      { refresh_token },
      {
        headers: {
          Authorization: `Bearer ${access_token}`,
        },
      }
    );

    const access_token_new = response.data.access_token;
    localStorage.setItem("token", access_token_new);

    return response.data;
  } catch (error) {
    if (isAxiosError(error)) {
      console.error("Verify token error:", error.response?.data || error.message);
      throw new Error(error.response?.data?.message || "Token verification failed.");
    }
    throw error;
  }
}

/**
 * Sends a password recovery request to the given email.
 * Uses the `/forgot-password` endpoint.
 *
 * @param {string} email - The email address of the user requesting password recovery.
 * @returns {Promise<void>}
 * @throws {Error} - If the request fails.
 */
export async function forgot_password(email: string) {
  try {
    const response = await axios.post("/auth/forgot-password", { email });
    return response;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.error("Forgot password error:", error);
      throw new Error(error.response?.data?.detail || "Session error.");
    }
  }
}

/**
 * Resets the user's password using a recovery token and a new password.
 * Uses the `/reset-password` endpoint.
 *
 * @param {string} token - The recovery token sent to the user's email.
 * @param {string} new_password - The new password to set.
 * @returns {Promise<void>}
 * @throws {Error} - If the request fails or the token is invalid.
 */
export async function reset_password(
  token: string | null,
  new_password: string
) {
  try {
    const response = await axios.post("/auth/reset-password", {
      token,
      new_password,
    });
    return response;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.error("Reset password error:", error);
      throw new Error(error.response?.data?.detail || "Session error.");
    }
  }
}
