import React, { useState, useEffect } from "react";
import UserComponent from "../../components/molecules/UserComponent";
import { LogOut } from "lucide-react";
import type { User } from "../../types/user";
import { useChannel } from "../../contexts/ChannelContext";
import { useUser } from "../../hooks/useSession";
import ButtonRed from "../../components/atoms/ButtonRed";
import { create_workspace } from "../../services/workspace.service";
import { Link, useNavigate } from "react-router-dom";
import { useWorkspace } from "../../hooks/useWorkspace";
import GoogleButton from "../../components/atoms/GoogleButton";
import { link_google_channel_redirect } from "../../services/google.service";
import { accept_invite } from "../../services/channels-invites.service";
import { useLogOut } from "../../hooks/useSession";
import { get_channels_by_user } from "../../services/channels.service";
import { useToast } from "../../hooks/useToast";
import CircularLoader from "../../components/atoms/Loaders/CircularLoader";

interface Workspace {
  id: number;
  name: string;
  owner_id: number;
  channels: Array<{
    id: number;
    channel_name: string;
    logo?: string;
    role?: string;
  }>;
}

import { is_token_valid } from "../../utils/token";

const Init: React.FC = () => {
  const logout = useLogOut();
  const navigate = useNavigate();
  const { refetchChannels, setWorkspaceSelected } = useChannel();
  const { workspace, refetchWorkspace } = useWorkspace();
  const { showToast } = useToast();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSucces, setIsSucces] = useState<boolean>(false);
  const [allWorkspaces, setAllWorkspaces] = useState<Workspace[]>([]);
  const [isLoadingWorkspaces, setIsLoadingWorkspaces] =
    useState<boolean>(false);
  const userData = useUser();
  const [user, setUser] = useState<User>({
    id: 0,
    name: "",
    email: "",
    profile_picture: "",
  });

  useEffect(() => {
    if (is_token_valid()) {
      refetchWorkspace();
    }
  }, []);

  const handleCreateAndLinkChannel = async () => {
    if (!workspace) return;
    await link_google_channel_redirect(workspace.id);
  };

  const [inviteToken, setInviteToken] = useState<string>("");
  const [inviteError, setInviteError] = useState<string | null>(null);

  const handleJoinToChannel = async () => {
    if (!inviteToken) {
      setInviteError("Please enter a valid invitation code.");
      return;
    }

    try {
      const response = await accept_invite(inviteToken, "accept");
      setInviteError(null);
      showToast({
        type: "success",
        title: "Invite accepted",
        description: `You have successfully joined the channel.`,
      });
      await Promise.all([
        refetchChannels(response.workspace_id),
        fetchAllWorkspaces(),
      ]);
    } catch (error) {
      setInviteError("The invitation is invalid, expired, or already used.");
    }
  };

  const handleCreateWorkspace = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user || !user.name) return;

    setIsLoading(true);
    try {
      await create_workspace(`${user.name}'s workspace`);
      setIsLoading(false);
      setIsSucces(true);
      refetchWorkspace();
      fetchAllWorkspaces();
      navigate("/");
    } catch (error) {
      console.error("Failed to create workspace:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchAllWorkspaces = async () => {
    setIsLoadingWorkspaces(true);
    try {
      const response = await get_channels_by_user();
      setAllWorkspaces(response);
    } catch (error) {
      console.error("Failed to fetch workspaces:", error);
    } finally {
      setIsLoadingWorkspaces(false);
    }
  };

  useEffect(() => {
    setUser(userData);
    fetchAllWorkspaces();
  }, [userData]);

  const handleSelectWorkspace = async (workspaceId: number) => {
    try {
      await setWorkspaceSelected(workspaceId);
      await refetchChannels(workspaceId);
      showToast({
        type: "success",
        title: "Workspace selected",
        description: "Workspace has been selected successfully.",
      });
      navigate("/dashboard");
    } catch (error) {
      console.error("Error selecting workspace:", error);
      showToast({
        type: "error",
        title: "Error",
        description: "Failed to select workspace. Please try again.",
      });
    }
  };

  return (
    <section className="inter pt-10 max-w-[1120px] mx-auto px-4">
      <div>
        <div
          className="h-12  bg-[url('/Logo.png')] bg-no-repeat bg-contain bg-center"
          role="img"
          aria-label="Tubewise logo"
        >
          <h1 className="sr-only">Tubewise</h1>
        </div>
        <p className="text-center text-gray-700 mt-8 text-lg max-w-[700px] mx-auto">
          Welcome to Tubewise. Start by creating your workspace or join an
          existing one to grow together with your team.
        </p>
      </div>

      <div className="mt-12 flex flex-col items-center max-w-2xl mx-auto  gap-6">
        <div className="w-full bg-white overflow-hidden rounded-xl flex flex-col gap-y-2  border-[#D1D1D1]/30 max-w-2xl">
          <div className=" flex justify-between items-center p-3">
            <UserComponent
              profile_picture={user.profile_picture}
              name={user.name}
            />
            <button
              onClick={logout}
              className="flex gap-x-2 border items-center px-2 py-1 hover:border-[#FF3F28] hover:bg-[#FA280F] transition-all cursor-pointer  hover:text-white rounded-3xl text-sm border-gray-400/60 text-gray-400 "
            >
              <LogOut size={20} strokeWidth={1.4} />
              Logout
            </button>
          </div>

          {isLoadingWorkspaces ? (
            <div className="p-4 text-center">
              <CircularLoader />
              <p className="text-sm text-gray-500 mt-2">
                Loading workspaces...
              </p>
            </div>
          ) : allWorkspaces.length > 0 ? (
            <div className="p-4">
              <h3 className="text-lg font-semibold mb-3">Your Workspaces</h3>
              <div className="space-y-3">
                {allWorkspaces.map((workspace) => (
                  <div
                    key={workspace.id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200 hover:bg-gray-100 transition-colors cursor-pointer"
                    onClick={() => handleSelectWorkspace(workspace.id)}
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-[#FA280F] rounded-full flex items-center justify-center text-white font-semibold">
                        {workspace.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900">
                          {workspace.name}
                        </h4>
                        <p className="text-sm text-gray-500">
                          {workspace.channels.length} channel
                          {workspace.channels.length !== 1 ? "s" : ""}
                        </p>
                      </div>
                    </div>
                    <div className="text-sm text-gray-400 capitalize">
                      {workspace.channels[0]?.role?.replace("_", " ") ||
                        "Collaborator"}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="p-4 text-center text-gray-500">
              <p>No workspaces found</p>
            </div>
          )}
        </div>

        {/* JOIN workspace */}
        <div className="w-full flex flex-col rounded-xl  gap-y-2 bg-white overflow-hidden border border-[#D1D1D1]/30">
          <div className="bg-white p-8 w-full max-w-2xl text-center">
            <h3 className="text-lg font-semibold mb-2">Join a workspace</h3>
            <p className="text-gray-600 mb-4">
              Use an invitation code to connect with your team.
            </p>
            <div className="flex gap-x-2 items-center">
              <input
                type="text"
                value={inviteToken}
                onChange={(e) => setInviteToken(e.target.value)}
                placeholder="Enter the code"
                className="border border-gray-300 w-full rounded-full px-4 py-2  text-sm focus:outline-none focus:ring-2 focus:ring-[#FF3F28]"
              />
              <button
                onClick={handleJoinToChannel}
                type="button"
                className="bg-[#FA280F] text-white px-5 py-2 cursor-pointer rounded-full hover:bg-white border border-[#FF3F28] hover:text-[#FA280F] transition"
              >
                Join
              </button>
            </div>

            {inviteError && (
              <p className="text-sm text-red-500 mt-2">{inviteError}</p>
            )}
          </div>

          {/* Separator */}
          <div className="flex px-4 items-center w-full max-w-2xl">
            <hr className="flex-grow border-t border-gray-300" />
            <span className="mx-3 text-sm text-gray-500">or</span>
            <hr className="flex-grow border-t border-gray-300" />
          </div>

          {/* CREATE workspace */}
          {!workspace?.id && (
            <div className="text-center bg-white p-8 w-full max-w-2xl">
              <h2 className="text-xl font-semibold mb-2">
                Want to create your first workspace?
              </h2>
              <p className="text-gray-600 mb-4">
                Create yours and start your growth journey.
              </p>
              <form onSubmit={(e) => handleCreateWorkspace(e)}>
                <ButtonRed load={isLoading} succes={isSucces} type="submit">
                  Create workspace
                </ButtonRed>
              </form>
            </div>
          )}

          {/* SOLO SE EVALÚA SI workspace EXISTE */}
          {workspace?.id &&
            (workspace?.channels?.length == 0 ? (
              <div className="text-center bg-white p-8 w-full max-w-2xl">
                <h2 className="text-xl font-semibold text-pretty mb-2">
                  To start using your workspace, you need to add a YouTube
                  channel.
                </h2>
                <p className="text-gray-600 mb-4">
                  Add your first channel and start your journey.
                </p>

                <GoogleButton
                  callback={handleCreateAndLinkChannel}
                  text="Add channel"
                />
              </div>
            ) : (
              <div className="text-center bg-white p-8 flex flex-col gap-y-3 w-full max-w-2xl">
                <h2 className="text-xl font-semibold text-pretty mb-2">
                  Continue with your workspace and your channels
                </h2>

                <Link
                  to="/dashboard"
                  className="bg-[#FA280F] text-white px-5 py-2 cursor-pointer rounded-full hover:bg-white border border-[#FF3F28] hover:text-[#FA280F] transition"
                >
                  Continue
                </Link>
              </div>
            ))}
        </div>
      </div>
    </section>
  );
};

export default Init;
