import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";
import {
  getNotifications,
  markAsRead as apiMarkAsRead,
  markMultipleAsRead,
  markAllAsRead,
  getUnreadCount,
  type NotificationListResponse,
  type MarkReadResponse,
} from "../services/notification.service";

// Notification type (customize as needed)
export interface Notification {
  id: number;
  user_id: number;
  type: string;
  object_type: string;
  object_id: number;
  data: any;
  read: boolean;
  created_at: string;
}

interface NotificationContextType {
  // Settings notifications (full list)
  settingsNotifications: Notification[];
  settingsTotalCount: number;
  settingsIsLoading: boolean;
  fetchSettingsNotifications: (
    page?: number,
    limit?: number,
    unread_only?: boolean
  ) => Promise<void>;

  // Shared state
  setUnreadCount: (val: number) => void;
  unreadCount: number;
  markAsRead: (id: number) => Promise<void>;
  markMultipleAsRead: (ids: number[]) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  refreshUnreadCount: () => Promise<void>;
}

const NotificationContext = createContext<NotificationContextType | undefined>(
  undefined
);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  // Settings notifications state
  const [settingsNotifications, setSettingsNotifications] = useState<
    Notification[]
  >([]);
  const [settingsTotalCount, setSettingsTotalCount] = useState<number>(0);
  const [settingsIsLoading, setSettingsIsLoading] = useState<boolean>(false);

  // Shared state
  const [unreadCount, setUnreadCount] = useState<number>(0);

  // Fetch settings notifications (full list)
  const fetchSettingsNotifications = useCallback(
    async (
      page: number = 1,
      limit: number = 50,
      unread_only: boolean = false
    ) => {
      try {
        setSettingsIsLoading(true);
        const data: NotificationListResponse = await getNotifications(
          page,
          limit,
          unread_only
        );
        setSettingsNotifications(data.notifications);
        setUnreadCount(data.unread_count);
        setSettingsTotalCount(data.total);
      } catch (error) {
        console.error("Failed to fetch settings notifications:", error);
      } finally {
        setSettingsIsLoading(false);
      }
    },
    []
  );

  // Mark a notification as read
  const markAsRead = useCallback(async (id: number) => {
    try {
      await apiMarkAsRead(id);
      // Update settings notifications
      setSettingsNotifications((prev: Notification[]) =>
        prev.map((n: Notification) => (n.id === id ? { ...n, read: true } : n))
      );
      setUnreadCount((prev: number) => Math.max(0, prev - 1));
    } catch (error) {
      console.error("Failed to mark notification as read:", error);
    }
  }, []);

  // Mark multiple notifications as read
  const markMultipleAsReadHandler = useCallback(async (ids: number[]) => {
    try {
      const response: MarkReadResponse = await markMultipleAsRead(ids);
      // Update settings notifications
      setSettingsNotifications((prev: Notification[]) =>
        prev.map((n: Notification) =>
          ids.includes(n.id) ? { ...n, read: true } : n
        )
      );
      setUnreadCount(response.unread_count);
    } catch (error) {
      console.error("Failed to mark multiple notifications as read:", error);
    }
  }, []);

  // Mark all notifications as read
  const markAllAsReadHandler = useCallback(async () => {
    try {
      await markAllAsRead();
      // Update settings notifications
      setSettingsNotifications((prev: Notification[]) =>
        prev.map((n: Notification) => ({ ...n, read: true }))
      );
      setUnreadCount(0);
    } catch (error) {
      console.error("Failed to mark all notifications as read:", error);
    }
  }, []);

  // Refresh unread count
  const refreshUnreadCount = useCallback(async () => {
    try {
      const count = await getUnreadCount();
      setUnreadCount(count);
    } catch (error) {
      console.error("Failed to refresh unread count:", error);
    }
  }, []);

  // Handle live notification from WebSocket
  useEffect(() => {
    const handleNotification = (event: CustomEvent) => {
      const notif = event.detail.notification;
      // Add to settings notifications
      setSettingsNotifications((prev: Notification[]) =>
        [notif, ...prev].slice(0, 50)
      ); // keep max 50
      setUnreadCount((prev: number) => prev + 1);
    };
    window.addEventListener(
      "websocket:notification",
      handleNotification as EventListener
    );
    return () => {
      window.removeEventListener(
        "websocket:notification",
        handleNotification as EventListener
      );
    };
  }, []);

  // Fetch settings notifications on mount
  useEffect(() => {
    const initializeNotifications = async () => {
      try {
        setSettingsIsLoading(true);
        const data: NotificationListResponse = await getNotifications(
          1,
          50,
          false
        );
        setSettingsNotifications(data.notifications);
        setUnreadCount(data.unread_count);
        setSettingsTotalCount(data.total);
      } catch (error) {
        console.error("Failed to fetch settings notifications:", error);
      } finally {
        setSettingsIsLoading(false);
      }
    };

    initializeNotifications();
  }, []); // Only run once on mount

  return (
    <NotificationContext.Provider
      value={{
        // Settings notifications
        settingsNotifications,
        settingsTotalCount,
        settingsIsLoading,
        fetchSettingsNotifications,

        // Shared state
        setUnreadCount,
        unreadCount,
        markAsRead,
        markMultipleAsRead: markMultipleAsReadHandler,
        markAllAsRead: markAllAsReadHandler,
        refreshUnreadCount,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotificationContext = () => {
  const ctx = useContext(NotificationContext);
  if (!ctx)
    throw new Error(
      "useNotificationContext must be used within NotificationProvider"
    );
  return ctx;
};
