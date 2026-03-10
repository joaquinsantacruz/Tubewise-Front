import axios from "axios";

const access_token = localStorage.getItem("token");

export const rawAxios = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
    Authorization: `Bearer ${access_token}`,
  },
});

export const rawExternalAxios = axios.create();