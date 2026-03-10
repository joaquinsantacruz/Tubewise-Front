import React, {
  createContext,
  type ReactNode,
  useEffect,
  useState,
} from "react";
import { useChannel } from "./ChannelContext";
import type { IdeasCreateResponse } from "../types/ideas";
import { get_ideas_by_channel } from "../services/ideas.service";
import { useQuery } from "@tanstack/react-query";
import { useQueryClient } from "@tanstack/react-query";
import { USER_ROLES } from "../constants/userRoles";

interface IdeasContextType {
  ideas: IdeasCreateResponse[];
  grid: boolean;
  isLoading: boolean;
  refetchIdeas: () => void;
  setPriority: (val: number | undefined) => void;
  setCategoryId: (val: string[] | undefined) => void;
  setGrid: (val: boolean) => void;
  handleGrid: (val: boolean) => void;
}

export const IdeasContext = createContext<IdeasContextType | undefined>(
  undefined
);

interface IdeasProviderProps {
  children: ReactNode;
}

export const IdeasProvider: React.FC<IdeasProviderProps> = ({ children }) => {
  const { channelsSelected: channel, channelRole } = useChannel();
  const [priority, setPriority] = useState<number | undefined>(undefined);
  const [categoryId, setCategoryId] = useState<string[] | undefined>(undefined);
  const [grid, setGrid] = useState<boolean>(true);
  const [ideas, setIdeas] = useState<IdeasCreateResponse[]>([]);
  const [hasIdeasQueryStarted, setHasIdeasQueryStarted] = useState(false);
  const queryClient = useQueryClient();

  useEffect(() => {
    const gridLocal = localStorage.getItem("grid-ideas");

    if (gridLocal) {
      setGrid(JSON.parse(gridLocal));
    }
  }, []);

  const handleGrid = (bool: boolean) => {
    setGrid(bool);
    localStorage.setItem("grid-ideas", JSON.stringify(bool));
  };

  const channelId = channel?.id;

  // Track when ideas query should start
  useEffect(() => {
    if (
      !!channelId &&
      channelRole !== undefined &&
      channelRole !== null &&
      channelRole !== USER_ROLES.COLLABORATOR &&
      !hasIdeasQueryStarted
    ) {
      setHasIdeasQueryStarted(true);
    }

    if (
      (channelRole === USER_ROLES.COLLABORATOR ||
        channelRole === undefined ||
        channelRole === null) &&
      hasIdeasQueryStarted
    ) {
      setHasIdeasQueryStarted(false);
    }
  }, [channelId, channelRole, hasIdeasQueryStarted]);

  const {
    data: ideasData = [],
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["ideas", channelId],
    queryFn: () => get_ideas_by_channel(channelId),
    enabled: !!channelId && hasIdeasQueryStarted,
    retry: false,
  });

  const ideasFilter = (priority?: number, categoryId?: string[]) => {
    if (ideasData.length === 0) return;

    let ideaFilter = [...ideasData];

    if (priority) {
      ideaFilter = ideaFilter.filter((i) => i.priority_id === priority);
    }

    if (categoryId && categoryId.length > 0) {
      ideaFilter = ideaFilter.filter((i) =>
        i.categories?.some((c) => categoryId?.includes(c))
      );
    }

    setIdeas(ideaFilter);
  };

  useEffect(() => {
    if (channelRole === USER_ROLES.COLLABORATOR) {
      queryClient.setQueryData(["ideas", channelId], []);
    }
  }, [channelRole, channelId, queryClient]);

  useEffect(() => {
    setIdeas(ideasData)
  }, [ideasData]);

  useEffect(() => {
    ideasFilter(priority, categoryId);
  }, [priority, categoryId]);

  return (
    <IdeasContext.Provider
      value={{
        ideas,
        isLoading,
        refetchIdeas: refetch,
        setPriority,
        setCategoryId,
        grid,
        setGrid,
        handleGrid,
      }}
    >
      {children}
    </IdeasContext.Provider>
  );
};
