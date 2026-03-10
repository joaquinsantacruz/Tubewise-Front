import React, { useState, type MouseEvent } from "react";
import { send_invite } from "../../services/channels-invites.service";
import { useChannel } from "../../contexts/ChannelContext";
import { useToast } from "../../hooks/useToast";
import profilePlaceholder from "../../assets/profile-placeholder.png";
import type { AxiosError } from "axios";
interface UserToInviteProps {
  name: string;
  email: string;
  invite: boolean;
  profile_picture?: string;
}

const UserToInvite: React.FC<UserToInviteProps> = ({
  name,
  email,
  invite,
  profile_picture,
}) => {
  //   const { channelsSelected } = useChannel();
  const [sending, setSending] = useState<boolean>(false);
  const [sent, setSent] = useState<boolean>(false);
  const { channelsSelected, channelRole } = useChannel();
  const { showToast } = useToast();

  const sendInvite = async (e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();

    if (channelRole !== "channel_manager") return;

    setSending(true);
    if (!channelsSelected) {
      return;
    }
    try {
      await send_invite(email, channelsSelected?.id);
      setSent(true);
      showToast({
        type: "success",
        title: "User invited",
        description: `Your invite was successfully sent!`,
      });
    } catch (error) {
      const axiosError = error as AxiosError<{ detail: string }>;
      const detail =
        axiosError?.response?.data?.detail ||
        "Something went wrong. Please try again.";
      console.error("Error sending invite:", error);
      showToast({
        type: "error",
        title: "Invite error",
        description: detail,
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        {profile_picture ? (
          <div className="h-10 w-10 rounded-full overflow-hidden">
            <img src={profile_picture || profilePlaceholder} className="object-cover" alt="" />
          </div>
        ) : (
          <div className="h-10 w-10 rounded-full overflow-hidden">
            <img src={profilePlaceholder} className="object-contain" alt="" />
          </div>
        )}
        <div className="flex text-sm flex-col">
          <p>{name}</p>
          <p className="text-xs opacity-65">{email}</p>
        </div>
      </div>

      {!sent && !invite ? (
        !sending ? (
          <button
            onClick={sendInvite}
            className="px-4 py-1 cursor-pointer hover:text-white hover:bg-[#FA280F] hover:border-[#FF3F28] transition-all text-sm opacity-90 border-[#D1D1D1] border rounded-lg"
          >
            Invite
          </button>
        ) : (
          <div className="px-4 py-1 text-white bg-[#FA280F] border-[#FF3F28] transition-all text-sm opacity-90 border rounded-lg">
            Sending...
          </div>
        )
      ) : (
        <div className="px-4 py-1 text-white bg-emerald-600 border-emerald-600 transition-all text-sm opacity-90 border rounded-lg">
          Sent
        </div>
      )}
    </div>
  );
};

export default UserToInvite;
