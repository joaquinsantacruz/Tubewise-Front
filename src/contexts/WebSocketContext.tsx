import React, { createContext, useContext } from 'react';
import type { ReactNode } from 'react';
import { useWebSocket } from '../hooks/useWebSocket';
import { websocketService } from '../services/websocket.service';

interface WebSocketContextType {
  isConnected: boolean;
  isConnecting: boolean;
  connectionState: {
    state: 'connected' | 'connecting' | 'disconnected';
    subscriptions: string[];
    lastHeartbeat: number;
  };
  connect: () => Promise<void>;
  disconnect: () => void;
  resetReconnectAttempts: () => void;
  manualReconnect: () => Promise<void>;
  sendMessage: (message: any) => void;
  sendChatMessage: (content: string, channelId?: number) => void;
  subscribeToChat: (chatType: string, threadId: number) => void;
  unsubscribeFromChat: (chatType: string, threadId: number) => void;
  // Group chat methods
  sendGroupMessage: (groupId: number, content: string) => void;
  subscribeToGroup: (groupId: number) => void;
  unsubscribeFromGroup: (groupId: number) => void;

  // Project chat methods
  sendProjectMessage: (threadId: number, content: string) => void;
  subscribeToProject: (threadId: number) => void;
  unsubscribeFromProject: (threadId: number) => void;
  // Task chat methods
  sendTaskMessage: (threadId: number, content: string) => void;
  subscribeToTask: (threadId: number) => void;
  unsubscribeFromTask: (threadId: number) => void;
  // Unread count methods
  getUnreadCounts: () => void;
  getThreadUnreadCount: (threadType: 'group' | 'project' | 'task', threadId: number) => void;
  markThreadAsRead: (threadType: 'group' | 'project' | 'task', threadId: number, readUntilMessageId?: number) => void;
}

const WebSocketContext = createContext<WebSocketContextType | undefined>(undefined);

interface WebSocketProviderProps {
  children: ReactNode;
}

export const WebSocketProvider: React.FC<WebSocketProviderProps> = ({ children }) => {
  const websocket = useWebSocket({
    autoConnect: true,
    onConnect: () => {
      // WebSocket connected globally
    },
    onDisconnect: () => {
      // WebSocket disconnected globally
    },
    onError: (error) => {
      console.error('WebSocket error:', error);
    },
    onChatMessage: () => {
      // Received chat message
    },
    onSubscribed: () => {
      // Subscribed to chat
    },
    onUnsubscribed: () => {
      // Unsubscribed from chat
    }
  });

  const contextValue: WebSocketContextType = {
    ...websocket,
    isConnected: websocket.connectionState.state === 'connected',
    isConnecting: websocket.connectionState.state === 'connecting',
    subscribeToChat: websocketService.subscribeToChat.bind(websocketService),
    unsubscribeFromChat: websocketService.unsubscribeFromChat.bind(websocketService),
    // Group chat methods
    sendGroupMessage: websocketService.sendGroupMessage.bind(websocketService),
    subscribeToGroup: websocketService.subscribeToGroup.bind(websocketService),
    unsubscribeFromGroup: websocketService.unsubscribeFromGroup.bind(websocketService),

    // Project chat methods
    sendProjectMessage: websocketService.sendProjectMessage.bind(websocketService),
    subscribeToProject: websocketService.subscribeToProject.bind(websocketService),
    unsubscribeFromProject: websocketService.unsubscribeFromProject.bind(websocketService),
    // Task chat methods
    sendTaskMessage: websocketService.sendTaskMessage.bind(websocketService),
    subscribeToTask: websocketService.subscribeToTask.bind(websocketService),
    unsubscribeFromTask: websocketService.unsubscribeFromTask.bind(websocketService),
    // Unread count methods
    getUnreadCounts: websocketService.getUnreadCounts.bind(websocketService),
    getThreadUnreadCount: websocketService.getThreadUnreadCount.bind(websocketService),
    markThreadAsRead: websocketService.markThreadAsRead.bind(websocketService)
  };

  return (
    <WebSocketContext.Provider value={contextValue}>
      {children}
    </WebSocketContext.Provider>
  );
};

export const useWebSocketContext = () => {
  const context = useContext(WebSocketContext);
  if (context === undefined) {
    throw new Error('useWebSocketContext must be used within a WebSocketProvider');
  }
  return context;
}; 