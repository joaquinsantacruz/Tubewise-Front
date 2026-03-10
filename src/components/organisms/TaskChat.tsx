import { useEffect, useRef, useState } from "react";
import type { Task } from "../../types/projects";
import profilePlaceholder from "../../assets/profile-placeholder.png";
import { useWebSocketContext } from "../../contexts/WebSocketContext";
import { getTaskThread } from "../../services/chat.service";
import { useChat } from "../../contexts/ChatContext";
import { useChannel } from "../../contexts/ChannelContext";
import CircularLoader from "../atoms/Loaders/CircularLoader";

const TaskChat = ({ currentTask }: { currentTask: Task }) => {
  const { taskMessages, sendTaskMessage, loadTaskMessages, setActiveChat } =
    useChat();
  const { subscribeToTask, unsubscribeFromTask } = useWebSocketContext();
  const { workspaceSelected } = useChannel();
  const [newMessage, setNewMessage] = useState("");
  const [taskThread, setTaskThread] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const getTaskThreadAwait = async () => {
    if (workspaceSelected) {
      const thread = await getTaskThread(workspaceSelected, currentTask.id);
      if (thread) {
        setTaskThread(thread.id);
        return thread.id;
      }
    }
    return null;
  };

  useEffect(() => {
    let mounted = true;

    (async () => {
      setLoading(true);
      const threadId = await getTaskThreadAwait();

      if (threadId && mounted) {
        subscribeToTask(threadId);

        if (!taskMessages[threadId]) {
          await loadTaskMessages(threadId);
        }

        setActiveChat("task", threadId);
        setLoading(false);
      } else {
        setLoading(false);
      }
    })();

    return () => {
      if (taskThread) unsubscribeFromTask(taskThread);
      mounted = false;
      setActiveChat(null, null);
    };
  }, [currentTask.id, workspaceSelected]);

  const handleSendMessage = () => {
    if (newMessage.trim() === "") return;
    if (taskThread) {
      sendTaskMessage(taskThread, newMessage);
    }
    setNewMessage("");
  };

  const messages = taskThread ? taskMessages[taskThread] || [] : [];

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  return (
    <div className="flex flex-col relative h-155 overflow-hidden">
      {currentTask.assignee_id && (
        <div className="flex px-6 items-start gap-3 border-b border-gray-200 mb-6 pb-4">
          <img
            src={profilePlaceholder}
            alt={"User"}
            className="w-10 h-10 rounded-full object-cover"
          />
          <div className="flex-1">
            <div className="text-sm">
              <span className="font-semibold">Channel Manager</span> assigned{" "}
              <span className="font-semibold">{currentTask.name}</span>
            </div>
            <div className="text-xs text-gray-500 italic mt-1">
              {new Date(currentTask.created_at).toLocaleDateString("en-US", {
                year: "numeric",
                month: "short",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </div>
          </div>
        </div>
      )}

      {/* Lista de mensajes o loader */}
      <div className="flex-1 overflow-y-auto px-6 pb-20">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <CircularLoader />
          </div>
        ) : messages.length === 0 ? (
          <p className="text-gray-400 mt-4">No messages yet</p>
        ) : (
          <div className="w-full flex flex-col">
            {messages.map((msg: any) => {
              const isSpecial = msg.type && msg.type !== "chat";

              const typeLabels: Record<string, string> = {
                delivery: "New Delivery",
                request_modification: "Request modification",
                approved: "Approved",
              };

              return (
                <div key={msg.id} className="w-full">
                  {/* Pill centrada si es especial */}
                  {isSpecial && (
                    <div className="flex justify-center my-4">
                      <div
                        className={`
              px-4 py-1 rounded-full text-sm font-medium
              ${
                msg.type === "delivery"
                  ? "bg-blue-50 text-blue-600 border border-blue-200"
                  : ""
              }
              ${
                msg.type === "request_modification"
                  ? "bg-yellow-50 text-yellow-600 border border-yellow-200"
                  : ""
              }
              ${
                msg.type === "approved"
                  ? "bg-green-50 text-green-600 border border-green-200"
                  : ""
              }
              ${
                !["delivery", "request_modification", "approved"].includes(
                  msg.type
                )
                  ? "bg-gray-100 text-gray-600 border border-gray-200"
                  : ""
              }
            `}
                      >
                        {typeLabels[msg.type] ||
                          msg.type.charAt(0).toUpperCase() + msg.type.slice(1)}
                      </div>
                    </div>
                  )}

                  {/* Mensaje normal (siempre) */}
                  <div className="flex items-start gap-3 mb-4">
                    <img
                      src={msg.sender_profile_picture || profilePlaceholder}
                      alt={msg.sender_name}
                      className="w-8 h-8 rounded-full object-cover"
                    />
                    <div>
                      <div className="text-sm font-semibold">
                        {msg.sender_name}
                      </div>
                      <div className="text-sm">{msg.content}</div>
                      <div className="text-xs text-gray-500 italic mt-1">
                        {new Date(msg.created_at).toLocaleString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}

            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input para enviar mensaje */}
      <div className="mt-4 flex bg-white bottom-0 absolute w-full px-6 pb-1 pt-4 gap-2 border-t border-gray-200">
        {currentTask.status_id !== 5 ? (
          <>
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
              className="flex-1 rounded-full border border-gray-200 px-4 py-2 text-gray-700 bg-gray-100"
              placeholder="Send a message..."
            />
            <button
              onClick={handleSendMessage}
              className="bg-[#FF3B1D] text-white px-6 py-2 rounded-full font-semibold cursor-pointer"
            >
              Send
            </button>
          </>
        ) : (
          <>
            <div className="text-center w-full">
              <p className="text-center font-semibold text-gray-700 text-xl">
                Chat ended because the task is completed
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default TaskChat;
