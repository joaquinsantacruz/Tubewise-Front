import React, { useState, useEffect } from "react";
import { useChannel } from "../../../contexts/ChannelContext";
import UserToInvite from "../UserToInvite";
import { get_users_by_name } from "../../../services/user.service";
import { get_invites_of_channel } from "../../../services/channels-invites.service";
import CircularLoader from "../../atoms/Loaders/CircularLoader";
interface Member {
  id: number;
  name: string;
  role: string;
  profile_picture?: string;
  email: string;
}

interface Invite {
  id: number;
  user_invited_email: string;
  workspace_channel_id: number;
  status: string;
  created_at: string;
  expires_at: string;
  updated_at: string;
}

interface UserResult {
  id: number;
  name: string;
  email: string;
  profile_picture?: string;
  invited?: boolean;
}

interface SearchResultUserToInviteProps {
  user: string;
  usersInChannel: Member[];
}

const SearchResultUserToInvite: React.FC<SearchResultUserToInviteProps> = ({
  user,
  usersInChannel,
}) => {
  const { channelsSelected } = useChannel();
  const [results, setResults] = useState<UserResult[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [invitedEmails, setInvitedEmails] = useState<string[]>([]);

  // Obtener emails de invitados con estado "pending"
  useEffect(() => {
    const fetchInvites = async () => {
      try {
        const response: Invite[] = await get_invites_of_channel(
          channelsSelected?.id
        );
        const emails = response
          .filter((invite) => invite.status === "Pending")
          .map((invite) => invite.user_invited_email);

        setInvitedEmails(emails);
      } catch (error) {
        console.error("Error fetching invites:", error);
      }
    };

    if (channelsSelected?.id) {
      fetchInvites();
    }
  }, [channelsSelected?.id]);

  useEffect(() => {
    const search = async () => {
      try {
        setLoading(true);
        const response = await get_users_by_name(user);

        const filtered = response.filter(
          (result: UserResult) =>
            !usersInChannel.some((member) => member.id === result.id)
        );

        const enriched = filtered.map((user: UserResult) => ({
          ...user,
          invited: invitedEmails.includes(user.email),
        }));

        setResults(enriched);
      } catch (error: any) {
        setResults([]);
        console.error("Search failed:", error?.message || error);
      } finally {
        setLoading(false);
      }
    };

    const delayDebounce = setTimeout(() => {
      if (user.trim()) {
        search();
      } else {
        setResults([]);
      }
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [user, channelsSelected?.id, invitedEmails, usersInChannel]);

  return (
    <div className="border rounded-3xl p-4 min-h-60 h-full border-gray-400 bg-white z-50">
      <p className="text-xl inter-semibold">Results</p>
      <div className="h-full">
        {loading ? (
        <div className="flex items-center justify-center h-40">
           <CircularLoader />
        </div>
        ) : results.length > 0 ? (
          results
            .filter(
              (result) =>
                !usersInChannel.some((member) => member.id === result.id)
            )

            .map((result) => (
              <div className="my-2" key={result.id}>
                <UserToInvite
                  name={result.name}
                  profile_picture={result.profile_picture}
                  invite={result.invited ?? false}
                  email={result.email}
                />
              </div>
            ))
        ) : (
          <div className="flex items-center justify-center min-h-60">
            <p className="text-center text-3xl text-[#D1D1D1]">
              Users not found
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchResultUserToInvite;
