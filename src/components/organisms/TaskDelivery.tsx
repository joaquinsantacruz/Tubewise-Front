import { Plus, Upload, Link, ExternalLink, Trash2 } from "lucide-react";
import { Fragment } from "react";
import { Transition } from "@headlessui/react";
import AttachmentPill from "../molecules/AttachmentPill";
import InputString from "../atoms/InputString";
import ButtonWhite from "../atoms/ButtonWhite";
import AddLinkDelivery from "./AddLinkDelivery";
import profilePlaceholder from "../../assets/profile-placeholder.png";
import AddAttachment from "./AddAttachment";
import ButtonRed from "../atoms/ButtonRed";
import { useEffect, useState } from "react";
import { useChannel } from "../../contexts/ChannelContext";
import { useModal } from "../../hooks/useModal";
import { useDelivery } from "../../hooks/useDelivery";
import { useToast } from "../../hooks/useToast";
import { approve_delivery } from "../../services/tasks.service";
import { useChat } from "../../contexts/ChatContext";
import { useWebSocketContext } from "../../contexts/WebSocketContext";
import dayjs from "dayjs";
import { getTaskThread } from "../../services/chat.service";
const TaskDelivery = ({
  task_id,
  title,
  project,
  status_id,
}: {
  task_id: number;
  title: string;
  project: string | undefined;
  status_id: number;
}) => {
  const { taskMessages, loadTaskMessages, setActiveChat } =
    useChat();
  const { subscribeToTask, unsubscribeFromTask } = useWebSocketContext();
  const [delivery, setDelivery] = useState<boolean>(false);
  const [modify, setModify] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSucces, setIsSucces] = useState<boolean>(false);
  const [, setLoading] = useState<boolean>(false);
  const [localStatusId, setLocalStatusId] = useState<number | undefined>(
    status_id
  );
  const { showToast } = useToast();
  const { channelRole, workspaceSelected } = useChannel();
  const {
    setShouldFetch,
    deliveryData,
    setText,
    resetDelivery,
    submitDelivery,
    refetchDelivery,
    setTaskId,
    removeAttachment,
    removeLink,
    taskDeliver,
  } = useDelivery();
  const [show, setShow] = useState<boolean>(false);
  const { closeModal, openModal } = useModal();
  const [taskThread, setTaskThread] = useState<number | null>(null);
  const handleDelivery = () => {
    setDelivery(true);
    setTimeout(() => setShow(true), 0);
  };
  const handleModDelivery = () => {
    setDelivery(true);
    setModify(true);
    setTimeout(() => setShow(true), 0);
  };
  const handleCancelDelivery = () => {
    setDelivery(false);
    setModify(false);
    setTimeout(() => setShow(false), 0);
  };

  const handleLink = () => {
    closeModal();
    openModal("Add Link", <AddLinkDelivery />);
  };
  const handleAttachment = () => {
    closeModal();
    openModal("Upload attachment", <AddAttachment />);
  };

  const getTaskThreadAwait = async () => {
    if (workspaceSelected) {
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
      setActiveChat(null, null)
    };
  }, [task_id, workspaceSelected]);

  const handleSubmit = async () => {
    setIsLoading(true);
    try {
      await submitDelivery(task_id);
      if (channelRole === "channel_manager") {
        await approve_delivery(task_id);
      }
      refetchDelivery();
      setIsSucces(true);
      resetDelivery();
      showToast({
        type: "success",
        title: "Delivery sent",
        description: `Your delivery was sent successfully!`,
      });
      setLocalStatusId(3);
      setDelivery(false);
    } catch (error) {
      setIsSucces(false);

      const message =
        error instanceof Error ? error.message : "Your delivery wasn't sent.";

      showToast({
        type: "error",
        title: "Delivery error",
        description: message,
      });
    } finally {
      setIsLoading(false);
    }
  };
  useEffect(() => {
    setShouldFetch(true);

    return () => {
      setShouldFetch(false);
    };
  }, []);

  useEffect(() => {
    setTaskId(task_id);
  }, []);

  const formattedDate = taskDeliver?.created_at
    ? dayjs(taskDeliver.created_at).format("MMM D")
    : "Non date";

  return (
    <div>
      <>
        {(taskDeliver && taskDeliver?.attachments.length > 0) ||
        (taskDeliver && taskDeliver?.external_links.length > 0) ? (
          <div>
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
                  <span className="font-semibold">
                    {taskDeliver?.user?.name}
                  </span>{" "}
                  has delivered <span className="font-semibold">{title}</span>{" "}
                  in <span className="font-semibold">{project}</span> for
                  review:
                </p>
                <p className="mb-6 italic">{taskDeliver.text}</p>

                {taskDeliver?.attachments &&
                taskDeliver.attachments.length > 0 ? (
                  <>
                    <div className="max-w-[400px]">
                      <p className="inter-semibold">Attachments</p>
                      <ul className="mb-7 flex flex-col gap-y-3 mt-3">
                        {taskDeliver.attachments.map((file, index) => (
                          <li key={index}>
                            <AttachmentPill attachment={file} />
                          </li>
                        ))}
                      </ul>
                    </div>
                  </>
                ) : (
                  <></>
                )}

                {taskDeliver?.external_links &&
                taskDeliver.external_links.length > 0 ? (
                  <>
                    <div className="max-w-[400px]">
                      <p className="inter-semibold">Links</p>
                      <ul className="mb-7 flex flex-col gap-y-3 mt-3">
                        {taskDeliver.external_links.map((link, index) => (
                          <li
                            className="p-1 px-4 justify-between gap-x-4 border border-[#d1d1d1] items-center rounded-full flex"
                            key={index}
                          >
                            <div className="flex items-center gap-x-4">
                              <Link />
                              <div className="text-sm">
                                <p className="line-clamp-1">
                                  {link.url_description}
                                </p>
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
                  </>
                ) : (
                  <></>
                )}
                {localStatusId === 4 && taskDeliver?.req_text ? (
                  <>
                    <div className="bg-gray-300/10 mb-4 border-[#d1d1d1] border  rounded-2xl">
                      <p className="font-semibold border-b p-2 px-4 border-[#d1d1d1]">
                        Modification Requested
                      </p>
                      <p className="p-4">{taskDeliver.req_text}</p>
                    </div>
                    <div className="mb-4">
                      {!delivery ? (
                        <>
                          {" "}
                          <ButtonRed
                            click={handleModDelivery}
                            h={"h-10"}
                            w="w-48"
                          >
                            <Plus /> Add Modification
                          </ButtonRed>
                        </>
                      ) : (
                        <>
                          <ButtonRed
                            click={handleCancelDelivery}
                            h={"h-10"}
                            w="w-44"
                          >
                            Cancel Modification
                          </ButtonRed>
                        </>
                      )}
                    </div>
                  </>
                ) : (
                  <></>
                )}
              </div>
            </div>
          </div>
        ) : (
          <>
            <>
              {!delivery && (
                <div className="px-8">
                  <ButtonRed click={handleDelivery} h={"h-10"} w="w-34">
                    <Plus /> Add Delivery
                  </ButtonRed>
                </div>
              )}
            </>
          </>
        )}
      </>

      <>
        {delivery && (
          <Transition
            as={Fragment}
            show={show}
            enter="transition ease-out duration-300"
            enterFrom="opacity-0 translate-y-3"
            enterTo="opacity-100 translate-y-0"
            leave="transition ease-in duration-200"
            leaveFrom="opacity-100 translate-y-0"
            leaveTo="opacity-0 translate-y-3"
          >
            <div className={`${modify ? "ml-30" : "ml-10"}  max-w-[600px]`}>
              <div className="pb-4">
                <InputString
                  asTextarea
                  type="text"
                  label="Message"
                  placeholder="Enter the text here"
                  rows={4}
                  value={deliveryData.text}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setText(e.target.value)
                  }
                />
              </div>

              {deliveryData.attachments &&
              deliveryData.attachments.length > 0 ? (
                <>
                  <div className="max-w-[400px]">
                    <p className="inter-semibold">Attachments</p>
                    <ul className="mb-7 flex flex-col gap-y-3 mt-3">
                      {deliveryData.attachments.map((file, index) => (
                        <li key={index}>
                          <AttachmentPill
                            file={file}
                            remove={() => removeAttachment(index)}
                          />
                        </li>
                      ))}
                    </ul>
                  </div>
                </>
              ) : null}

              {deliveryData.links && deliveryData.links.length > 0 ? (
                <>
                  <div className="max-w-[400px]">
                    <p className="inter-semibold">Links</p>
                    <ul className="mb-7 flex flex-col gap-y-3 mt-3">
                      {deliveryData.links.map((link, index) => (
                        <li
                          className="p-1 px-4 justify-between gap-x-4 border border-[#d1d1d1] items-center rounded-full flex"
                          key={index}
                        >
                          <div className="flex items-center gap-x-4">
                            <Link />
                            <div className="text-sm">
                              <p className="line-clamp-1">
                                {link.url_description}
                              </p>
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
                            <Trash2
                              className="cursor-pointer"
                              onClick={() => removeLink(index)}
                              size={15}
                              color="red"
                            />
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                </>
              ) : null}

              <div className="pb-4 flex items-center justify-between gap-x-2.5">
                <div className=" flex items-center gap-x-2.5">
                  <ButtonRed
                    click={handleAttachment}
                    h={"h-10"}
                    color="#333333"
                    w="w-45"
                  >
                    <Upload size={20} />
                    Add attachment
                  </ButtonRed>
                  <ButtonWhite onClick={handleLink} h={"h-10"} w="w-35">
                    <Link size={20} />
                    Add Link
                  </ButtonWhite>
                </div>

                <ButtonRed
                  load={isLoading}
                  succes={isSucces}
                  click={handleSubmit}
                  h={"h-10"}
                  w="w-34"
                >
                  Submit Delivery
                </ButtonRed>
              </div>

              {localStatusId !== 4 && (
                <>
                  <ButtonRed click={handleCancelDelivery} h={"h-10"} w="w-34">
                    Cancel Delivery
                  </ButtonRed>
                </>
              )}
            </div>
          </Transition>
        )}
      </>
    </div>
  );
};

export default TaskDelivery;
