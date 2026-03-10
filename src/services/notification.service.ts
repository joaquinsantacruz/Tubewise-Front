import axios from './axios.init.service';
import type { Notification } from '../contexts/NotificationContext';

// Response types for notifications
export interface NotificationListResponse {
  notifications: Notification[];
  total: number;
  unread_count: number;
}

export interface MarkReadRequest {
  notification_ids: number[];
}

export interface MarkReadResponse {
  updated_count: number;
  unread_count: number;
}

// Get notifications with pagination and filtering
export async function getNotifications(
  page: number = 1, 
  limit: number = 50, 
  unread_only: boolean = false
): Promise<NotificationListResponse> {
  const params = {
    page,
    limit,
    ...(unread_only && { unread_only: true })
  };
  
  const res = await axios.get('/notifications', { params });
  return res.data;
}

// Mark a single notification as read
export async function markAsRead(id: number): Promise<void> {
  await axios.post(`/notifications/${id}/read`);
}

// Mark multiple notifications as read
export async function markMultipleAsRead(notificationIds: number[]): Promise<MarkReadResponse> {
  const res = await axios.post('/notifications/mark-read', {
    notification_ids: notificationIds
  });
  return res.data;
}

// Mark all notifications as read
export async function markAllAsRead(): Promise<MarkReadResponse> {
  const res = await axios.post('/notifications/mark-all-read');
  return res.data;
}

// Delete a notification
export async function deleteNotification(id: number): Promise<void> {
  await axios.delete(`/notifications/${id}`);
}

// Get unread count only
export async function getUnreadCount(): Promise<number> {
  const res = await axios.get('/notifications/unread-count');
  return res.data.unread_count;
}

// Create a notification (for testing purposes)
export async function createNotification(data: {
  type: string;
  object_type: string;
  object_id: number;
  user_id?: number;
  channel_id?: number;
  is_broadcast?: boolean;
  actor_id?: number;
  data?: any;
}): Promise<Notification> {
  const res = await axios.post('/notifications', data);
  return res.data;
} 