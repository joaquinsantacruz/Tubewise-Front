import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";
import type { ReactNode } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useUser } from "../hooks/useSession";
import { useChannel } from "./ChannelContext";
import { useWebSocketContext } from "./WebSocketContext";
import * as chatService from "../services/chat.service";
import { websocketService } from "../services/websocket.service";

import type {
  ChatGroupResponse,
  ProjectThreadResponse,
  ChatMessageResponse,
  ChatGroupCreate,
} from "../services/chat.service";
import type {
  UnreadCounts,
  ThreadKey,
  LastReadTimestamps,
  UnreadCountsResponse,
  UnreadCountItem,
} from "../types/chat";

interface ChatContextType {
  // Group chats
  groupChats: ChatGroupResponse[];
  isLoadingGroups: boolean;
  hasGroupsQueryStarted: boolean;
  createGroupChat: (data: ChatGroupCreate) => Promise<ChatGroupResponse>;
  deleteGroupChat: (groupId: number) => Promise<void>;
  updateGroupChat: (variables: {
    workspaceId: number;
    groupId: number;
    payload: { name: string };
  }) => Promise<ChatGroupResponse>;
  groupMessages: Record<number, ChatMessageResponse[]>;
  sendGroupMessage: (groupId: number, content: string) => Promise<void>;
  loadGroupMessages: (groupId: number, page?: number) => Promise<void>;

  // Project chats
  projectThreads: ProjectThreadResponse[];
  isLoadingProjects: boolean;
  hasProjectsQueryStarted: boolean;
  projectMessages: Record<number, ChatMessageResponse[]>;
  sendProjectMessage: (threadId: number, content: string) => Promise<void>;
  loadProjectMessages: (threadId: number, page?: number) => Promise<void>;

  // Task chats
  taskMessages: Record<number, ChatMessageResponse[]>;
  sendTaskMessage: (threadId: number, content: string) => Promise<void>;
  loadTaskMessages: (threadId: number, page?: number) => Promise<void>;

  // Active chat
  activeChat: {
    type: "group" | "project" | "task" | "dm" | null;
    id: number | null;
  };
  setActiveChat: (
    type: "group" | "project" | "task" | "dm" | null,
    id: number | null
  ) => void;

  // Unread counts
  unreadCounts: UnreadCounts;
  serverUnreadCounts: UnreadCountsResponse | null;
  isLoadingUnreadCounts: boolean;
  getUnreadCount: (type: "group" | "project", id: number) => number;
  markThreadAsRead: (type: "group" | "project", id: number) => void;
  incrementUnreadCount: (type: "group" | "project", id: number) => void;
  refreshUnreadCounts: () => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

interface ChatProviderProps {
  children: ReactNode;
}

export const ChatProvider: React.FC<ChatProviderProps> = ({ children }) => {
  const currentUser = useUser();
  const { workspaceSelected, isInitialized } = useChannel();
  const {
    subscribeToGroup,
    subscribeToProject,
    unsubscribeFromGroup,
    unsubscribeFromProject,
    subscribeToTask,
    unsubscribeFromTask,
    getUnreadCounts: wsGetUnreadCounts,
    connectionState,
  } = useWebSocketContext();

  const queryClient = useQueryClient();
  // Use the workspace selected in ChannelContext instead of the user's own workspace
  // Wait for ChannelContext to be initialized to avoid workspace switching
  const workspaceId = isInitialized ? workspaceSelected : undefined;

  // State
  const [activeChat, setActiveChatState] = useState<{
    type: "group" | "project" | "task" | "dm" | null;
    id: number | null;
  }>(() => {
    // Try to restore active chat from localStorage
    try {
      const saved = localStorage.getItem("activeChat");
      if (saved) {
        const parsed = JSON.parse(saved);
        // Filter out 'task' and 'dm' types if they exist in saved data
        const type = parsed.type === "dm" ? null : parsed.type;
        return {
          type,
          id: parsed.id,
        };
      }
    } catch (error) {
      console.error("Failed to parse saved active chat:", error);
    }
    return { type: null, id: null };
  });

  const [groupMessages, setGroupMessages] = useState<
    Record<number, ChatMessageResponse[]>
  >({});
  const [projectMessages, setProjectMessages] = useState<
    Record<number, ChatMessageResponse[]>
  >({});
  const [taskMessages, setTaskMessages] = useState<
    Record<number, ChatMessageResponse[]>
  >({});

  // Unread counts state
  const [unreadCounts, setUnreadCounts] = useState<UnreadCounts>({});
  const [serverUnreadCounts, setServerUnreadCounts] =
    useState<UnreadCountsResponse | null>(null);
  const [, setLastReadTimestamps] = useState<LastReadTimestamps>({});

  // Track current subscription to prevent unnecessary re-subscriptions
  const currentSubscriptionRef = useRef<{ type: string; id: number } | null>(
    null
  );

  // Track initialization to prevent duplicate subscriptions on page load
  const isInitializedRef = useRef(false);
  const hasInitialSubscriptionRef = useRef(false);

  // Track when queries have been enabled
  const [hasGroupsQueryStarted, setHasGroupsQueryStarted] = useState(false);
  const [hasProjectsQueryStarted, setHasProjectsQueryStarted] = useState(false);

  // Load unread counts from localStorage on initialization
  useEffect(() => {
    try {
      const savedUnreadCounts = localStorage.getItem("unreadCounts");
      if (savedUnreadCounts) {
        const parsed = JSON.parse(savedUnreadCounts);
        setUnreadCounts(parsed);
      }
    } catch (error) {
      console.error("Failed to load unread counts from localStorage:", error);
    }
  }, []);

  // Track when queries start
  useEffect(() => {
    if (!!workspaceId && isInitialized && !hasGroupsQueryStarted) {
      setHasGroupsQueryStarted(true);
    }
  }, [workspaceId, isInitialized, hasGroupsQueryStarted]);

  useEffect(() => {
    if (!!workspaceId && isInitialized && !hasProjectsQueryStarted) {
      setHasProjectsQueryStarted(true);
    }
  }, [workspaceId, isInitialized, hasProjectsQueryStarted]);

  // Queries
  const { data: groupChats = [], isLoading: isLoadingGroups } = useQuery({
    queryKey: ["chat", "groupChats", workspaceId],
    queryFn: () => {
      return workspaceId
        ? chatService.listGroupChats(workspaceId)
        : Promise.resolve([]);
    },
    enabled: !!workspaceId && isInitialized,
  });

  const { data: projectThreads = [], isLoading: isLoadingProjects } = useQuery({
    queryKey: ["chat", "projectThreads", workspaceId],
    queryFn: () => {
      return workspaceId
        ? chatService.listProjectThreads(workspaceId)
        : Promise.resolve([]);
    },
    enabled: !!workspaceId && isInitialized,
  });

  // Unread counts query - fetch on mount and when workspace changes
  const {
    data: unreadCountsData,
    isLoading: isLoadingUnreadCounts,
    refetch: refreshUnreadCounts,
  } = useQuery({
    queryKey: ["chat", "unreadCounts", workspaceId],
    queryFn: () => chatService.getUnreadCounts(),
    enabled: isInitialized && !!workspaceId,
    staleTime: 30000, // Consider data fresh for 30 seconds
    refetchOnWindowFocus: true, // Refetch when user returns to tab
    refetchOnMount: true, // Always refetch when component mounts
  });

  // Update unread counts when data changes
  useEffect(() => {
    if (unreadCountsData) {
      setServerUnreadCounts(unreadCountsData);
      // Update local unread counts from server data
      const newUnreadCounts: UnreadCounts = {};

      // Process group chats
      unreadCountsData.group_chats.forEach((item: UnreadCountItem) => {
        const threadKey = `group:${item.thread_id}` as ThreadKey;
        newUnreadCounts[threadKey] = item.unread_count;
      });

      // Process project threads
      unreadCountsData.project_threads.forEach((item: UnreadCountItem) => {
        const threadKey = `project:${item.thread_id}` as ThreadKey;
        newUnreadCounts[threadKey] = item.unread_count;
      });

      // Save to localStorage
      localStorage.setItem("unreadCounts", JSON.stringify(newUnreadCounts));
      setUnreadCounts(newUnreadCounts);
    }
  }, [unreadCountsData]);

  // Request unread counts via WebSocket when component mounts and WebSocket is connected
  useEffect(() => {
    if (isInitialized) {
      // Request unread counts via WebSocket
      wsGetUnreadCounts();
    }
  }, [isInitialized, wsGetUnreadCounts]);

  // Refresh unread counts when chat page loads
  useEffect(() => {
    if (isInitialized && !!workspaceId) {
      // Refresh unread counts from REST API when page loads
      refreshUnreadCounts();
    }
  }, [isInitialized, workspaceId, refreshUnreadCounts]);

  // Monitor WebSocket connection and re-request unread counts if needed
  useEffect(() => {
    const handleWebSocketConnect = () => {
      if (isInitialized) {
        wsGetUnreadCounts();
      }
    };

    window.addEventListener("websocket:connected", handleWebSocketConnect);

    return () => {
      window.removeEventListener("websocket:connected", handleWebSocketConnect);
    };
  }, [isInitialized, wsGetUnreadCounts]);

  // Refresh unread counts when workspace changes
  useEffect(() => {
    if (isInitialized && !!workspaceId) {
      // Clear existing unread counts when workspace changes
      setUnreadCounts({});
      // Fetch new unread counts for the new workspace
      refreshUnreadCounts();
    }
  }, [workspaceId, isInitialized, refreshUnreadCounts]);

  // Handle heartbeat/ping-pong for connection health
  useEffect(() => {
    const handlePing = () => {
      // Respond to server ping with pong
      websocketService.send({ action: "pong" });
    };

    window.addEventListener("websocket:ping", handlePing);

    return () => {
      window.removeEventListener("websocket:ping", handlePing);
    };
  }, []);

  // Validate and restore active chat when threads are loaded
  useEffect(() => {
    if (!activeChat.type || !activeChat.id) return;

    let isValid = false;
    let availableThreads: any[] = [];

    // Check if the active chat still exists
    switch (activeChat.type) {
      case "group":
        availableThreads = groupChats;
        isValid = groupChats.some((chat) => chat.id === activeChat.id);
        break;
      case "project":
        availableThreads = projectThreads;
        isValid = projectThreads.some((thread) => thread.id === activeChat.id);
        break;
    }

    // If the active chat is no longer valid, clear it
    if (!isValid && availableThreads.length > 0) {
      setActiveChatState({ type: null, id: null });
      localStorage.removeItem("activeChat");
    }
  }, [activeChat.type, activeChat.id, groupChats, projectThreads]);

  // Save active chat to localStorage when it changes
  useEffect(() => {
    if (activeChat.type && activeChat.id) {
      localStorage.setItem("activeChat", JSON.stringify(activeChat));
    } else {
      localStorage.removeItem("activeChat");
    }
  }, [activeChat]);

  // Mutations
  const createGroupChatMutation = useMutation({
    mutationFn: (data: ChatGroupCreate) =>
      workspaceId
        ? chatService.createGroupChat(workspaceId, data)
        : Promise.reject("No workspace"),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["chat", "groupChats", workspaceId],
      });
    },
  });

  const deleteGroupChatMutation = useMutation({
    mutationFn: (groupId: number) =>
      workspaceId
        ? chatService.deleteGroupChat(workspaceId, groupId)
        : Promise.reject("No workspace"),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["chat", "groupChats", workspaceId],
      });
    },
  });

  const UpdateGroupChatMutation = useMutation({
    mutationFn: ({
      workspaceId,
      groupId,
      payload,
    }: {
      workspaceId: number;
      groupId: number;
      payload: { name: string };
    }) => chatService.updateGroupChat(workspaceId, groupId, payload),

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["chat", "groupChats", variables.workspaceId],
      });
    },
  });

  // Message loading functions with useCallback
  const loadGroupMessages = useCallback(
    async (groupId: number, page: number = 1) => {
      if (!workspaceId) return;
      try {
        const messages = await chatService.listGroupMessages(
          workspaceId,
          groupId,
          page
        );

        setGroupMessages((prev) => ({
          ...prev,
          [groupId]:
            page === 1 ? messages : [...(prev[groupId] || []), ...messages],
        }));
      } catch (error) {
        console.error("Failed to load group messages:", error);
      }
    },
    [workspaceId]
  );

  const loadProjectMessages = useCallback(
    async (threadId: number, page: number = 1) => {
      if (!workspaceId) return;
      try {
        const messages = await chatService.listProjectMessages(
          workspaceId,
          threadId,
          page
        );

        setProjectMessages((prev) => ({
          ...prev,
          [threadId]:
            page === 1 ? messages : [...(prev[threadId] || []), ...messages],
        }));
      } catch (error) {
        console.error("Failed to load project messages:", error);
      }
    },
    [workspaceId]
  );

  const loadTaskMessages = useCallback(
    async (threadId: number, page: number = 1) => {
      if (!workspaceId) return;
      try {
        const messages = await chatService.listTaskMessages(
          workspaceId,
          threadId,
          page
        );

        setTaskMessages((prev) => ({
          ...prev,
          [threadId]:
            page === 1 ? messages : [...(prev[threadId] || []), ...messages],
        }));
      } catch (error) {
        console.error("Failed to load task messages:", error);
      }
    },
    [workspaceId]
  );

  // Message sending functions - using WebSocket instead of REST APIs
  const sendGroupMessage = async (groupId: number, content: string) => {
    if (!workspaceId || !currentUser) return;
    try {
      // Send message via WebSocket for real-time (server will save to DB)
      websocketService.sendGroupMessage(groupId, content);
    } catch (error) {
      console.error("Failed to send group message:", error);
      throw error;
    }
  };

  const sendProjectMessage = async (threadId: number, content: string) => {
    if (!workspaceId || !currentUser) return;
    try {
      // Send message via WebSocket for real-time (server will save to DB)
      websocketService.sendProjectMessage(threadId, content);
    } catch (error) {
      console.error("Failed to send project message:", error);
      throw error;
    }
  };

  const sendTaskMessage = async (threadId: number, content: string) => {
    if (!workspaceId || !currentUser) return;
    try {
      // Send message via WebSocket for real-time (server will save to DB)
      websocketService.sendTaskMessage(threadId, content);
    } catch (error) {
      console.error("Failed to send task message:", error);
      throw error;
    }
  };

  // Unread count functions
  const getThreadKey = (
    type: "group" | "project" | "task",
    id: number
  ): ThreadKey => {
    return `${type}:${id}` as ThreadKey;
  };

  const getUnreadCount = (type: "group" | "project", id: number): number => {
    const threadKey = getThreadKey(type, id);
    const count = unreadCounts[threadKey] || 0;
    return count;
  };

  const markThreadAsRead = async (
    type: "group" | "project" | "task",
    id: number
  ) => {
    try {
      // Mark as read via REST API
      await chatService.markThreadAsRead(type, id);

      // Update local state
      const threadKey = getThreadKey(type, id);
      const now = new Date().toISOString();

      setUnreadCounts((prev) => {
        const newCounts = { ...prev };
        delete newCounts[threadKey];

        // Save to localStorage
        localStorage.setItem("unreadCounts", JSON.stringify(newCounts));
        return newCounts;
      });

      setLastReadTimestamps((prev) => ({
        ...prev,
        [threadKey]: now,
      }));

      // Save to localStorage
      localStorage.setItem(`lastRead_${threadKey}`, now);

      // Also send via WebSocket for real-time update
      if (connectionState.state === "connected") {
        websocketService.markThreadAsRead(type, id);
      }
    } catch (error) {
      console.error("Failed to mark thread as read:", error);
    }
  };

  const incrementUnreadCount = (type: "group" | "project", id: number) => {
    // Don't increment if this thread is currently active
    if (activeChat.type === type && activeChat.id === id) {
      return;
    }

    const threadKey = getThreadKey(type, id);

    setUnreadCounts((prev) => {
      const newCounts = {
        ...prev,
        [threadKey]: (prev[threadKey] || 0) + 1,
      };

      // Save to localStorage
      localStorage.setItem("unreadCounts", JSON.stringify(newCounts));
      return newCounts;
    });
  };

  // WebSocket subscription and message loading management
  useEffect(() => {
    // Only proceed if we have an active chat and are initialized
    if (!activeChat.type || !activeChat.id || !isInitialized) {
      return;
    }

    // Track initialization state
    if (!isInitializedRef.current) {
      isInitializedRef.current = true;
      hasInitialSubscriptionRef.current = false;
    }

    const currentSubscription = currentSubscriptionRef.current;

    // Only subscribe if we're not already subscribed to this chat
    if (
      !currentSubscription ||
      currentSubscription.type !== activeChat.type ||
      currentSubscription.id !== activeChat.id
    ) {
      // For initial load, wait for WebSocket to be connected before subscribing
      if (
        !hasInitialSubscriptionRef.current &&
        connectionState.state !== "connected"
      ) {
        return;
      }

      // Unsubscribe from previous chat if any
      if (currentSubscription) {
        switch (currentSubscription.type) {
          case "group":
            unsubscribeFromGroup(currentSubscription.id);
            break;
          case "project":
            unsubscribeFromProject(currentSubscription.id);
            break;
          case "task":
            unsubscribeFromTask(activeChat.id!);
            break;
        }
      }

      // Subscribe to active chat and load messages
      switch (activeChat.type) {
        case "group":
          subscribeToGroup(activeChat.id);
          // Load messages for this group if not already loaded
          if (
            !groupMessages[activeChat.id] ||
            groupMessages[activeChat.id].length === 0
          ) {
            loadGroupMessages(activeChat.id);
          }
          break;
        case "project":
          subscribeToProject(activeChat.id);
          // Load messages for this project thread if not already loaded
          if (
            !projectMessages[activeChat.id] ||
            projectMessages[activeChat.id].length === 0
          ) {
            loadProjectMessages(activeChat.id);
          }
          break;
        case "task":
          subscribeToTask(activeChat.id);
          if (!taskMessages[activeChat.id]) loadTaskMessages(activeChat.id);
          break;
      }

      // Update current subscription ref
      currentSubscriptionRef.current = {
        type: activeChat.type,
        id: activeChat.id,
      };
      hasInitialSubscriptionRef.current = true;
    }

    return () => {
      console.log("Unsubscribing from chat:", activeChat.type, activeChat.id);
      // Unsubscribe when chat changes
      switch (activeChat.type) {
        case "group":
          unsubscribeFromGroup(activeChat.id!);
          break;
        case "project":
          unsubscribeFromProject(activeChat.id!);
          break;
        case "task":
          websocketService.unsubscribeFromTask(activeChat.id!);
          break;
      }
      currentSubscriptionRef.current = null;
    };
  }, [activeChat.type, activeChat.id, isInitialized, connectionState.state]); // Added connectionState.state dependency

  // Re-subscribe when WebSocket reconnects
  useEffect(() => {
    const handleWebSocketConnect = () => {
      if (activeChat.type && activeChat.id && isInitialized) {
        // Re-subscribe to active chat and ensure messages are loaded
        switch (activeChat.type) {
          case "group":
            subscribeToGroup(activeChat.id);
            // Load messages for this group if not already loaded
            if (
              !groupMessages[activeChat.id] ||
              groupMessages[activeChat.id].length === 0
            ) {
              loadGroupMessages(activeChat.id);
            }
            break;
          case "project":
            subscribeToProject(activeChat.id);
            // Load messages for this project thread if not already loaded
            if (
              !projectMessages[activeChat.id] ||
              projectMessages[activeChat.id].length === 0
            ) {
              loadProjectMessages(activeChat.id);
            }
            break;

          case "task":
            subscribeToTask(activeChat.id);
            if (!taskMessages[activeChat.id]) loadTaskMessages(activeChat.id);
            break;
        }

        // Update current subscription ref
        currentSubscriptionRef.current = {
          type: activeChat.type,
          id: activeChat.id,
        };
        hasInitialSubscriptionRef.current = true;
      }
    };

    window.addEventListener("websocket:connected", handleWebSocketConnect);

    return () => {
      window.removeEventListener("websocket:connected", handleWebSocketConnect);
    };
  }, [activeChat.type, activeChat.id, isInitialized]); // Removed function dependencies

  // Handle real-time WebSocket messages
  useEffect(() => {
    const handleChatMessage = (event: CustomEvent) => {
      const message = event.detail;

      // Extract the actual message data - it might be nested
      let messageData = message;
      if (message.message && typeof message.message === "object") {
        messageData = message.message;
      }

      // Format the message with proper user information
      const formattedMessage = {
        id: messageData.id || messageData.message_id || Date.now(),
        sender_id: messageData.sender_id || messageData.user_id,
        sender_name:
          messageData.sender_name || messageData.user_name || "Unknown User",
        sender_profile_picture:
          messageData.sender_profile_picture ||
          messageData.user_profile_picture,
        content: messageData.content || messageData.message || "",
        created_at:
          messageData.created_at ||
          messageData.timestamp ||
          new Date().toISOString(),
        chat_type: message.chat_type,
        thread_id: message.thread_id,
        type: messageData.type || "chat",
      };

      // Helper function to check if message already exists
      const updateMessages = (
        messages: ChatMessageResponse[],
        newMessage: any
      ) => {
        // Check for exact duplicate by ID first
        const exactDuplicate = messages.find((msg) => msg.id === newMessage.id);
        if (exactDuplicate) {
          return messages;
        }

        // Add new message
        return [...messages, newMessage];
      };

      // Add message to appropriate state based on chat type
      if (message.chat_type === "group" && message.thread_id) {
        setGroupMessages((prev) => {
          const existingMessages = prev[message.thread_id] || [];
          const updatedMessages = updateMessages(
            existingMessages,
            formattedMessage
          );

          return {
            ...prev,
            [message.thread_id]: updatedMessages,
          };
        });
      } else if (message.chat_type === "project" && message.thread_id) {
        setProjectMessages((prev) => {
          const existingMessages = prev[message.thread_id] || [];
          const updatedMessages = updateMessages(
            existingMessages,
            formattedMessage
          );

          return {
            ...prev,
            [message.thread_id]: updatedMessages,
          };
        });
      } else if (message.chat_type === "task" && message.thread_id) {
        setTaskMessages((prev) => {
          const existingMessages = prev[message.thread_id] || [];
          const updatedMessages = updateMessages(
            existingMessages,
            formattedMessage
          );
          return { ...prev, [message.thread_id]: updatedMessages };
        });
      }
    };

    const handleSubscribed = (event: CustomEvent) => {
      console.log("Successfully subscribed to chat:", event.detail);
    };

    const handleUnsubscribed = (event: CustomEvent) => {
      console.log("Successfully unsubscribed from chat:", event.detail);
    };

    const handleWebSocketError = (event: CustomEvent) => {
      console.error("WebSocket error:", event.detail);
    };

    const handleUnreadCountUpdate = (event: CustomEvent) => {
      const message = event.detail;

      const threadKey =
        `${message.thread_type}:${message.thread_id}` as ThreadKey;

      setUnreadCounts((prev) => {
        const newCounts = { ...prev };

        if (message.unread_count === 0) {
          // Remove the thread from unread counts if count is 0
          delete newCounts[threadKey];
        } else {
          // Update the unread count
          newCounts[threadKey] = message.unread_count;
        }

        // Save to localStorage
        localStorage.setItem("unreadCounts", JSON.stringify(newCounts));
        return newCounts;
      });
    };

    const handleUnreadCounts = (event: CustomEvent) => {
      const message = event.detail;

      // Update server unread counts
      setServerUnreadCounts(message);

      // Update local unread counts
      const newUnreadCounts: UnreadCounts = {};

      // Process group chats
      message.group_chats.forEach((item: UnreadCountItem) => {
        const threadKey = `group:${item.thread_id}` as ThreadKey;
        newUnreadCounts[threadKey] = item.unread_count;
      });

      // Process project threads
      message.project_threads.forEach((item: UnreadCountItem) => {
        const threadKey = `project:${item.thread_id}` as ThreadKey;
        newUnreadCounts[threadKey] = item.unread_count;
      });

      // Save to localStorage
      localStorage.setItem("unreadCounts", JSON.stringify(newUnreadCounts));
      setUnreadCounts(newUnreadCounts);
    };

    const handleUnreadCountBroadcast = (event: CustomEvent) => {
      const message = event.detail;

      // Broadcast message - sent to ALL connected users in the workspace
      // This is sent to ALL connected users, not just thread participants
      // console.log(`Received broadcast: ${message.thread_type} thread ${message.thread_id} by user ${message.sender_id}`);

      // Don't increment if this is the current user's own message
      if (message.sender_id === currentUser?.id) {
        return;
      }

      // Don't increment if user is currently viewing this thread
      if (
        message.thread_type === activeChat.type &&
        message.thread_id === activeChat.id
      ) {
        return;
      }

      // Increment unread count for this thread
      const threadKey =
        `${message.thread_type}:${message.thread_id}` as ThreadKey;

      setUnreadCounts((prev) => {
        const newCounts = {
          ...prev,
          [threadKey]: (prev[threadKey] || 0) + 1,
        };

        // Save to localStorage
        localStorage.setItem("unreadCounts", JSON.stringify(newCounts));
        return newCounts;
      });
    };

    // Add event listeners for WebSocket events
    window.addEventListener(
      "websocket:chat_message",
      handleChatMessage as EventListener
    );
    window.addEventListener(
      "websocket:subscribed",
      handleSubscribed as EventListener
    );
    window.addEventListener(
      "websocket:unsubscribed",
      handleUnsubscribed as EventListener
    );
    window.addEventListener(
      "websocket:error",
      handleWebSocketError as EventListener
    );
    window.addEventListener(
      "websocket:unread_count_update",
      handleUnreadCountUpdate as EventListener
    );
    window.addEventListener(
      "websocket:unread_counts",
      handleUnreadCounts as EventListener
    );
    window.addEventListener(
      "websocket:unread_count_broadcast",
      handleUnreadCountBroadcast as EventListener
    );

    return () => {
      // Clean up event listeners
      window.removeEventListener(
        "websocket:chat_message",
        handleChatMessage as EventListener
      );
      window.removeEventListener(
        "websocket:subscribed",
        handleSubscribed as EventListener
      );
      window.removeEventListener(
        "websocket:unsubscribed",
        handleUnsubscribed as EventListener
      );
      window.removeEventListener(
        "websocket:error",
        handleWebSocketError as EventListener
      );
      window.removeEventListener(
        "websocket:unread_count_update",
        handleUnreadCountUpdate as EventListener
      );
      window.removeEventListener(
        "websocket:unread_counts",
        handleUnreadCounts as EventListener
      );
      window.removeEventListener(
        "websocket:unread_count_broadcast",
        handleUnreadCountBroadcast as EventListener
      );
    };
  }, [currentUser?.id]);

  // Cleanup subscription ref when component unmounts
  useEffect(() => {
    return () => {
      currentSubscriptionRef.current = null;
      isInitializedRef.current = false;
      hasInitialSubscriptionRef.current = false;
    };
  }, []);

  // Wrapper function for setActiveChat to match the interface
  const setActiveChat = (
    type: "group" | "project" | "task" | "dm" | null,
    id: number | null
  ) => {
    // Filter out 'dm' type if it's passed
    const filteredType = type === "dm" ? null : type;
    setActiveChatState({ type: filteredType, id });

    // Mark thread as read when it becomes active
    if (filteredType && id) {
      markThreadAsRead(filteredType, id);
    }
  };

  const contextValue: ChatContextType = {
    // Group chats
    groupChats,
    isLoadingGroups,
    hasGroupsQueryStarted,
    createGroupChat: createGroupChatMutation.mutateAsync,
    deleteGroupChat: deleteGroupChatMutation.mutateAsync,
    updateGroupChat: UpdateGroupChatMutation.mutateAsync,
    groupMessages,
    sendGroupMessage,
    loadGroupMessages,

    // Project chats
    projectThreads,
    isLoadingProjects,
    hasProjectsQueryStarted,
    projectMessages,
    sendProjectMessage,
    loadProjectMessages,

    // Active chat
    activeChat,
    setActiveChat,

    taskMessages,
    sendTaskMessage,
    loadTaskMessages,

    // Unread counts
    unreadCounts,
    serverUnreadCounts,
    isLoadingUnreadCounts,
    getUnreadCount,
    markThreadAsRead,
    incrementUnreadCount,
    refreshUnreadCounts,
  };

  return (
    <ChatContext.Provider value={contextValue}>{children}</ChatContext.Provider>
  );
};

export const useChat = () => {
  const context = useContext(ChatContext);
  if (context === undefined) {
    throw new Error("useChat must be used within a ChatProvider");
  }
  return context;
};
