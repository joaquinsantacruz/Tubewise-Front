import React, {
  useState,
  useEffect,
  useRef,
  type ChangeEvent,
  type FormEvent,
} from "react";
import {
  ChevronDownIcon,
  ChevronRightIcon,
  LoaderIcon,
  PlusIcon,
  Ellipsis,
  Trash2,
  Pen,
} from "lucide-react";
import { useChat } from "../../contexts/ChatContext";
import { useChannel } from "../../contexts/ChannelContext";
import { useWebSocketContext } from "../../contexts/WebSocketContext";
import { USER_ROLES } from "../../constants/userRoles";
import UnreadBadge from "../../components/atoms/UnreadBadge";
import MiniModal from "../../components/atoms/Modals/MiniModal";
import { useClickOutside } from "../../hooks/useClickOutside";
import ChatGroupDelete from "../../components/organisms/ChatGroupDelete";
import ChatGroupEdit from "../../components/organisms/ChatGroupEdit";
import { useModal } from "../../hooks/useModal";
import profilePlaceholder from "../../assets/profile-placeholder.png";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import * as chatService from "../../services/chat.service";

dayjs.extend(utc);

interface Message {
  id: number;
  sender_id: number;
  sender_name?: string;
  sender_profile_picture?: string;
  content: string;
  created_at: string;
}

const ChatPage: React.FC = () => {
  const {
    groupChats,
    projectThreads,
    groupMessages,
    projectMessages,
    activeChat,
    setActiveChat,
    sendGroupMessage,
    sendProjectMessage,
    loadGroupMessages,
    loadProjectMessages,
    isLoadingGroups,
    isLoadingProjects,
    hasGroupsQueryStarted,
    hasProjectsQueryStarted,
    createGroupChat,
    getUnreadCount,
  } = useChat();

  const { openModal } = useModal();

  const [isOpen, setIsOpen] = useState<boolean>(false);
  const modalRef = useClickOutside(() => {
    if (isOpen) setIsOpen(false);
  });

  const handleRemoveModal = () => {
    openModal(
      "Are you sure?",
      <>
        <ChatGroupDelete id={activeChat?.id} title={getActiveChatName()} />
      </>
    );
  };

   const handleEditModal = () => {
    openModal(
      "Edit chat name",
      <>
        <ChatGroupEdit id={activeChat?.id} title={getActiveChatName()} />
      </>
    );
  };

  const { workspaceSelected, isInitialized } = useChannel();
  const { channelRole } = useChannel();
  const { connectionState } = useWebSocketContext();

  // State for sections
  const [isChannelsOpen, setIsChannelsOpen] = useState(true);
  const [isProjectsOpen, setIsProjectsOpen] = useState(true);

  // State for loading messages
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);

  // State for create group modal
  const [isCreateGroupModalOpen, setIsCreateGroupModalOpen] = useState(false);
  const [newGroupName, setNewGroupName] = useState("");
  const [isCreatingGroup, setIsCreatingGroup] = useState(false);

  // Check if user is a channel manager
  const isChannelManager = channelRole !== USER_ROLES.COLLABORATOR;

  // Ref to track which chats have been loaded
  const loadedChatsRef = useRef<Set<string>>(new Set());

  // Ref for messages container to auto-scroll
  const messagesContainerRef = useRef<HTMLDivElement>(null);

  // Clear loaded chats when workspace changes to ensure messages are reloaded with correct workspace
  useEffect(() => {
    if (isInitialized) {
      loadedChatsRef.current.clear();
    }
  }, [isInitialized, workspaceSelected]);

  // Auto-load messages when active chat changes or is restored from localStorage
  useEffect(() => {
    if (!activeChat.type || !activeChat.id || !isInitialized) return;

    const chatKey = `${activeChat.type}-${activeChat.id}`;

    // Only load if we haven't loaded this chat before
    if (!loadedChatsRef.current.has(chatKey)) {
      const loadMessages = async () => {
        setIsLoadingMessages(true);
        try {
          switch (activeChat.type) {
            case "group":
              await loadGroupMessages(activeChat.id!);
              break;
            case "project":
              await loadProjectMessages(activeChat.id!);
              break;
          }
          // Mark this chat as loaded
          loadedChatsRef.current.add(chatKey);
        } catch (error) {
          console.error("Failed to load messages for chat:", error);
          // If loading fails, clear the active chat
          setActiveChat(null, null);
        } finally {
          setIsLoadingMessages(false);
        }
      };

      loadMessages();
    }
  }, [
    activeChat.type,
    activeChat.id,
    isInitialized,
    setActiveChat,
    loadGroupMessages,
    loadProjectMessages,
  ]);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    if (activeChat.id && !isLoadingMessages) {
      setTimeout(scrollToBottom, 100);
    }
  }, [groupMessages, projectMessages, activeChat.id, isLoadingMessages]);

  // Handle creating a new group chat
  const handleCreateGroup = async (e: FormEvent) => {
    e.preventDefault();
    if (!newGroupName.trim() || !workspaceSelected || !isInitialized) return;

    try {
      setIsCreatingGroup(true);
      await createGroupChat({
        name: newGroupName.trim(),
        workspace_id: workspaceSelected,
      });
      setNewGroupName("");
      setIsCreateGroupModalOpen(false);
    } catch (error) {
      console.error("Failed to create channel:", error);
    } finally {
      setIsCreatingGroup(false);
    }
  };

  // Handle opening create group modal
  const handleOpenCreateGroupModal = () => {
    setIsCreateGroupModalOpen(true);
    setNewGroupName("");
  };

  // Handle closing create group modal
  const handleCloseCreateGroupModal = () => {
    setIsCreateGroupModalOpen(false);
    setNewGroupName("");
  };

  const toggleSection = (section: "channels" | "projects") => {
    if (section === "channels") setIsChannelsOpen((o) => !o);
    if (section === "projects") setIsProjectsOpen((o) => !o);
  };

  const handleChatClick = async (type: "group" | "project", id: number) => {
    setActiveChat(type, id);
    // Mark thread as read when clicked
    if (type && id) {
      try {
        await chatService.markThreadAsRead(type, id);
        // The unread count will be updated via WebSocket or refetch
      } catch (error) {
        console.error("Failed to mark thread as read:", error);
      }
    }
  };

  const handleInputChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    // Auto-resize textarea
    e.target.style.height = "auto";
    e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px";
  };

  const scrollToBottom = () => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop =
        messagesContainerRef.current.scrollHeight;
    }
  };

  const sendMessage = async (e: FormEvent) => {
    e.preventDefault();
    const textarea = e.currentTarget.querySelector(
      "textarea"
    ) as HTMLTextAreaElement;
    const messageInput = textarea.value.trim();

    if (!messageInput || !activeChat.id) return;

    try {
      // Send message based on active chat type
      if (activeChat.type === "group") {
        await sendGroupMessage(activeChat.id, messageInput);
      } else if (activeChat.type === "project") {
        await sendProjectMessage(activeChat.id, messageInput);
      }

      textarea.value = "";
      textarea.style.height = "auto";

      // Scroll to bottom after sending message
      setTimeout(scrollToBottom, 100);
    } catch (error) {
      console.error("Failed to send message:", error);
    }
  };

  const getActiveMessages = (): Message[] => {
    if (!activeChat.id) return [];

    switch (activeChat.type) {
      case "group":
        return groupMessages[activeChat.id] || [];
      case "project":
        return projectMessages[activeChat.id] || [];
      default:
        return [];
    }
  };

  const getActiveChatName = (): string => {
    if (!activeChat.id) return "Select a chat";

    switch (activeChat.type) {
      case "group":
        const group = groupChats.find((g) => g.id === activeChat.id);
        return group ? `# ${group.name}` : "Unknown Group";
      case "project":
        const projectThread = projectThreads.find(
          (t) => t.id === activeChat.id
        );
        return (
          projectThread?.project_title || `Project Thread # ${activeChat.id}`
        );
      default:
        return "Select a chat";
    }
  };

  const formatTimestamp = (timestamp: string): string => {
    try {
      // Parse the UTC timestamp and convert to local time
      const localDate = dayjs.utc(timestamp).local();

      if (!localDate.isValid()) {
        return "Invalid Date";
      }

      const now = dayjs();
      const diffInSeconds = now.diff(localDate, "second");

      if (diffInSeconds < 60) {
        return "just now";
      } else if (diffInSeconds < 3600) {
        const minutes = Math.floor(diffInSeconds / 60);
        return `${minutes}m ago`;
      } else if (diffInSeconds < 86400) {
        const hours = Math.floor(diffInSeconds / 3600);
        return `${hours}h ago`;
      } else if (diffInSeconds < 604800) {
        const days = Math.floor(diffInSeconds / 86400);
        return `${days}d ago`;
      } else {
        const weeks = Math.floor(diffInSeconds / 604800);
        return `${weeks}w ago`;
      }
    } catch (error) {
      return "Invalid Date";
    }
  };

  // Get user name from message
  const getUserName = (msg: Message): string => {
    // Use real sender name if available
    if (msg.sender_name) {
      return msg.sender_name;
    }

    // Fallback to user ID if no name available
    if (
      !msg.sender_id ||
      msg.sender_id === undefined ||
      msg.sender_id === null
    ) {
      return "Unknown User";
    }

    return `User ${msg.sender_id}`;
  };

  useEffect(() => {
    if (!activeChat.id) return;

    if (activeChat.type === "group") {
      const exists = groupChats.some((g) => g.id === activeChat.id);
      if (!exists) {
        setActiveChat(null, null);
      }
    }

    if (activeChat.type === "project") {
      const exists = projectThreads.some((t) => t.id === activeChat.id);
      if (!exists) {
        setActiveChat(null, null);
      }
    }
  }, [activeChat, groupChats, projectThreads, setActiveChat]);

  return (
    <section className="w-full h-[calc(100vh-130px)] flex overflow-hidden">
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #e5e7eb;
          border-radius: 3px;
        }
        
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #d1d5db;
        }
        
        .custom-scrollbar {
          scrollbar-width: thin;
          scrollbar-color: #e5e7eb transparent;
        }
      `}</style>

      <div className="flex-1 flex h-[calc(100vh-130px)] min-h-0 gap-4">
        {/* Left Panel - Chat Categories */}
        <aside className="w-80 h-[calc(100vh-130px)] overflow-y-auto">
          <div className="bg-white rounded-3xl p-4 h-full overflow-y-auto custom-scrollbar border border-[#e6e6e6]">
            {/* Connection Status */}
            <div className="mb-3 flex items-center justify-between text-xs text-gray-500 px-2 py-1">
              <div className="flex items-center space-x-1">
                <div
                  className={`w-2 h-2 rounded-full ${
                    connectionState.state === "connected"
                      ? "bg-green-500"
                      : connectionState.state === "connecting"
                      ? "bg-yellow-500"
                      : "bg-red-500"
                  }`}
                />
                <span className="capitalize">{connectionState.state}</span>
              </div>
              {/* {connectionState.subscriptions.length > 0 && (
                <span className="text-blue-500">
                  {connectionState.subscriptions.length} subs
                </span>
              )} */}
            </div>

            {/* Channels */}
            <div className="mb-4">
              <div className="flex items-center justify-between">
                <button
                  className="flex items-center font-semibold text-gray-700 w-full"
                  onClick={() => toggleSection("channels")}
                >
                  {isChannelsOpen ? (
                    <ChevronDownIcon className="h-5 w-5 mr-2" />
                  ) : (
                    <ChevronRightIcon className="h-5 w-5 mr-2" />
                  )}
                  Channels
                </button>
                {isChannelManager && (
                  <button
                    onClick={handleOpenCreateGroupModal}
                    className="p-1 hover:bg-gray-100 cursor-pointer rounded-full transition-colors"
                    title="Create new channel"
                  >
                    <PlusIcon className="h-4 w-4 text-gray-600" />
                  </button>
                )}
              </div>
              {isChannelsOpen && (
                <ul className="mt-2 space-y-1">
                  {!hasGroupsQueryStarted ? (
                    <li className="px-2 py-1 flex items-center justify-center">
                      <LoaderIcon className="h-4 w-4 animate-spin text-gray-500" />
                    </li>
                  ) : isLoadingGroups ? (
                    <li className="px-2 py-1 flex items-center justify-center">
                      <LoaderIcon className="h-4 w-4 animate-spin text-gray-500" />
                    </li>
                  ) : groupChats.length === 0 ? (
                    <li className="px-2 py-1 text-start text-gray-500 text-sm">
                      No channels available
                    </li>
                  ) : (
                    <>
                      {groupChats.map((group) => (
                        <li
                          key={group.id}
                          onClick={() => handleChatClick("group", group.id)}
                          className={`px-2 py-1 rounded cursor-pointer transition-colors border-l-4 ${
                            activeChat.type === "group" &&
                            activeChat.id === group.id
                              ? "bg-red-100 text-red-700 font-medium border-red-500"
                              : "hover:bg-gray-100 text-gray-600 border-transparent"
                          }`}
                        >
                          <div className="flex items-center justify-between w-full">
                            <span># {group.name}</span>
                            <UnreadBadge
                              count={getUnreadCount("group", group.id)}
                            />
                          </div>
                        </li>
                      ))}
                    </>
                  )}
                </ul>
              )}
            </div>

            {/* Projects */}
            <div>
              <button
                className="flex items-center font-semibold text-gray-700 w-full"
                onClick={() => toggleSection("projects")}
              >
                {isProjectsOpen ? (
                  <ChevronDownIcon className="h-5 w-5 mr-2" />
                ) : (
                  <ChevronRightIcon className="h-5 w-5 mr-2" />
                )}
                Projects
              </button>
              {isProjectsOpen && (
                <ul className="mt-2 space-y-1">
                  {!hasProjectsQueryStarted ? (
                    <li className="px-2 py-1 flex items-center justify-center">
                      <LoaderIcon className="h-4 w-4 animate-spin text-gray-500" />
                    </li>
                  ) : isLoadingProjects ? (
                    <li className="px-2 py-1 flex items-center justify-center">
                      <LoaderIcon className="h-4 w-4 animate-spin text-gray-500" />
                    </li>
                  ) : projectThreads.length === 0 ? (
                    <li className="px-2 py-1 text-start text-gray-500 text-sm">
                      No project threads
                    </li>
                  ) : (
                    <>
                      {projectThreads.map((thread) => (
                        <li
                          key={thread.id}
                          onClick={() => handleChatClick("project", thread.id)}
                          className={`px-2 py-1 rounded cursor-pointer transition-colors border-l-4 ${
                            activeChat.type === "project" &&
                            activeChat.id === thread.id
                              ? "bg-red-100 text-red-700 font-medium border-red-500"
                              : "hover:bg-gray-100 text-gray-600 border-transparent"
                          }`}
                        >
                          <div className="flex items-center justify-between w-full">
                            <span>
                              {thread.project_title ||
                                `Project #${thread.project_id}`}
                            </span>
                            <UnreadBadge
                              count={getUnreadCount("project", thread.id)}
                            />
                          </div>
                        </li>
                      ))}
                    </>
                  )}
                </ul>
              )}
            </div>
          </div>
        </aside>

        {/* Right Panel - Chat Conversation */}
        <main className="flex-1 flex flex-col h-[calc(100vh-130px)] gap-4">
          {/* Messages Area */}
          <div className="flex-1 bg-white rounded-3xl overflow-hidden flex flex-col border border-[#e6e6e6]">
            <div className="bg-white px-6 py-4 pb-0">
              <div
                ref={modalRef}
                className="flex justify-between relative items-center"
              >
                <h2 className="text-lg font-semibold text-gray-800">
                  {getActiveChatName()}
                </h2>
                {channelRole !== "collaborator" && (
                  <>
                    {activeChat.type === "group" && (
                      <>
                        <Ellipsis
                          size={24}
                          onClick={() => setIsOpen(!isOpen)}
                          className="cursor-pointer"
                        />
                        {isOpen && (
                          <div className="absolute right-0 top-5 z-10">
                            <MiniModal>
                              <ul className="text-sm inter flex flex-col">
                                <li
                                  onClick={handleEditModal}
                                  className="cursor-pointer hover:bg-[#D1D1D1] flex gap-x-2 items-center p-3 py-1.5"
                                >
                                  <Pen color="black" fill="black" size={15} />{" "}
                                  Edit
                                </li>
                                <li
                                  onClick={handleRemoveModal}
                                  className="cursor-pointer hover:bg-[#D1D1D1] flex gap-x-2 items-center p-3 py-1.5"
                                >
                                  <Trash2 size={15} /> Delete
                                </li>
                              </ul>
                            </MiniModal>
                          </div>
                        )}
                      </>
                    )}
                  </>
                )}
              </div>
              <div className="border-b border-gray-200 -mx-6 mt-4"></div>
            </div>
            <div
              ref={messagesContainerRef}
              className="flex-1 overflow-y-auto px-6 py-4 pr-8 custom-scrollbar"
            >
              {activeChat.id ? (
                <div className="space-y-6">
                  {isLoadingMessages ? (
                    <div className="flex items-center justify-center py-8">
                      <LoaderIcon className="h-6 w-6 animate-spin mr-2" />
                      <span className="text-gray-500">Loading messages...</span>
                    </div>
                  ) : (
                    <>
                      {getActiveMessages().map((msg) => (
                        <div
                          key={msg.id}
                          className="flex items-center justify-center space-x-3"
                        >
                          <div className="flex-shrink-0">
                            <div className="w-10 h-10 rounded-full overflow-hidden">
                              <img
                                src={
                                  msg.sender_profile_picture ||
                                  profilePlaceholder
                                }
                                alt={`${getUserName(msg)}'s profile`}
                                className="w-full h-full object-cover"
                              />
                            </div>
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center space-x-2">
                              <span className="font-semibold text-gray-900 text-sm">
                                {getUserName(msg)}
                              </span>
                              <span className="text-xs text-gray-500">
                                {formatTimestamp(msg.created_at)}
                              </span>
                            </div>
                            <p className="text-gray-700 text-sm leading-relaxed mt-0">
                              {msg.content}
                            </p>
                          </div>
                        </div>
                      ))}
                      {getActiveMessages().length === 0 && (
                        <div className="text-center text-gray-500 py-8">
                          No messages yet. Start the conversation!
                        </div>
                      )}
                    </>
                  )}
                </div>
              ) : (
                <div className="text-center text-gray-500 py-8">
                  Select a chat from the sidebar to start messaging
                </div>
              )}
            </div>
          </div>

          {/* Message Input Area */}
          {activeChat.id && (
            <div className="bg-white rounded-3xl p-4 border border-[#e6e6e6]">
              <form onSubmit={sendMessage} className="flex items-end space-x-4">
                <div className="flex-1">
                  <textarea
                    rows={1}
                    placeholder="Type your message..."
                    onChange={handleInputChange}
                    className="w-full p-1 resize-none focus:outline-none focus:border-transparent min-h-[80px] max-h-[120px] text-base"
                    disabled={isLoadingMessages}
                    style={{ height: "auto" }}
                  />
                </div>
                <button
                  type="submit"
                  disabled={isLoadingMessages}
                  className="px-6 py-2 bg-[#FA280F] cursor-pointer text-white rounded-full font-medium hover:bg-[#FF3F28] disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-base"
                >
                  Send
                </button>
              </form>
            </div>
          )}
        </main>
      </div>

      {/* Create Group Modal */}
      {isCreateGroupModalOpen && (
        <div className="bg-black/10 flex items-center z-50 justify-center w-full h-screen fixed top-0 left-0">
          <div className="bg-white max-w-[500px] w-full rounded-2xl p-5">
            <div
              onClick={handleCloseCreateGroupModal}
              className="w-full flex items-center justify-between"
            >
              <p className="inter-semibold text-xl">Create New Channel</p>
              <svg
                className="w-6 h-6 cursor-pointer"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </div>
            <div>
              <form
                onSubmit={handleCreateGroup}
                className="flex flex-col gap-y-4 mt-10"
              >
                <div>
                  <label htmlFor="groupName" className="block text-sm mb-4">
                    Channel Name
                  </label>
                  <input
                    type="text"
                    id="groupName"
                    value={newGroupName}
                    onChange={(e) => setNewGroupName(e.target.value)}
                    className="w-full px-3 py-2 border rounded-full border-gray-300 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent"
                    placeholder="Enter channel name..."
                    required
                    disabled={isCreatingGroup}
                  />
                </div>

                <div className="flex w-full mt-5 justify-end gap-x-2">
                  <button
                    type="button"
                    onClick={handleCloseCreateGroupModal}
                    className="flex items-center justify-center gap-x-2.5 select-none  px-4 py-2 text-sm border border-gray-300 rounded-full hover:bg-gray-50 transition-colors cursor-pointer"
                    disabled={isCreatingGroup}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isCreatingGroup || !newGroupName.trim()}
                    className="px-4 py-2 bg-red-500 text-white rounded-full hover:bg-red-600 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm"
                  >
                    {isCreatingGroup ? (
                      <div className="flex items-center">
                        <LoaderIcon className="h-4 w-4 animate-spin mr-2" />
                        Creating...
                      </div>
                    ) : (
                      "Create Channel"
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default ChatPage;
