import { useEffect, useState } from "react";
import { Link, ExternalLink } from "lucide-react";
import AttachmentPill from "../molecules/AttachmentPill";
import ButtonRed from "../atoms/ButtonRed";
import ButtonWhite from "../atoms/ButtonWhite";
import { useDelivery } from "../../hooks/useDelivery";
import profilePlaceholder from "../../assets/profile-placeholder.png";
import { useToast } from "../../hooks/useToast";
import { useChannel } from "../../contexts/ChannelContext";
import InputString from "../atoms/InputString";
import { getTaskThread } from "../../services/chat.service";
import { useChat } from "../../contexts/ChatContext";
import { useWebSocketContext } from "../../contexts/WebSocketContext";
import dayjs from "dayjs";
const ProjectTaskDeliver = ({
  task_id,
  status_id,
  title,
  project,
}: {
  task_id: number | undefined;
  status_id: number | undefined;
  title: string | undefined;
  project: string | undefined;
}) => {
  const {
    setTaskId,
    taskDeliver,
    aprove,
    requestModification,
    setShouldFetch,
    refetchDelivery,
  } = useDelivery();
  const { taskMessages, loadTaskMessages, setActiveChat } = useChat();
  const { subscribeToTask, unsubscribeFromTask } = useWebSocketContext();
  const { showToast } = useToast();
  const { workspaceSelected } = useChannel();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [openRequest, setOpenRequest] = useState<boolean>(false);
  const [text, setText] = useState<string>("");
  const [isSucces, setIsSucces] = useState<boolean>(false);
  const [, setLoading] = useState<boolean>(false);
  const [taskThread, setTaskThread] = useState<number | null>(null);
  const [isLoadingReq, setIsLoadingReq] = useState<boolean>(false);
  const [isSuccesReq, setIsSuccesReq] = useState<boolean>(false);
  const [localStatusId, setLocalStatusId] = useState<number | undefined>(
    status_id
  );

  useEffect(() => {
    setTaskId(task_id);
  }, []);

  useEffect(() => {
    setShouldFetch(true);
    setLocalStatusId(status_id);

    return () => {
      setShouldFetch(false);
    };
  }, [status_id]);

  const getTaskThreadAwait = async () => {
    if (workspaceSelected && task_id) {
      const thread = await getTaskThread(workspaceSelected, task_id);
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
  }, [task_id, workspaceSelected]);

  const hasAttachments = taskDeliver && taskDeliver?.attachments.length > 0;
  const hasLinks = taskDeliver && taskDeliver?.external_links.length > 0;

  const handleApprove = async () => {
    setIsLoading(true);
    try {
      await aprove();
      setIsLoading(false);
      setIsSucces(true);
      refetchDelivery();
      setLocalStatusId(5);
      showToast({
        type: "success",
        title: "Delivery approved",
        description: "The delivery was approved successfully!",
      });
    } catch (error) {
      setIsLoading(false);
      showToast({
        type: "error",
        title: "Delivery error",
        description: "The delivery could not be approved.",
      });
    }
  };

  const handleRequest = async () => {
    setIsLoadingReq(true);
    try {
      await requestModification(text);
      refetchDelivery();
      setLocalStatusId(4);
      setIsLoadingReq(false);
      setIsSuccesReq(true);
      showToast({
        type: "success",
        title: "Modification requested",
        description: "The modification has been requested successfully!",
      });
      setOpenRequest(false);
    } catch (error) {
      setIsLoadingReq(false);
      showToast({
        type: "error",
        title: "Request error",
        description: "The modification request could not be completed.",
      });
    }
  };

  if (!taskDeliver || (!hasAttachments && !hasLinks)) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-center">
          <p className="text-gray-500 text-lg">Waiting for delivery</p>
        </div>
      </div>
    );
  }

  const formattedDate = taskDeliver.created_at
    ? dayjs(taskDeliver.created_at).format("MMM D")
    : "Non date";

  return (
    <>
      <div className="bg-[#EAFBFF] rounded-tr-full rounded-br-full px-4 py-1 max-w-[100px]">
        {formattedDate}
      </div>

      <div className="flex gap-x-7 ml-8 items-start my-5">
        <div>
          <img
            src={taskDeliver?.user?.profile_picture || profilePlaceholder}
            alt={taskDeliver?.user?.name || "User image"}
            className="w-15 h-15 rounded-full object-cover"
          />
        </div>
        <div className="flex flex-col gap-y-3">
          <p className="mt-4">
            <span className="font-semibold">{taskDeliver?.user?.name}</span> has
            delivered <span className="font-semibold">{title}</span> in{" "}
            <span className="font-semibold">{project}</span> for review:
          </p>
          <p className="mb-6 italic">{taskDeliver.text}</p>

          {hasAttachments && (
            <div className="max-w-[400px]">
              <p className="inter-semibold">Attachments</p>
              <ul className="mb-7 flex flex-col gap-y-3 mt-3">
                {taskDeliver?.attachments.map((file, index) => (
                  <li key={index}>
                    <AttachmentPill attachment={file} />
                  </li>
                ))}
              </ul>
            </div>
          )}

          {hasLinks && (
            <div className="max-w-[400px]">
              <p className="inter-semibold">Links</p>
              <ul className="mb-7 flex flex-col gap-y-3 mt-3">
                {taskDeliver?.external_links.map((link, index) => (
                  <li
                    className="p-1 px-4 justify-between gap-x-4 border border-[#d1d1d1] items-center rounded-full flex"
                    key={index}
                  >
                    <div className="flex items-center gap-x-4">
                      <Link />
                      <div className="text-sm">
                        <p className="line-clamp-1">{link.url_description}</p>
                        <p className="text-xs line-clamp-1 opacity-75">
                          {link.url}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-x-2">
                      <a
                        target="_blank"
                        href={
                          link.url.startsWith("http")
                            ? link.url
                            : `https://${link.url}`
                        }
                        className="cursor-pointer"
                      >
                        <ExternalLink size={15} color="red" />
                      </a>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {localStatusId === 4 && (taskDeliver?.req_text || text) ? (
            <div className="bg-gray-300/10 mb-4 border-[#d1d1d1] border rounded-2xl">
              <p className="font-semibold border-b p-2 px-4 border-[#d1d1d1]">
                Modification Requested
              </p>
              <p className="p-4">{taskDeliver?.req_text || text}</p>
            </div>
          ) : null}

          <div className="flex items-center gap-x-5">
            {localStatusId === 4 ? (
              <ButtonWhite w={"w-60"} h={"h-10"} disabled>
                Modification Requested
              </ButtonWhite>
            ) : localStatusId !== 5 && !isSucces ? (
              <>
                <ButtonWhite
                  load={isLoadingReq}
                  succes={isSuccesReq}
                  onClick={() => setOpenRequest(!openRequest)}
                  w={"w-60"}
                  h={"h-10"}
                >
                  {!openRequest
                    ? "Request Modification"
                    : "Cancel Request Modification"}
                </ButtonWhite>

                <ButtonRed
                  load={isLoading}
                  succes={isSucces}
                  click={handleApprove}
                  w={"w-60"}
                  h={"h-10"}
                >
                  Approve Delivery
                </ButtonRed>
              </>
            ) : (
              <ButtonRed w={"w-60"} h={"h-10"} color="green" disabled>
                Approved
              </ButtonRed>
            )}
          </div>

          {openRequest && (
            <>
              <div className=" pt-4">
                <InputString
                  asTextarea
                  type="text"
                  label="Request message"
                  placeholder="Enter the text here"
                  rows={4}
                  value={text}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setText(e.target.value)
                  }
                />
                <ButtonRed
                  load={isLoading}
                  succes={isSucces}
                  click={handleRequest}
                  w={"w-70 mt-5"}
                  h={"h-10"}
                >
                  Send Request Modification
                </ButtonRed>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
};

export default ProjectTaskDeliver;
