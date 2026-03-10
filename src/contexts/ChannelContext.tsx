import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import type { ReactNode } from "react";
import {
  get_channels_by_user,
  get_user_role,
  get_collaborators_by_channel,
} from "../services/channels.service";
import { useWorkspace } from "../hooks/useWorkspace";

interface Channel {
  id: number;
  logo?: string;
  channel_name: string;
}

interface Member {
  id: number;
  name: string;
  role: string;
  profile_picture?: string;
  email: string;
  channel_user_id: number;
}

interface ChannelContextType {
  channels: Channel[];
  channel_members: Member[] | null;
  is_bool_members: boolean;
  setMembers: (id: number) => Promise<void>;
  channelRole: string | undefined;
  channelsSelected: Channel | null;
  channelCreated: Channel | null;
  workspaceSelected: number | undefined;
  isInitialized: boolean;
  setWorkspaceSelected: (val: number | undefined) => void;
  setChannelsSelected: React.Dispatch<React.SetStateAction<Channel | null>>;
  setChannelCreated: React.Dispatch<React.SetStateAction<Channel | null>>;
  refetchChannels: (val?: number) => void;
  changed: boolean;
  setChanged: (val: boolean) => void;
}

const ChannelContext = createContext<ChannelContextType | undefined>(undefined);

export const useChannel = (): ChannelContextType => {
  const context = useContext(ChannelContext);
  if (!context) {
    throw new Error("useChannel must be used within a ChannelProvider");
  }
  return context;
};

interface ChannelProviderProps {
  children: ReactNode;
}

const roleCache = new Map<number, string>();

export const ChannelProvider: React.FC<ChannelProviderProps> = ({
  children,
}) => {
  const [changed, setChanged] = useState<boolean>(false);
  const [channels, setChannels] = useState<Channel[]>([]);
  const [channel_members, setChannelMembers] = useState<Member[] | null>(null);
  const [channelsSelected, setChannelsSelected] = useState<Channel | null>(
    null
  );
  const [is_bool_members, setIsBoolMembers] = useState<boolean>(false);
  const [channelRole, setChannelRole] = useState<string | undefined>(undefined);
  const [channelCreated, setChannelCreated] = useState<Channel | null>(null);
  const [workspaceSelected, setWorkspaceSelected] = useState<
    number | undefined
  >(undefined);
  const [isInitialized, setIsInitialized] = useState(false);
  const { workspace_id } = useWorkspace();

  const fetchUserRole = useCallback(async (id: number) => {
    if (roleCache.has(id)) {
      setChannelRole(roleCache.get(id));
      return;
    }

    try {
      const response = await get_user_role(id);
      setChannelRole(response.name);
      roleCache.set(id, response.name);
    } catch (error) {
      setChannelRole(undefined);
    }
  }, []);

  const setMembers = useCallback(async (id: number) => {
    setIsBoolMembers(true);
    try {
      const members = await get_collaborators_by_channel(id);
      setChannelMembers(members);
    } catch (error) {
      console.error("Failed to fetch members:", error);
      setChannelMembers(null); 
    } finally {
      setIsBoolMembers(false); 
    }
  }, []);

  const fetchChannels = useCallback(
    async (id?: number) => {
      try {
        const response = await get_channels_by_user();

        const storedWorkspaceId =
          id ?? localStorage.getItem("workspace-selected");

        // Use workspace_id as the primary fallback, not response[0]?.id
        const workspaceIdToUse = storedWorkspaceId
          ? Number(storedWorkspaceId)
          : workspace_id;

        // Only update workspaceSelected if it actually changed
        if (workspaceSelected !== workspaceIdToUse) {
          setWorkspaceSelected(workspaceIdToUse);
        }

        // Mark as initialized once we have determined the workspace
        if (!isInitialized && workspaceIdToUse !== undefined) {
          setIsInitialized(true);
        }

        const workspaceInUse = response.find((w) => w.id === workspaceIdToUse);

        if (workspaceInUse && workspaceInUse.channels.length > 0) {
          const fetchedChannels: Channel[] = workspaceInUse.channels;
          setChannels(fetchedChannels);

          const lastSelectedChannel = localStorage.getItem(
            "lastSelectedChannel"
          );
          const channelFound =
            fetchedChannels.find((c) => c.id === Number(lastSelectedChannel)) ??
            fetchedChannels[0];

          setChannelsSelected(channelFound ?? null);
        } else {
          setChannels([]);
          setChannelsSelected(null);
        }
      } catch (error) {
        console.error("Failed to fetch channels:", error);
      }
    },
    [workspace_id]
  );

  useEffect(() => {
    if (!workspace_id) return;
    fetchChannels();
  }, [workspace_id, fetchChannels]);

  useEffect(() => {
    if (channelsSelected) {
      localStorage.setItem(
        "lastSelectedChannel",
        channelsSelected.id.toString()
      );
      fetchUserRole(channelsSelected.id);
      setMembers(channelsSelected.id);
    }
  }, [channelsSelected?.id]); // Only depend on the channel ID, not the entire object

  useEffect(() => {
    if (workspaceSelected !== undefined) {
      localStorage.setItem("workspace-selected", workspaceSelected.toString());
    }
  }, [workspaceSelected]);

  useEffect(() => {
    if (channelCreated) {
      localStorage.setItem("channel_created", JSON.stringify(channelCreated));
    }
  }, [channelCreated]);

  // Debug: Track role changes
  // useEffect(() => {
  //   console.log('ChannelContext - Role changed to:', channelRole);
  // }, [channelRole]);

  useEffect(() => {
    const saved = localStorage.getItem("channel_created");
    if (saved) {
      setChannelCreated(JSON.parse(saved));
    }
  }, []);

  return (
    <ChannelContext.Provider
      value={{
        setMembers,
        channel_members,
        setChanged,
        changed,
        channelRole,
        is_bool_members,
        channelCreated,
        setChannelCreated,
        channels,
        channelsSelected,
        setChannelsSelected,
        workspaceSelected,
        isInitialized,
        setWorkspaceSelected,
        refetchChannels: fetchChannels,
      }}
    >
      {children}
    </ChannelContext.Provider>
  );
};
