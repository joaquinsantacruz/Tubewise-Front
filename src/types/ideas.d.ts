export interface IdeasType {
  title: string;
  priority_id: number;
  summary: string;
  state_id: number;
  channel_id: number;
  categories: string[];
}

export interface IdeasCard {
  title: string;
  priority_id: number;
  id: number;
}

export interface IdeasCreateResponse {
  title: string;
  priority_id: number;
  summary: string;
  state_id: number;
  channel_id: number;
  user_id: number;
  categories: string[];
  id: number;
  created_at: string;
  updated_at: string;
}
