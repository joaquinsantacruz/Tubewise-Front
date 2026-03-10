import type { User } from "./user";

interface LoginResponse {
  token_type: string;
  access_token: string;
  refresh_token: string;
  user: User;
}
