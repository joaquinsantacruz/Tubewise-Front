import { jwtDecode } from "jwt-decode";

interface JWTDecoded {
  exp: number;
  [key: string]: any;
}

export const is_token_valid = (): boolean => {
  const token = localStorage.getItem("token");
  if (!token) return false;

  try {
    const decoded = jwtDecode<JWTDecoded>(token);
    const currentTime = Math.floor(Date.now() / 1000);
    return decoded.exp > currentTime;
  } catch {
    return false;
  }
};
