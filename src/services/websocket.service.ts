// websocket.service.ts
import { jwtDecode } from "jwt-decode";

interface JWTDecoded {
  exp: number;
  sub: string;
  [key: string]: any;
}

interface WebSocketMessage {
  action: string;
  chat_type?: string;
  thread_id?: number;
  content?: string;
  thread_type?: "group" | "project" | "task";
  read_until_message_id?: number;
  token?: string;
}

class WebSocketService {
  private ws: WebSocket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 3; // Reduced from 5 to 3
  private reconnectDelay = 2000; // Increased from 1000 to 2000ms
  private isAuthenticated = false;
  private messageQueue: WebSocketMessage[] = [];
  private workspaceId: number | null = null;
  private isReconnecting = false; // Prevent multiple simultaneous reconnection attempts
  private connectionTimeout: NodeJS.Timeout | null = null;

  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  connect(workspaceId: number): Promise<void> {
    // Prevent multiple simultaneous connection attempts
    if (this.isReconnecting || this.ws?.readyState === WebSocket.CONNECTING) {
      return Promise.resolve();
    }

    this.workspaceId = workspaceId;
    this.isReconnecting = true;

    // Get token from localStorage
    const token = localStorage.getItem("token");
    if (!token) {
      this.isReconnecting = false;
      return Promise.reject(
        new Error("No token available for WebSocket authentication")
      );
    }

    // Validate token before connecting
    try {
      const decoded: JWTDecoded = jwtDecode(token);
      const currentTime = Math.floor(Date.now() / 1000);

      if (decoded.exp < currentTime) {
        this.isReconnecting = false;
        return Promise.reject(
          new Error("Token expired for WebSocket authentication")
        );
      }
    } catch (error) {
      this.isReconnecting = false;
      return Promise.reject(
        new Error("Invalid token for WebSocket authentication")
      );
    }

    // Include token in URL as expected by backend
    const url = `${this.baseUrl}/ws/workspaces/${workspaceId}/chat?token=${token}`;

    return new Promise((resolve, reject) => {
      try {
        // Clear any existing connection
        if (this.ws) {
          this.ws.close(1000, "Reconnecting");
          this.ws = null;
        }

        this.ws = new WebSocket(url);

        this.ws.onopen = () => {
          this.isAuthenticated = true;
          this.isReconnecting = false;
          this.reconnectAttempts = 0;

          // Clear connection timeout
          if (this.connectionTimeout) {
            clearTimeout(this.connectionTimeout);
            this.connectionTimeout = null;
          }

          // Process queued messages
          this.processMessageQueue();

          // Emit connection event
          const connectEvent = new CustomEvent("websocket:connected", {
            detail: { workspaceId },
          });
          window.dispatchEvent(connectEvent);

          resolve();
        };

        this.ws.onmessage = (event) => {
          const message = JSON.parse(event.data);
          this.handleMessage(message);
        };

        this.ws.onclose = (event) => {
          this.isAuthenticated = false;
          this.isReconnecting = false;

          // Clear connection timeout
          if (this.connectionTimeout) {
            clearTimeout(this.connectionTimeout);
            this.connectionTimeout = null;
          }

          // Don't retry on specific error codes that indicate backend issues
          if (
            event.code === 1006 ||
            event.code === 1011 ||
            event.code === 1012
          ) {
            console.error(
              "WebSocket closed due to backend error. Not retrying."
            );
            this.reconnectAttempts = this.maxReconnectAttempts; // Stop retrying
            return;
          }

          // Only attempt reconnection if we haven't reached max attempts
          if (this.reconnectAttempts < this.maxReconnectAttempts) {
            this.handleReconnect();
          } else {
            console.error(
              "Max reconnection attempts reached. Stopping reconnection attempts."
            );
            // Emit disconnection event
            const disconnectEvent = new CustomEvent("websocket:disconnected", {
              detail: { reason: "Max reconnection attempts reached" },
            });
            window.dispatchEvent(disconnectEvent);
          }
        };

        this.ws.onerror = (error) => {
          console.error("WebSocket error:", error);
          this.isReconnecting = false;

          // Clear connection timeout
          if (this.connectionTimeout) {
            clearTimeout(this.connectionTimeout);
            this.connectionTimeout = null;
          }

          // Don't retry on connection errors
          this.reconnectAttempts = this.maxReconnectAttempts; // Force stop retrying
          reject(error);
        };

        // Set a timeout for connection
        this.connectionTimeout = setTimeout(() => {
          if (!this.isAuthenticated) {
            console.error("Connection timeout");
            this.isReconnecting = false;
            this.reconnectAttempts = this.maxReconnectAttempts; // Force stop retrying
            reject(new Error("Connection timeout"));
          }
        }, 10000); // Increased timeout to 10 seconds
      } catch (error) {
        this.isReconnecting = false;
        reject(error);
      }
    });
  }

  private handleMessage(message: any): void {
    switch (message.type) {
      case "subscribed":
        // Emit custom event for subscription success
        const subscribeEvent = new CustomEvent("websocket:subscribed", {
          detail: message,
        });
        window.dispatchEvent(subscribeEvent);
        break;

      case "unsubscribed":
        // Emit custom event for unsubscription success
        const unsubscribeEvent = new CustomEvent("websocket:unsubscribed", {
          detail: message,
        });
        window.dispatchEvent(unsubscribeEvent);
        break;

      case "message":
        // Handle incoming chat messages
        this.handleChatMessage(message);
        break;

      case "typing":
        // Handle typing indicators
        this.handleTypingIndicator(message);
        break;

      case "unread_counts":
        // Handle unread counts response
        this.handleUnreadCounts(message);
        break;

      case "thread_unread_count":
        // Handle specific thread unread count
        this.handleThreadUnreadCount(message);
        break;

      case "mark_read":
        // Handle mark as read response
        this.handleMarkRead(message);
        break;

      case "unread_count_update":
        // Handle real-time unread count updates
        this.handleUnreadCountUpdate(message);
        break;

      case "unread_count_broadcast":
        // Handle broadcast unread count updates (sent to all users)
        this.handleUnreadCountBroadcast(message);
        break;

      case "error":
        // Emit custom event for errors
        const errorEvent = new CustomEvent("websocket:error", {
          detail: message,
        });
        window.dispatchEvent(errorEvent);
        break;

      case "ping":
        break;

      case "pong":
        break;

      case "notification":
        // Emit custom event for notifications
        const notificationEvent = new CustomEvent("websocket:notification", {
          detail: message,
        });
        window.dispatchEvent(notificationEvent);
        break;

      default:
        // Handle other message types
        this.handleCustomMessage(message);
        break;
    }
  }

  private handleChatMessage(message: any): void {
    // Emit custom event for chat messages
    const event = new CustomEvent("websocket:chat_message", {
      detail: message,
    });
    window.dispatchEvent(event);
  }

  private handleTypingIndicator(message: any): void {
    // Emit custom event for typing indicators
    const event = new CustomEvent("websocket:typing", {
      detail: message,
    });
    window.dispatchEvent(event);
  }

  private handleCustomMessage(message: any): void {
    // Emit custom event for other messages
    const event = new CustomEvent("websocket:message", {
      detail: message,
    });
    window.dispatchEvent(event);
  }

  private handleUnreadCounts(message: any): void {
    // Emit custom event for unread counts
    const event = new CustomEvent("websocket:unread_counts", {
      detail: message,
    });
    window.dispatchEvent(event);
  }

  private handleThreadUnreadCount(message: any): void {
    // Emit custom event for thread unread count
    const event = new CustomEvent("websocket:thread_unread_count", {
      detail: message,
    });
    window.dispatchEvent(event);
  }

  private handleMarkRead(message: any): void {
    // Emit custom event for mark read response
    const event = new CustomEvent("websocket:mark_read", {
      detail: message,
    });
    window.dispatchEvent(event);
  }

  private handleUnreadCountUpdate(message: any): void {
    // Emit custom event for unread count updates
    const event = new CustomEvent("websocket:unread_count_update", {
      detail: message,
    });
    window.dispatchEvent(event);
  }

  private handleUnreadCountBroadcast(message: any): void {
    // Emit custom event for broadcast unread count updates
    const event = new CustomEvent("websocket:unread_count_broadcast", {
      detail: message,
    });
    window.dispatchEvent(event);
  }

  private processMessageQueue(): void {
    while (this.messageQueue.length > 0) {
      const message = this.messageQueue.shift();
      if (message) {
        this.send(message);
      }
    }
  }

  send(message: WebSocketMessage): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      console.warn("WebSocket not connected, queuing message");
      this.messageQueue.push(message);
      return;
    }

    this.ws.send(JSON.stringify(message));
  }

  subscribeToChat(chatType: string, threadId: number): void {
    this.send({
      action: "subscribe",
      chat_type: chatType,
      thread_id: threadId,
    });
  }

  unsubscribeFromChat(chatType: string, threadId: number): void {
    this.send({
      action: "unsubscribe",
      chat_type: chatType,
      thread_id: threadId,
    });
  }

  sendMessage(chatType: string, threadId: number, content: string): void {
    this.send({
      action: "message",
      chat_type: chatType,
      thread_id: threadId,
      content: content,
    });
  }

  // Helper methods for different chat types
  sendGroupMessage(groupId: number, content: string): void {
    this.sendMessage("group", groupId, content);
  }

  sendProjectMessage(threadId: number, content: string): void {
    this.sendMessage("project", threadId, content);
  }

  sendTaskMessage(threadId: number, content: string): void {
    this.sendMessage("task", threadId, content);
  }

  // Subscribe to different chat types
  subscribeToGroup(groupId: number): void {
    this.subscribeToChat("group", groupId);
  }

  subscribeToProject(threadId: number): void {
    this.subscribeToChat("project", threadId);
  }

  subscribeToTask(threadId: number): void {
    this.subscribeToChat("task", threadId);
  }

  // Unsubscribe from different chat types
  unsubscribeFromGroup(groupId: number): void {
    this.unsubscribeFromChat("group", groupId);
  }

  unsubscribeFromProject(threadId: number): void {
    this.unsubscribeFromChat("project", threadId);
  }

  unsubscribeFromTask(threadId: number): void {
    this.unsubscribeFromChat("task", threadId);
  }

  sendTypingIndicator(chatType: string, threadId: number): void {
    this.send({
      action: "typing",
      chat_type: chatType,
      thread_id: threadId,
    });
  }

  // Unread count methods
  getUnreadCounts(): void {
    this.send({
      action: "get_unread_counts",
    });
  }

  getThreadUnreadCount(
    threadType: "group" | "project" | "task",
    threadId: number
  ): void {
    this.send({
      action: "get_thread_unread_count",
      thread_type: threadType,
      thread_id: threadId,
    });
  }

  markThreadAsRead(
    threadType: "group" | "project" | "task",
    threadId: number,
    readUntilMessageId?: number
  ): void {
    this.send({
      action: "mark_thread_read",
      thread_type: threadType,
      thread_id: threadId,
      read_until_message_id: readUntilMessageId,
    });
  }

  private handleReconnect(): void {
    // Only retry if we haven't reached max attempts and have a workspace
    if (
      this.reconnectAttempts < this.maxReconnectAttempts &&
      this.workspaceId &&
      !this.isReconnecting
    ) {
      this.reconnectAttempts++;

      // Use exponential backoff
      const delay =
        this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1);

      setTimeout(() => {
        this.connect(this.workspaceId!).catch((error) => {
          console.error("Reconnection failed:", error);
          // Stop retrying on any error
          this.reconnectAttempts = this.maxReconnectAttempts;
          this.isAuthenticated = false;
          console.error("Stopping reconnection attempts due to error.");

          // Emit disconnection event
          const disconnectEvent = new CustomEvent("websocket:disconnected", {
            detail: { reason: "Reconnection failed" },
          });
          window.dispatchEvent(disconnectEvent);
        });
      }, delay);
    } else {
      console.error(
        "Max reconnection attempts reached or workspace not available. Stopping reconnection attempts."
      );
      this.isAuthenticated = false;
    }
  }

  disconnect(): void {
    // Clear connection timeout
    if (this.connectionTimeout) {
      clearTimeout(this.connectionTimeout);
      this.connectionTimeout = null;
    }

    if (this.ws) {
      this.ws.close(1000, "Client disconnecting");
      this.ws = null;
    }
    this.isAuthenticated = false;
    this.isReconnecting = false;
    this.messageQueue = [];
    this.workspaceId = null;
    this.reconnectAttempts = 0; // Reset retry counter on manual disconnect
  }

  resetReconnectAttempts(): void {
    this.reconnectAttempts = 0;
  }

  isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN && this.isAuthenticated;
  }
}

// Export singleton instance
export const websocketService = new WebSocketService(
  import.meta.env.VITE_API_URL || "ws://localhost:8000"
);

export default WebSocketService;
