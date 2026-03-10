import React, {
  createContext,
  useContext,
  useState,
  useMemo,
  type ReactNode,
} from "react";
import { useIdeas } from "../hooks/useIdeas";
import { useProjects } from "../hooks/useProjects";
import { useTasks } from "../hooks/useTasks";
import { useChannel } from "./ChannelContext";

interface SearchResult {
  id: number;
  title: string;
  type: "idea" | "video" | "task";
  summary?: string;
  categories?: string[];
  publish_date?: string;
  status?: string | number;
}

interface SearchContextType {
  searchQuery: string;
  searchResults: SearchResult[];
  isSearching: boolean;
  performSearch: (query: string) => void;
  clearSearch: () => void;
  hasResults: boolean;
}

const SearchContext = createContext<SearchContextType | undefined>(undefined);

export const SearchProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);

  const { ideas } = useIdeas();
  const { projects } = useProjects();
  const { myTasks } = useTasks();
  const { channelRole } = useChannel();

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];

    const query = searchQuery.toLowerCase().trim();
    const results: SearchResult[] = [];
    const seenIds = new Set<string>();

    if (channelRole === "channel_manager") {
      // Search through ideas
      if (ideas && Array.isArray(ideas)) {
        ideas.forEach((idea) => {
          if (idea && idea.title) {
            const matchesTitle = idea.title.toLowerCase().includes(query);
            const matchesSummary = idea.summary
              ? idea.summary.toLowerCase().includes(query)
              : false;
            const matchesCategories = Array.isArray(idea.categories)
              ? idea.categories.some(
                  (cat) => cat && cat.toLowerCase().includes(query)
                )
              : false;

            if (matchesTitle || matchesSummary || matchesCategories) {
              const resultId = `idea-${idea.id}`;
              if (!seenIds.has(resultId)) {
                seenIds.add(resultId);
                results.push({
                  id: idea.id,
                  title: idea.title,
                  type: "idea",
                  summary: idea.summary,
                  categories: idea.categories,
                });
              }
            }
          }
        });
      }

      // Search through projects/videos
      if (projects && Array.isArray(projects)) {
        projects.forEach((project) => {
          if (
            project &&
            project.idea_title &&
            project.actions &&
            project.status_name
          ) {
            const matchesTitle = project.idea_title
              .toLowerCase()
              .includes(query);
            const matchesActions = project.actions
              .toLowerCase()
              .includes(query);
            const matchesStatus = project.status_name
              .toLowerCase()
              .includes(query);

            if (matchesTitle || matchesActions || matchesStatus) {
              const resultId = `video-${project.id}`;
              if (!seenIds.has(resultId)) {
                seenIds.add(resultId);
                results.push({
                  id: project.id,
                  title: project.idea_title,
                  type: "video",
                  summary: project.actions,
                  publish_date: project.publish_date || undefined,
                  status: project.status_name,
                });
              }
            }
          }
        });
      }
    } else {
      
      if (myTasks && Array.isArray(myTasks)) {
        myTasks.forEach((item) => {
          const { task, channel_name, project_name } = item;

          if (task && task.name) {
            const matchesTitle = task.name.toLowerCase().includes(query);
            const matchesDescription = task.instruction
              ? task.instruction.toLowerCase().includes(query)
              : false;
            const matchesChannel = channel_name
              ? channel_name.toLowerCase().includes(query)
              : false;
            const matchesProject = project_name
              ? project_name.toLowerCase().includes(query)
              : false;

            if (
              matchesTitle ||
              matchesDescription ||
              matchesChannel ||
              matchesProject
            ) {
              const resultId = `task-${task.id}`;
              if (!seenIds.has(resultId)) {
                seenIds.add(resultId);
                results.push({
                  id: task.id,
                  title: `${channel_name}: ${project_name} - ` + task.name,
                  type: "task",
                  summary: task.instruction,
                  status: task.status_id,
                });
              }
            }
          }
        });
      }
    }

    return results;
  }, [searchQuery, ideas, projects, myTasks, channelRole]);

  const performSearch = React.useCallback((query: string) => {
    setSearchQuery(query);
    setIsSearching(true);

    setTimeout(() => {
      setIsSearching(false);
    }, 100);
  }, []);

  const clearSearch = React.useCallback(() => {
    setSearchQuery("");
    setIsSearching(false);
  }, []);

  const hasResults = searchResults.length > 0;

  return (
    <SearchContext.Provider
      value={{
        searchQuery,
        searchResults,
        isSearching,
        performSearch,
        clearSearch,
        hasResults,
      }}
    >
      {children}
    </SearchContext.Provider>
  );
};

export const useSearch = () => {
  try {
    const context = useContext(SearchContext);
    if (context === undefined) {
      throw new Error("useSearch must be used within SearchProvider");
    }
    return context;
  } catch (error) {
    console.error("Error in useSearch hook:", error);
    throw error;
  }
};
