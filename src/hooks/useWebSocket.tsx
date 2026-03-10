import { useState, useEffect, useRef, useCallback } from 'react';
import { websocketService } from '../services/websocket.service';
import { useChannel } from '../contexts/ChannelContext';

interface ConnectionState {
  state: 'connected' | 'connecting' | 'disconnected';
  subscriptions: string[];
  lastHeartbeat: number;
}

interface UseWebSocketOptions {
  autoConnect?: boolean;
  onMessage?: (message: any) => void;
  onConnect?: () => void;
  onDisconnect?: () => void;
  onError?: (error: any) => void;
  onChatMessage?: (message: any) => void;
  onSubscribed?: (message: any) => void;
  onUnsubscribed?: (message: any) => void;
  onUnreadCounts?: (message: any) => void;
  onUnreadCountUpdate?: (message: any) => void;
  onMarkRead?: (message: any) => void;
}

export const useWebSocket = (options: UseWebSocketOptions = {}) => {
  const {
    autoConnect = true,
    onMessage,
    onConnect,
    onDisconnect,
    onError,
    onChatMessage,
    onSubscribed,
    onUnsubscribed,
    onUnreadCounts,
    onUnreadCountUpdate,
    onMarkRead
  } = options;

  const { workspaceSelected, isInitialized } = useChannel();
  const [connectionState, setConnectionState] = useState<ConnectionState>({
    state: 'disconnected',
    subscriptions: [],
    lastHeartbeat: 0
  });
  
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | undefined>(undefined);
  const heartbeatIntervalRef = useRef<NodeJS.Timeout | undefined>(undefined);
  const connectionAttemptsRef = useRef(0);
  const maxConnectionAttempts = 3;
  const messageHandlerRef = useRef(onMessage);
  const connectHandlerRef = useRef(onConnect);
  const disconnectHandlerRef = useRef(onDisconnect);
  const errorHandlerRef = useRef(onError);
  const chatMessageHandlerRef = useRef(onChatMessage);
  const subscribedHandlerRef = useRef(onSubscribed);
  const unsubscribedHandlerRef = useRef(onUnsubscribed);
  const unreadCountsHandlerRef = useRef(onUnreadCounts);
  const unreadCountUpdateHandlerRef = useRef(onUnreadCountUpdate);
  const markReadHandlerRef = useRef(onMarkRead);

  // Update refs when callbacks change
  useEffect(() => {
    messageHandlerRef.current = onMessage;
    connectHandlerRef.current = onConnect;
    disconnectHandlerRef.current = onDisconnect;
    errorHandlerRef.current = onError;
    chatMessageHandlerRef.current = onChatMessage;
    subscribedHandlerRef.current = onSubscribed;
    unsubscribedHandlerRef.current = onUnsubscribed;
    unreadCountsHandlerRef.current = onUnreadCounts;
    unreadCountUpdateHandlerRef.current = onUnreadCountUpdate;
    markReadHandlerRef.current = onMarkRead;
  }, [onMessage, onConnect, onDisconnect, onError, onChatMessage, onSubscribed, onUnsubscribed, onUnreadCounts, onUnreadCountUpdate, onMarkRead]);

  const connect = useCallback(async () => {
    // Prevent multiple connection attempts
    if (connectionState.state === 'connecting' || connectionState.state === 'connected' || !workspaceSelected || !isInitialized) {
      return;
    }

    // Check connection attempts limit
    if (connectionAttemptsRef.current >= maxConnectionAttempts) {
      return;
    }

    connectionAttemptsRef.current++;

    setConnectionState(prev => ({ ...prev, state: 'connecting' }));
    
    try {
      await websocketService.connect(workspaceSelected);
      setConnectionState(prev => ({ ...prev, state: 'connected' }));
      connectionAttemptsRef.current = 0; // Reset on successful connection
      
      // Send authentication
      const token = localStorage.getItem("token");
      if (token) {
        websocketService.send({
          action: "authenticate",
          token: token
        });
      }

      // Get connection status
      websocketService.send({
        action: "get_connection_status"
      });

      // Start heartbeat
      heartbeatIntervalRef.current = setInterval(() => {
        if (websocketService.isConnected()) {
          websocketService.send({ action: "ping" });
        }
      }, 30000); // 30 seconds

      connectHandlerRef.current?.();
    } catch (error) {
      console.error('Failed to connect WebSocket:', error);
      setConnectionState(prev => ({ ...prev, state: 'disconnected' }));
      errorHandlerRef.current?.(error);
      
      // Don't automatically retry on connection errors
      // Let the user manually reconnect or wait for the next workspace change
    }
  }, [workspaceSelected, isInitialized]); // Removed connectionState.state from dependencies

  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }
    if (heartbeatIntervalRef.current) {
      clearInterval(heartbeatIntervalRef.current);
    }
    websocketService.disconnect();
    setConnectionState(prev => ({ ...prev, state: 'disconnected' }));
    disconnectHandlerRef.current?.();
  }, []);

  const resetReconnectAttempts = useCallback(() => {
    websocketService.resetReconnectAttempts();
  }, []);

  const sendMessage = useCallback((message: any) => {
    if (connectionState.state !== 'connected') {
      console.warn('WebSocket not connected, message not sent');
      return;
    }
    websocketService.send(message);
  }, [connectionState.state]);

  const sendChatMessage = useCallback((content: string, channelId?: number) => {
    if (connectionState.state !== 'connected') {
      console.warn('WebSocket not connected, chat message not sent');
      return;
    }
    websocketService.sendMessage('channel', channelId || 0, content);
  }, [connectionState.state]);

  // Listen for WebSocket events
  useEffect(() => {
    const handleChatMessage = (event: CustomEvent) => {
      chatMessageHandlerRef.current?.(event.detail);
    };

    const handleSubscribed = (event: CustomEvent) => {
      subscribedHandlerRef.current?.(event.detail);
      // Update subscription state
      setConnectionState(prev => ({
        ...prev,
        subscriptions: [...prev.subscriptions, `${event.detail.chat_type}:${event.detail.thread_id}`]
      }));
    };

    const handleUnsubscribed = (event: CustomEvent) => {
      unsubscribedHandlerRef.current?.(event.detail);
      // Update subscription state
      setConnectionState(prev => ({
        ...prev,
        subscriptions: prev.subscriptions.filter(sub => 
          sub !== `${event.detail.chat_type}:${event.detail.thread_id}`
        )
      }));
    };

    const handleMessage = (event: CustomEvent) => {
      messageHandlerRef.current?.(event.detail);
    };

    const handleUnreadCounts = (event: CustomEvent) => {
      unreadCountsHandlerRef.current?.(event.detail);
    };

    const handleUnreadCountUpdate = (event: CustomEvent) => {
      unreadCountUpdateHandlerRef.current?.(event.detail);
    };

    const handleMarkRead = (event: CustomEvent) => {
      markReadHandlerRef.current?.(event.detail);
    };

    const handleConnectionStatus = (event: CustomEvent) => {
      const data = event.detail;
      setConnectionState(prev => ({
        ...prev,
        subscriptions: data.subscriptions || [],
        lastHeartbeat: Date.now()
      }));
    };

    const handleResubscribed = (event: CustomEvent) => {
      const data = event.detail;
      setConnectionState(prev => ({
        ...prev,
        subscriptions: data.subscriptions || []
      }));
    };

    const handleSubscriptionStatus = (event: CustomEvent) => {
      const data = event.detail;
      setConnectionState(prev => ({
        ...prev,
        subscriptions: data.subscriptions || [],
        lastHeartbeat: Date.now()
      }));
    };

    window.addEventListener('websocket:chat_message', handleChatMessage as EventListener);
    window.addEventListener('websocket:subscribed', handleSubscribed as EventListener);
    window.addEventListener('websocket:unsubscribed', handleUnsubscribed as EventListener);
    window.addEventListener('websocket:message', handleMessage as EventListener);
    window.addEventListener('websocket:unread_counts', handleUnreadCounts as EventListener);
    window.addEventListener('websocket:unread_count_update', handleUnreadCountUpdate as EventListener);
    window.addEventListener('websocket:mark_read', handleMarkRead as EventListener);
    window.addEventListener('websocket:connection_status', handleConnectionStatus as EventListener);
    window.addEventListener('websocket:resubscribed', handleResubscribed as EventListener);
    window.addEventListener('websocket:subscription_status', handleSubscriptionStatus as EventListener);

    return () => {
      window.removeEventListener('websocket:chat_message', handleChatMessage as EventListener);
      window.removeEventListener('websocket:subscribed', handleSubscribed as EventListener);
      window.removeEventListener('websocket:unsubscribed', handleUnsubscribed as EventListener);
      window.removeEventListener('websocket:message', handleMessage as EventListener);
      window.removeEventListener('websocket:unread_counts', handleUnreadCounts as EventListener);
      window.removeEventListener('websocket:unread_count_update', handleUnreadCountUpdate as EventListener);
      window.removeEventListener('websocket:mark_read', handleMarkRead as EventListener);
      window.removeEventListener('websocket:connection_status', handleConnectionStatus as EventListener);
      window.removeEventListener('websocket:resubscribed', handleResubscribed as EventListener);
      window.removeEventListener('websocket:subscription_status', handleSubscriptionStatus as EventListener);
    };
  }, []);

  // Auto-connect when workspace changes (disabled temporarily to prevent infinite loops)
  useEffect(() => {
    // Only connect if we haven't reached max attempts
    if (autoConnect && workspaceSelected && isInitialized && connectionAttemptsRef.current < maxConnectionAttempts) {
      connect();
    }

    return () => {
      disconnect();
    };
  }, [autoConnect, workspaceSelected, isInitialized]); // Removed connect and disconnect from dependencies

  // Check connection status periodically (but don't trigger reconnections)
  useEffect(() => {
    const interval = setInterval(() => {
      const connected = websocketService.isConnected();
      if (connected && connectionState.state !== 'connected') {
        setConnectionState(prev => ({ ...prev, state: 'connected' }));
      } else if (!connected && connectionState.state !== 'disconnected') {
        setConnectionState(prev => ({ ...prev, state: 'disconnected' }));
      }
    }, 5000); // Increased interval to 5 seconds to reduce frequency

    return () => clearInterval(interval);
  }, [connectionState.state]);

  const manualReconnect = useCallback(async () => {
    websocketService.resetReconnectAttempts();
    connectionAttemptsRef.current = 0; // Reset connection attempts
    await connect();
  }, [connect]);

  return {
    ws: wsRef.current,
    connectionState,
    sendMessage,
    sendChatMessage,
    connect,
    disconnect,
    resetReconnectAttempts,
    manualReconnect
  };
}; 