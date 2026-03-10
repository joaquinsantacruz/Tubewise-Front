// axios.init.service.ts
import axios from "axios";
import { jwtDecode } from "jwt-decode";
import { updateSessionToken } from "../contexts/SessionContext";
import { verify_token } from "./auth.service";

interface JWTDecoded {
  exp: number;
  sub: string;
  [key: string]: any;
}
const PUBLIC_ENDPOINTS = [
  "/auth/register",
  "/auth/login",
  "/auth/google/redirect",
  "/auth/callback/google",
  "/auth/forgot-password",
  "/auth/reset-password",
  "/auth/refresh-token",
  "/auth/verify-token",
];
axios.defaults.headers.common["X-Requested-With"] = "XMLHttpRequest";

axios.interceptors.request.use(async (config) => {
  if (PUBLIC_ENDPOINTS.some((endpoint) => config.url?.includes(endpoint))) {
    return config;
  }

  let token = localStorage.getItem("token");
  let refresh_token = localStorage.getItem("refresh_token");
  let user = localStorage.getItem("user");

  if (refresh_token) {
    const decode: JWTDecoded = jwtDecode(refresh_token);
    const currentTime = Math.floor(Date.now() / 1000);
    const timeLeft = decode.exp - currentTime;

    if (timeLeft < 0) {
      localStorage.clear();
      window.location.replace("/");
      return Promise.reject(new Error("Session expired"));
    }
  }

  if (token) {
    let shouldSetHeader = true;

    try {
      const decode: JWTDecoded = jwtDecode(token);
      const currentTime = Math.floor(Date.now() / 1000);
      const timeLeft = decode.exp - currentTime;

      if (user) {
        const parsedUser = JSON.parse(user);
        if (parsedUser.email !== decode.sub) {
          localStorage.clear();
          shouldSetHeader = false;
          return Promise.reject(new Error("Session expired"));
        }
      }

      if (timeLeft <= 600) {
        try {
          const data = await verify_token();
          if (data?.access_token) {
            token = data.access_token;
            if (token) {
              localStorage.setItem("token", token);
              updateSessionToken(token);
            }
          } else {
            throw new Error("No access token in response");
          }
        } catch (error) {
          localStorage.clear();
          shouldSetHeader = false;
          return Promise.reject(new Error("Session expired"));
        }
      }
    } catch (error) {
      localStorage.clear();
      shouldSetHeader = false;
    }

    if (shouldSetHeader && token) {
      config.headers["Authorization"] = `Bearer ${token}`;
    }
  } else {
    return Promise.reject(new Error("Session expired"));
  }

  if (!config.headers["Content-Type"] && !(config.data instanceof FormData)) {
    config.headers["Content-Type"] = "application/json";
    config.headers["Accept"] = "application/json";
  }

  return config;
});

axios.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.clear();
    }
    return Promise.reject(error);
  }
);

axios.defaults.baseURL = import.meta.env.VITE_API_URL;

export default axios;
