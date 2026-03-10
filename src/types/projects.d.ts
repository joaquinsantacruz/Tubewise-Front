export interface Project {
  publish_date: string | null | undefined;
  id: number;
  idea_id: number;
  creator_name: string;
  idea_title: string;
  channel_id: number;
  created_by: number;
  status_id: number;
  freelance: boolean;
  priority_id: number;
  status_name: string;
  actions: string;
  created_at: string;
  uncompleted_tasks: number;
  total_tasks: number;
  completed_tasks: number;
}
import type { User } from "./user";

export interface Task {
  id: number;
  project_id: number;
  template_task_id: number;
  is_from_template: boolean;
  name: string;
  instruction?: string;
  assignee_id: number;
  deadline: string;
  priority_id: number;
  status_id: number;
  created_by: number;
  created_at: string;
  user?: User;
}

export interface TemplateTask {
  id: number;
  name: string;
  template_id: number;
  default_collaborator_id?: number | null;
  auto_assign: boolean;
  order: number;
}