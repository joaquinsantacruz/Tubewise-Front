import { useState, useEffect, useCallback } from 'react';
import { useWebSocket } from './useWebSocket';
import * as chatService from '../services/chat.service';
import type { 
  UnreadCountsResponse, 
  UnreadCountItem,
} from '../types/chat';

export const useUnreadCounts = (authToken: string) => {
  const [unreadCounts, setUnreadCounts] = useState<UnreadCountsResponse>({
    group_chats: [],
    project_threads: [],
    task_threads: [],
    total_unread: 0
  });
  
  const { connectionState, sendMessage } = useWebSocket({
    onUnreadCounts: (message) => {
      setUnreadCounts(message);
    },
    onUnreadCountUpdate: (message) => {
      // Update specific thread count
      setUnreadCounts(prev => {
        const threadKey = `${message.thread_type}_threads` as keyof UnreadCountsResponse;
        const threadArray = prev[threadKey] as UnreadCountItem[];
        const updatedThreads = threadArray.map((thread: UnreadCountItem) => 
          thread.thread_id === message.thread_id 
            ? { ...thread, unread_count: message.unread_count, is_read: message.is_read }
            : thread
        );
        
        const oldCount = threadArray.find((t: UnreadCountItem) => t.thread_id === message.thread_id)?.unread_count || 0;
        const countDifference = message.unread_count - oldCount;
        
        return {
          ...prev,
          [threadKey]: updatedThreads,
          total_unread: prev.total_unread + countDifference
        };
      });
    }
  });

  // Get initial unread counts via REST API
  const fetchUnreadCounts = useCallback(async () => {
    try {
      const data = await chatService.getUnreadCounts();
      setUnreadCounts(data);
    } catch (error) {
      console.error('Failed to fetch unread counts:', error);
    }
  }, []);

  // Subscribe to real-time updates
  useEffect(() => {
    if (connectionState.state === 'connected') {
      // Get initial counts via WebSocket
      sendMessage({ action: "get_unread_counts" });
    }
  }, [connectionState.state, sendMessage]);

  // Mark thread as read
  const markAsRead = useCallback(async (threadType: string, threadId: number) => {
    try {
      // Update via REST API
      await chatService.markThreadAsRead(threadType as 'group' | 'project' | 'task', threadId);

      // Also send via WebSocket for real-time update
      if (connectionState.state === 'connected') {
        sendMessage({
          action: "mark_read",
          thread_type: threadType,
          thread_id: threadId
        });
      }
    } catch (error) {
      console.error('Failed to mark as read:', error);
    }
  }, [connectionState.state, sendMessage]);

  // Mark all threads as read
  const markAllAsRead = useCallback(async () => {
    try {
      const response = await fetch('/chat/mark-all-read', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      });
      const data = await response.json();
      setUnreadCounts(data);
    } catch (error) {
      console.error('Failed to mark all as read:', error);
    }
  }, [authToken]);

  return {
    unreadCounts,
    markAsRead,
    markAllAsRead,
    fetchUnreadCounts,
    connectionState
  };
}; 