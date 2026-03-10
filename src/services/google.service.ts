// google.service.ts

import axios from "./axios.init.service";
import type { LoginResponse } from "../types/auth";
import type { AxiosResponse } from "axios";

/**
 * Logs in a user using Google OAuth by exchanging the authorization code for a token.
 * Removes any existing token from localStorage before saving the new one.
 *
 * @param {string} code - The authorization code received from Google after user consent.
 * @returns {Promise<{ token: string; id: number }>} - The access token and user ID.
 * @throws {Error} - If the login request fails.
 */

export async function login_with_google(
  code: string
): Promise<{ token: string; id: number } | undefined> {
  try {
    const response: AxiosResponse<LoginResponse> = await axios.post(
      `/auth/callback/google`,
      { code }
    );

    const tokenStorage = localStorage.getItem("token");
    if (tokenStorage) {
      localStorage.removeItem("token");
      localStorage.removeItem("id");
    }

    const token = response.data.access_token;
    const id = response.data.user.id;

    return { token, id };
  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.error("Google login error:", error);
      throw new Error(error.response?.data?.message || "Google login failed.");
    }
  }
}

/**
 * Initiates the Google OAuth login flow by requesting the redirect URL from the backend.
 * Redirects the browser to the Google consent screen.
 *
 * @returns {Promise<string>} - The redirect URL from the backend.
 * @throws {Error} - If the redirect request fails.
 */
export async function google_redirect_login() {
  try {
    const response = await axios.get("/auth/google/redirect?type=login");
    const url = response.data.url;
    window.location.href = url;
    return url;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.error("Google redirect error:", error);
      throw new Error(
        error.response?.data?.message || "Google redirect failed."
      );
    }
  }
}
