import React from 'react';
import { useNotificationContext } from '../../contexts/NotificationContext';
import NotifyIcon from '@/assets/icons/notifications.svg';
import SettingsTabLoader from './SettingsTabLoader';
import formatNotificationContent from '../../utils/notifications';
const NotificationList: React.FC = () => {
  const { 
    settingsNotifications,
    markAsRead, 
    markAllAsRead,
    settingsIsLoading 
  } = useNotificationContext();



  const handleMarkAllAsRead = async () => {
    await markAllAsRead();
  };

  // Show loading state first
  if (settingsIsLoading) {
    return (
      <SettingsTabLoader
        title="Notifications"
        description="Manage your notification preferences and view your notification history."
      />
    );
  }

  // Show empty state if no notifications and not loading
  if (settingsNotifications.length === 0) {
    return (
      <div className="bg-white rounded-3xl border border-[#E7E7E7] overflow-hidden">
        <div className="px-8 py-6 border-b border-[#E7E7E7]">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-gray-800">Notifications</h2>
              <p className="text-sm text-gray-500 mt-1">Manage your notification preferences and view your notification history.</p>
            </div>
          </div>
        </div>
        <div className="px-8 py-12 text-center">
          <div className="flex flex-col items-center gap-4">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
              <img src={NotifyIcon} alt="Notifications" className="w-8 h-8 opacity-50" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-600 mb-2">No notifications</h3>
              <p className="text-sm text-gray-400">You're all caught up! Check back later for updates.</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Show notifications list
  return (
    <div className="bg-white rounded-3xl border border-[#E7E7E7] overflow-hidden">
      <div className="px-8 py-6 border-b border-[#E7E7E7]">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-800">Notifications</h2>
            <p className="text-sm text-gray-500 mt-1">Manage your notification preferences and view your notification history.</p>
          </div>
          {settingsNotifications.some(n => !n.read) && (
            <button
              className="text-sm text-[#FA280F] hover:text-[#FF3F28] font-medium transition-colors cursor-pointer"
              onClick={handleMarkAllAsRead}
            >
              Mark all as read
            </button>
          )}
        </div>
      </div>
      
      <div className="max-h-[600px] overflow-y-auto">
        <div className="divide-y divide-[#E7E7E7]">
          {settingsNotifications.map((n) => (
            <div
              key={n.id}
              className={`px-8 py-6 transition-colors hover:bg-gray-50 ${
                !n.read ? 'bg-blue-50/30' : ''
              }`}
            >
              <div className="flex items-start gap-4">
                <div className={`w-3 h-3 rounded-full mt-2 flex-shrink-0 ${
                  !n.read ? 'bg-[#FA280F]' : 'bg-gray-300'
                }`} />
                <div className="flex-1 min-w-0">
                  <div className={`text-sm font-medium text-gray-800`}>
                      {formatNotificationContent(n)}
                  </div>
                  <div className="text-xs text-gray-400 mt-1">
                    {new Date(n.created_at).toLocaleString()}
                  </div>
                </div>
                {!n.read && (
                  <button
                    className="text-xs text-[#FA280F] cursor-pointer hover:text-[#FF3F28] font-medium transition-colors"
                    onClick={() => markAsRead(n.id)}
                  >
                    Mark as read
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default NotificationList; 