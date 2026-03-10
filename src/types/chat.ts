export type UnreadCounts = {
  [threadKey: string]: number; // e.g. "group:123": 2, "project:789": 3
};

export type ThreadKey = `${'group' | 'project'}:${number}`;

export type LastReadTimestamps = {
  [threadKey: string]: string; // ISO timestamp
};

// New types for unread counts API
export interface UnreadCountItem {
  thread_id: number;
  thread_type: 'group' | 'project' | 'task';
  unread_count: number;
  last_read_at: string;
  is_read: boolean;
}

export interface UnreadCountsResponse {
  group_chats: UnreadCountItem[];
  project_threads: UnreadCountItem[];
  task_threads: UnreadCountItem[];
  total_unread: number;
}

export interface ThreadUnreadCountResponse {
  thread_id: number;
  thread_type: 'group' | 'project' | 'task';
  unread_count: number;
  last_read_at: string;
  is_read: boolean;
}

export interface MarkReadRequest {
  read_until_message_id?: number;
}

export interface MarkReadResponse {
  thread_id: number;
  thread_type: 'group' | 'project' | 'task';
  unread_count: number;
  last_read_at: string;
}

// WebSocket unread count types
export interface WebSocketUnreadCountsMessage {
  type: 'unread_counts';
  group_chats: UnreadCountItem[];
  project_threads: UnreadCountItem[];
  task_threads: UnreadCountItem[];
  total_unread: number;
}

export interface WebSocketThreadUnreadCountMessage {
  type: 'thread_unread_count';
  thread_type: 'group' | 'project' | 'task';
  thread_id: number;
  unread_count: number;
  last_read_at: string;
  is_read: boolean;
}

export interface WebSocketMarkReadMessage {
  type: 'mark_read';
  thread_type: 'group' | 'project' | 'task';
  thread_id: number;
  unread_count: number;
  last_read_at: string;
  is_read: boolean;
}

export interface WebSocketUnreadCountUpdateMessage {
  type: 'unread_count_update';
  thread_type: 'group' | 'project' | 'task';
  thread_id: number;
  unread_count: number;
  user_id: number;
  is_read: boolean;
  last_read_at: string;
} 