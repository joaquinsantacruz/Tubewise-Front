// auth.service.ts
import axios from "./axios.init.service";
import type { AxiosResponse } from "axios";
import type { LoginResponse } from "../types/auth";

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
}: Credentials): Promise<{ token: string; id: number }> {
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
  }

  const token = response.data.access_token;
  const id = response.data.user.id;

  localStorage.setItem("id", JSON.stringify(id));
  localStorage.setItem("token", JSON.stringify(token));

  return { token, id };
}

/**
 * Checks if the current session token is valid.
 * Uses the `/check-user-session` endpoint.
 *
 * @returns {Promise<{id: number; token: string; user: User}>} - User session data if valid.
 * @throws {Error} - If the session is invalid or the request fails.
 */
export async function check_token() {
  try {
    const response = await axios.get(`/check-user-session`);
    console.log("Respuesta de check_token", response);
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.error("Check token error:", error);
      throw new Error(error.response?.data?.message || "Session error.");
    }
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
    console.log("Respuesta de forgot_password", response);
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
export async function reset_password(token: string | null, new_password: string) {
  try {
    const response = await axios.post("/auth/reset-password", {
      token,
      new_password,
    });
    console.log("Respuesta de reset_password", response);
  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.error("Reset password error:", error);
      throw new Error(error.response?.data?.detail || "Session error.");
    }
  }
}
