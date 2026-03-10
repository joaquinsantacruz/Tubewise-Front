import React, { useState } from 'react';
import { useChat } from '../contexts/ChatContext';
import { useWebSocketContext } from '../contexts/WebSocketContext';

import { useUser } from '../hooks/useSession';

interface ChatAppProps {
  workspaceId: number;
  authToken: string;
}

export const ChatApp: React.FC<ChatAppProps> = () => {
  const { 
    groupChats, 
    projectThreads, 
    activeChat, 
    setActiveChat,
    unreadCounts,
    markThreadAsRead,
    sendGroupMessage,
    sendProjectMessage,
    groupMessages,
    projectMessages
  } = useChat();
  
  useWebSocketContext();
  useUser();
  const [messageInput, setMessageInput] = useState('');

  const handleThreadClick = (threadType: 'group' | 'project', threadId: number) => {
    setActiveChat(threadType, threadId);
    markThreadAsRead(threadType, threadId);
  };

  const handleSendMessage = async () => {
    if (!messageInput.trim() || !activeChat.type || !activeChat.id) return;

    try {
      if (activeChat.type === 'group') {
        await sendGroupMessage(activeChat.id, messageInput);
      } else if (activeChat.type === 'project') {
        await sendProjectMessage(activeChat.id, messageInput);
      }
      setMessageInput('');
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  const getUnreadCount = (type: 'group' | 'project', id: number) => {
    const threadKey = `${type}:${id}`;
    return unreadCounts[threadKey] || 0;
  };

  return (
    <div className="chat-app h-screen flex flex-col">
      <div className="chat-header bg-white border-b border-gray-200 p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900">Chat</h2>
        </div>
        

      </div>
      
      <div className="chat-content flex-1 flex">
        <div className="sidebar w-80 bg-gray-50 border-r border-gray-200 overflow-y-auto">
          <div className="p-4">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Group Chats</h3>
            <div className="space-y-2">
              {groupChats.map((chat) => (
                <div
                  key={chat.id}
                  onClick={() => handleThreadClick('group', chat.id)}
                  className={`p-3 rounded-lg cursor-pointer transition-colors ${
                    activeChat.type === 'group' && activeChat.id === chat.id
                      ? 'bg-blue-100 border border-blue-300'
                      : 'bg-white border border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-gray-900">{chat.name}</span>
                    {getUnreadCount('group', chat.id) > 0 && (
                      <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                        {getUnreadCount('group', chat.id)}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-4 border-t border-gray-200">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Project Threads</h3>
            <div className="space-y-2">
              {projectThreads.map((thread) => (
                <div
                  key={thread.id}
                  onClick={() => handleThreadClick('project', thread.id)}
                  className={`p-3 rounded-lg cursor-pointer transition-colors ${
                    activeChat.type === 'project' && activeChat.id === thread.id
                      ? 'bg-green-100 border border-green-300'
                      : 'bg-white border border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-gray-900">
                      Project #{thread.project_id}
                    </span>
                    {getUnreadCount('project', thread.id) > 0 && (
                      <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                        {getUnreadCount('project', thread.id)}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        
        <div className="chat-main flex-1 flex flex-col">
          {activeChat.type && activeChat.id ? (
            <>
              <div className="chat-messages flex-1 overflow-y-auto p-4">
                <div className="space-y-4">
                  {activeChat.type === 'group' && groupMessages[activeChat.id]?.map((message, index) => (
                    <div key={index} className="flex items-start space-x-3">
                      <div className="flex-shrink-0">
                        <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
                          {message.sender_name?.charAt(0) || 'U'}
                        </div>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center space-x-2">
                          <span className="font-medium text-gray-900">
                            {message.sender_name || 'Unknown User'}
                          </span>
                          <span className="text-xs text-gray-500">
                            {new Date(message.created_at).toLocaleTimeString()}
                          </span>
                        </div>
                        <p className="text-gray-700 mt-1">{message.content}</p>
                      </div>
                    </div>
                  ))}
                  
                  {activeChat.type === 'project' && projectMessages[activeChat.id]?.map((message, index) => (
                    <div key={index} className="flex items-start space-x-3">
                      <div className="flex-shrink-0">
                        <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
                          {message.sender_name?.charAt(0) || 'U'}
                        </div>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center space-x-2">
                          <span className="font-medium text-gray-900">
                            {message.sender_name || 'Unknown User'}
                          </span>
                          <span className="text-xs text-gray-500">
                            {new Date(message.created_at).toLocaleTimeString()}
                          </span>
                        </div>
                        <p className="text-gray-700 mt-1">{message.content}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="chat-input border-t border-gray-200 p-4">
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                    placeholder="Type a message..."
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    onClick={handleSendMessage}
                    disabled={!messageInput.trim()}
                    className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Send
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Select a thread to start chatting
                </h3>
                <p className="text-gray-500">
                  Choose a group chat or project thread from the sidebar
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}; 