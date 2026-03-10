import React, { useState, useEffect } from "react";
import {
  get_invites,
  accept_invite,
} from "../../services/channels-invites.service";
import { useToast } from "../../hooks/useToast";
import ButtonRed from "../atoms/ButtonRed";
import ButtonWhite from "../atoms/ButtonWhite";
import { GitPullRequestClosed } from "lucide-react";
import dayjs from "dayjs";
import SettingsTabLoader from "../molecules/SettingsTabLoader";

interface Channel {
  id: number;
  logo?: string;
  channel_name: string;
}

interface Invite {
  id: number;
  user_invited_email: string;
  workspace_channel_id: number;
  invite_token: string;
  status: string;
  workspace_channel?: Channel;
  channel_name?: string;
  created_at: string;
  expires_at: string;
  updated_at: string;
}

const InvitesActions: React.FC = () => {
  const [invites, setInvites] = useState<Invite[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [processingId, setProcessingId] = useState<number | null>(null);
  const { showToast } = useToast();

  const fetchInvites = async () => {
    setIsLoading(true);
    try {
      const response = await get_invites();
      setInvites(response);
    } catch (error) {
      showToast({
        type: "error",
        title: "Error receiving invites",
        description:
          "There was a problem retrieving the invites. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchInvites();
  }, []);

  const handleInvite = async (
    code: string,
    type: "accept" | "decline",
    channel: string = "Channel"
  ) => {
    try {
      const current = invites.find((i) => i.invite_token === code);
      setProcessingId(current?.id ?? null);

      await accept_invite(code, type);

      showToast({
        type: "success",
        title: type === "accept" ? "Invite accepted" : "Invite declined",
        description:
          type === "accept"
            ? `You have successfully joined ${channel}.`
            : `You have denied the invite to ${channel}.`,
      });

      // Refrescar la lista (o podrías remover el ítem localmente)
      await fetchInvites();
    } catch (error) {
      showToast({
        type: "error",
        title: "Error with the invite",
        description: "Something went wrong. Please try again.",
      });
    } finally {
      setProcessingId(null);
    }
  };

  if (isLoading) {
    return (
      <SettingsTabLoader
        title="Invites"
        description="Here you can review and respond to channels invitations you've received."
      />
    );
  }

  return (
    <div className="bg-white rounded-3xl border border-[#E7E7E7] overflow-hidden">
      <div className="px-8 py-6 border-b border-[#E7E7E7]">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-800">Invites</h2>
            <p className="text-sm text-gray-500 mt-1">
              Here you can review and respond to channels invitations you've
              received.
            </p>
          </div>
        </div>
      </div>

      <div className="px-8 py-6">
        <div className="border border-[#E7E7E7] rounded-xl overflow-hidden">
          {invites.length > 0 ? (
            <div className="flex flex-col w-full text-sm gap-y-2 text-gray-700 h-[440px] overflow-y-auto">
              {invites.map((invite) => {
                const channelName = invite?.channel_name ?? "Channel";
                const logo =
                  invite?.workspace_channel?.logo || "/default-avatar.png";
                const isProcessing = processingId === invite.id;

                return (
                  <div
                    key={invite?.id}
                    className="flex gap-4 items-center p-6 border-b border-[#E7E7E7] hover:bg-gray-50 transition-colors"
                  >
                    {/* Logo */}
                    <img
                      src={logo}
                      alt={channelName}
                      className="w-12 h-12 rounded-full object-cover border border-[#E7E7E7]"
                    />

                    {/* Content + Buttons horizontal */}
                    <div className="flex justify-between items-center w-full">
                      {/* Text */}
                      <div className="flex flex-col">
                        <p className="font-medium text-gray-800">
                          You were invited to <strong>{channelName}</strong>
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          Invited as: {invite?.user_invited_email}
                        </p>
                        <p className="text-xs text-gray-400 mt-1">
                          Sent on:{" "}
                          {dayjs(invite?.created_at).format("MMM D, YYYY")}
                        </p>
                      </div>

                      {/* Buttons */}
                      <div className="flex gap-3 ml-4">
                        <div
                          onClick={() =>
                            !isProcessing &&
                            handleInvite(
                              invite?.invite_token,
                              "accept",
                              channelName
                            )
                          }
                        >
                          <ButtonRed h="h-8" w="w-20" disabled={isProcessing}>
                            {isProcessing ? "..." : "Accept"}
                          </ButtonRed>
                        </div>
                        <div
                          onClick={() =>
                            !isProcessing &&
                            handleInvite(
                              invite?.invite_token,
                              "decline",
                              channelName
                            )
                          }
                        >
                          <ButtonWhite h="h-8" w="w-20" disabled={isProcessing}>
                            {isProcessing ? "..." : "Decline"}
                          </ButtonWhite>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col w-full text-base text-gray-400 items-center h-[440px] justify-center">
              <GitPullRequestClosed
                strokeWidth={1.2}
                width={64}
                className="mb-4 text-gray-300"
              />
              <p className="text-center text-sm text-gray-500 px-6">
                You don't have any pending invitations at the moment.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default InvitesActions;
