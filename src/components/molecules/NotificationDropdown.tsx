import React, { useState, useRef, useEffect } from "react";
import { useNotificationContext } from "../../contexts/NotificationContext";
import { useNavigate } from "react-router-dom";
import NotifyIcon from "@/assets/icons/notifications.svg";
import UnreadBadge from "../atoms/UnreadBadge";
import formatNotificationContent from "../../utils/notifications";
import { navigateToSettingsTab } from "../../utils/navigation";

const NotificationDropdown: React.FC = () => {
  const { settingsNotifications, unreadCount, settingsIsLoading, markAsRead } =
    useNotificationContext();
  const [open, setOpen] = useState(false);
  const [prevUnreadCount, setPrevUnreadCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  // Use first 5 items from settings notifications for dropdown
  const dropdownNotifications = settingsNotifications.slice(0, 5);

  // Auto-open dropdown when new notification arrives
  useEffect(() => {
    // Check if unread count increased (new notification arrived)
    // if (unreadCount > prevUnreadCount && prevUnreadCount >= 0) {
    //   setOpen(true);
    // }
    setPrevUnreadCount(unreadCount);
  }, [unreadCount, prevUnreadCount]);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    if (open) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  const handleViewMore = () => {
    setOpen(false);
    navigateToSettingsTab(navigate, "notifications");
  };

  return (
    <div className="relative" ref={ref}>
      <button
        className="relative w-10 h-10 cursor-pointer flex items-center justify-center rounded-full border border-[#D1D1D1] bg-white hover:bg-gray-50 transition-all"
        onClick={() => setOpen((v) => !v)}
      >
        <img src={NotifyIcon} alt="Notifications" className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1">
            <UnreadBadge count={unreadCount} />
          </span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 mt-3 w-96 bg-white shadow-lg rounded-3xl z-50 border border-[#E7E7E7] overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E7E7E7]">
            <h3 className="text-lg font-semibold text-gray-800">
              Notifications
            </h3>
          </div>
          <div className="max-h-96 overflow-y-auto">
            {settingsIsLoading ? (
              <div className="p-8 text-center">
                <div className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-[#FA280F] border-t-transparent rounded-full animate-spin"></div>
                  <span className="text-sm text-gray-500">Loading...</span>
                </div>
              </div>
            ) : dropdownNotifications.length === 0 ? (
              <div className="p-8 text-center text-gray-400">
                <div className="flex flex-col items-center gap-2">
                  <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                    <img
                      src={NotifyIcon}
                      alt="Notifications"
                      className="w-6 h-6 opacity-50"
                    />
                  </div>
                  <p className="text-sm font-medium">No notifications</p>
                  <p className="text-xs text-gray-400">You're all caught up!</p>
                </div>
              </div>
            ) : (
              <div className="divide-y divide-[#E7E7E7]">
                {dropdownNotifications.map((n) => (
                  <div
                    onClick={() => {
                      !n.read && markAsRead(n.id);
                    }}
                    key={n.id}
                    className={`px-6 py-4 cursor-pointer transition-colors ${
                      !n.read ? "bg-blue-50/50" : ""
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${
                          !n.read ? "bg-[#FA280F]" : "bg-gray-300"
                        }`}
                      />
                      <div className="flex-1 min-w-0">
                        <div
                          className={`text-sm  text-gray-800`}
                        >
                          {formatNotificationContent(n)}
                        </div>
                        <div className="text-xs text-gray-400 mt-1">
                          {new Date(n.created_at).toLocaleString()}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          {dropdownNotifications.length > 0 && (
            <div className=" border-t border-[#E7E7E7]">
              <button
                className="w-full py-5 cursor-pointer text-[#FA280F] hover:text-[#FF3F28] font-medium text-sm transition-colors"
                onClick={handleViewMore}
              >
                View all notifications
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default NotificationDropdown;
