import ButtonRed from "../atoms/ButtonRed";
import { useState } from "react";
import { useModal } from "../../hooks/useModal";
import ErrorMessage from "../atoms/ErrorMessage";
import ButtonWhite from "../atoms/ButtonWhite";
import { useChannel } from "../../contexts/ChannelContext";
import { useChat } from "../../contexts/ChatContext";

interface IdeasDeleteProps {
  id: number | null;
  title: string;
}

const ChatGroupDelete: React.FC<IdeasDeleteProps> = ({ id, title }) => {
  const {deleteGroupChat, setActiveChat} = useChat();
  const [isLoading, setIsLoading] = useState(false);
  const [isDeleted, setIsDeleted] = useState(false);
  const { workspaceSelected } = useChannel();
  const { closeModal } = useModal();
  const [error, setError] = useState("");
  const handleDelete = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      if (!workspaceSelected) {
        setError("Something went wrong while deleting the Chat group.");
        return;
      }
      if (!id) {
        setError("Something went wrong while deleting the Chat group.");
        return;
      }
      await deleteGroupChat(id);
      setIsDeleted(true);

      setActiveChat(null, null);
      closeModal();
    } catch (err) {
      console.error(err);
      setError("Something went wrong while deleting the Chat group.");
    } finally {
      setIsLoading(false);
    }
  };

  if (isDeleted) {
    return (
      <div className="p-4 text-green-600 text-center">
        Chat group deleted successfully.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-y-4 mt-10">
      {error && <ErrorMessage>{error}</ErrorMessage>}
      <div className="flex flex-col gap-y-2 text-sm">
        <p>{title}</p>
      </div>

      <form
        onSubmit={handleDelete}
        className="flex w-full mt-5 justify-end gap-x-2"
      >
        <ButtonWhite h="h-9" w="w-30" onClick={closeModal}>
          Cancel
        </ButtonWhite>
        <ButtonRed load={isLoading} succes={isDeleted} h="h-9" w="w-40">
          Delete Chat group
        </ButtonRed>
      </form>
    </div>
  );
};

export default ChatGroupDelete;
