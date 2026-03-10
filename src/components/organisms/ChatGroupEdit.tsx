import ButtonRed from "../atoms/ButtonRed";
import { useEffect, useState } from "react";
import { useModal } from "../../hooks/useModal";
import ErrorMessage from "../atoms/ErrorMessage";
import ButtonWhite from "../atoms/ButtonWhite";
import { useChannel } from "../../contexts/ChannelContext";
import { useChat } from "../../contexts/ChatContext";
import InputString from "../atoms/InputString";

interface ChatGroupEditProps {
  id: number | null;
  title: string;
}

interface UpdateGroupPayload {
  name: string;
}

const ChatGroupEdit: React.FC<ChatGroupEditProps> = ({ id, title }) => {
  const { updateGroupChat } = useChat();
  const [isLoading, setIsLoading] = useState(false);
  const [isUpdated, setIsUpdated] = useState(false);
  const [payload, setPayload] = useState<UpdateGroupPayload>({
    name: "",
  });
  const { workspaceSelected } = useChannel();
  const { closeModal } = useModal();
  const [error, setError] = useState("");

  const handleUpdate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      if (!workspaceSelected) {
        setError("Something went wrong while updating the Chat group.");
        return;
      }
      if (!id) {
        setError("Something went wrong while updating the Chat group.");
        return;
      }
      if (!payload.name.trim()) {
        setError("The chat group title cannot be empty.");
        return;
      }

      await updateGroupChat({
        workspaceId: workspaceSelected,
        groupId: id,
        payload,
      });

      setIsUpdated(true);
      closeModal();
    } catch (err) {
      setError("Something went wrong while updating the Chat group.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!title) return;

    setPayload({
      name: title.startsWith("# ") ? title.slice(2) : title,
    });
  }, [title]);

  if (isUpdated) {
    return (
      <div className="p-4 text-green-600 text-center">
        Chat group edited successfully.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-y-4 mt-10">
      {error && <ErrorMessage>{error}</ErrorMessage>}

      <form
        onSubmit={handleUpdate}
        className="flex flex-col justify-end gap-x-2"
      >
        <div className="gap-y-2 mb-10 text-sm">
          <InputString
            label="Title"
            name="title"
            value={payload.name}
            type="text"
            onChange={(e: any) =>
              setPayload({ ...payload, name: e.target.value })
            }
          />
        </div>
        <div className="flex justify-end gap-x-2">
          <ButtonWhite h="h-9" w="w-30" onClick={closeModal}>
            Cancel
          </ButtonWhite>
          <ButtonRed
            load={isLoading}
            succes={isUpdated}
            h="h-9"
            w="w-40"
            disabled={!payload.name.trim()}
          >
            Edit Chat group
          </ButtonRed>
        </div>
      </form>
    </div>
  );
};

export default ChatGroupEdit;
