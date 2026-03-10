import ButtonRed from "../atoms/ButtonRed";
import ButtonWhite from "../atoms/ButtonWhite";
import { remove_user_channel } from "../../services/channels.service";
import { useModal } from "../../hooks/useModal";
import { useChannel } from "../../contexts/ChannelContext";
import { useState } from "react";
import { useToast } from "../../hooks/useToast";

const RemoveUserChannel = ({
  username,
  user_id,
}: {
  username: string;
  user_id: number;
}) => {
  const { closeModal } = useModal();
  const { channelsSelected } = useChannel();
  const { showToast } = useToast();
  const [isSuscces, setIsSuccess] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleRemove = async () => {
    if (!channelsSelected) return;
    setIsLoading(true);
    try {
      await remove_user_channel(channelsSelected?.id, user_id);
      setIsLoading(false);
      setIsSuccess(true);
      showToast({
        type: "success",
        title: "Channel user removed",
        description: `The user was successfully removed from the channel.`,
      });
      closeModal();
    } catch (error) {
      setIsLoading(false);
      showToast({
        type: "error",
        title: "Error removing channel user",
        description: "We couldn't remove the user. Please try again later.",
      });
      closeModal();
    }
  };
  return (
    <div className="py-4">
      <p className="text-center py-2">
        Are you sure you want to remove{" "}
        <span className="inter-semibold">{username}</span> from the channel?
        They will lose access immediately and won't be able to rejoin unless
        invited again.
      </p>

      <div className="flex mt-5 gap-x-3 justify-end">
        <ButtonWhite onClick={closeModal} w="w-30" h="h-9">
          Cancel
        </ButtonWhite>
        <ButtonRed
          load={isLoading}
          succes={isSuscces}
          click={handleRemove}
          w="w-30"
          h="h-9"
        >
          Remove
        </ButtonRed>
      </div>
    </div>
  );
};

export default RemoveUserChannel;
