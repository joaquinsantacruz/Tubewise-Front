import React, { useState, type ChangeEvent } from "react";
import { useChannel } from "../../contexts/ChannelContext";
import { send_invite } from "../../services/channels-invites.service";
import { useModal } from "../../hooks/useModal";
import { Search } from "lucide-react";
import { useToast } from "../../hooks/useToast";
import CircularLoader from "../atoms/Loaders/CircularLoader";
import UserChannel from "../molecules/UserChannel";
import ButtonRed from "../atoms/ButtonRed";
import PendignCollaborators from "./PendignCollaborators";


const TeamAndPermissions: React.FC = () => {
  const { openModal } = useModal();
  const { channelsSelected, channelRole, channel_members, is_bool_members} = useChannel();
  const [searchUser, setSearchUser] = useState<string>("");
  const { showToast } = useToast();
  const [email, setEmail] = useState<string>("");
  const [openUserId, setOpenUserId] = useState<string | null>(null);

  const handleToggle = (userId: string) => {
    setOpenUserId((prev) => (prev === userId ? null : userId));
  };

  const searching = (e: ChangeEvent<HTMLInputElement>) => {
    setSearchUser(e.target.value);
  };

  const openModalHandler = () => {
    openModal(
      "Pending Collaborators",
      <>
        <PendignCollaborators />
      </>
    );
  };

  const [loaderButton, setLoaderButton] = useState<boolean>(false);
  const [isButtonSucces, setIsButtonSucces] = useState<boolean>(false);

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();

    if (channelRole !== "channel_manager") return;

    if (!channelsSelected?.id) return;

    setLoaderButton(true);
    setIsButtonSucces(false);

    try {
      await send_invite(email, channelsSelected?.id);
      setIsButtonSucces(true);
      setEmail("");
      showToast({
        type: "success",
        title: "Invite sent",
        description: `You have successfully invited: ${email}.`,
      });
    } catch (error) {
      console.error("Error sending invite:", error);
      setIsButtonSucces(false);
      showToast({
        type: "error",
        title: "Invite error",
        description: `Something went wrong. Please try again.`,
      });
    } finally {
      setLoaderButton(false);
      setTimeout(() => {
        setIsButtonSucces(false);
      }, 2000);
    }
  };

  const handleEmail = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEmail(e.target.value);
  };



  return (
    <div className="bg-white rounded-3xl border border-[#E7E7E7] overflow-hidden">
      <div className="px-8 py-6 border-b border-[#E7E7E7]">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-800">
              Team & Permissions
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              {channelRole === "channel_manager"
                ? "Manage your team members and invite new users"
                : "View team members in this channel"}
            </p>
          </div>
        </div>
      </div>

      <div className="px-8 py-6">
        {/* Search Section */}
        <div className="mb-6">
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search team members..."
                value={searchUser}
                onChange={searching}
                className="pl-10 pr-4 py-2 border border-[#E7E7E7] rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-[#FA280F] focus:border-transparent"
              />
            </div>
          </div>

          {/* Members list */}
          <div className="flex items-start mt-5 gap-x-5 w-full">
            {is_bool_members ? (
              <div className="py-10">
                <CircularLoader />
              </div>
            ) : Array.isArray(channel_members) && channel_members.length > 0 ? (
              <div className="flex flex-col w-full gap-2 mb-10">
                <div className="flex text-sm my-2 items-center justify-between">
                  <p className="text-sm">Current members ({channel_members.length})</p>
                  <p>View all</p>
                </div>
                {channel_members
                  .filter((user) =>
                    user.name?.toLowerCase().includes(searchUser.toLowerCase())
                  )
                  .sort((a, b) => {
                    const order = {
                      channel_manager: 1,
                      assistant_manager: 2,
                      collaborator: 3,
                    };
                    return (
                      order[a.role as keyof typeof order] -
                      order[b.role as keyof typeof order]
                    );
                  })
                  .map((user) => (
                    <UserChannel
                      key={user.id}
                      user_id={user.id}
                      channel_user_id={user.channel_user_id}
                      name={user.name}
                      email={user.email}
                      role={user.role}
                      profile_picture={user.profile_picture}
                      isOpen={openUserId === String(user.id)}
                      onToggle={() => handleToggle(String(user.id))}
                    />
                  ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <p>No team members found.</p>
              </div>
            )}
          </div>

          {/* Invite New Member Section - Only for Channel Managers */}
          {channelRole === "channel_manager" && (
            <div className="border-t border-[#E7E7E7] pt-6">
              <div className="bg-gray-50 rounded-xl p-6 border border-[#E7E7E7]">
                <div className="flex mb-4 justify-between items-center">
                  <h3 className="text-lg font-semibold text-gray-800">
                    Invite New Member
                  </h3>

                  <p
                    onClick={openModalHandler}
                    className="text-sm text-[#FA280F] cursor-pointer"
                  >
                    View pending collaborators
                  </p>
                </div>
                <form onSubmit={handleInvite} className="space-y-4">
                  <div>
                    <label
                      htmlFor="email"
                      className="block text-sm font-medium text-gray-700 mb-2"
                    >
                      Email Address
                    </label>
                    <div className="flex gap-3">
                      <input
                        type="email"
                        id="email"
                        value={email}
                        onChange={handleEmail}
                        placeholder="Enter email address"
                        className="flex-1 px-4 py-2 border border-[#E7E7E7] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#FA280F] focus:border-transparent"
                        required
                      />
                      <ButtonRed
                        succes={isButtonSucces}
                        load={loaderButton}
                        h="h-10"
                        w="w-32"
                      >
                        {loaderButton ? (
                          <div className="flex items-center justify-center">
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                            Sending...
                          </div>
                        ) : isButtonSucces ? (
                          "Sent!"
                        ) : (
                          "Send"
                        )}
                      </ButtonRed>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TeamAndPermissions;
