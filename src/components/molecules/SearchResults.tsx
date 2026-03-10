import React from "react";
import { useNavigate } from "react-router-dom";
import { Lightbulb, Video, Loader2, Newspaper } from "lucide-react";
import { useSearch } from "../../contexts/SearchContext";

interface SearchResultsProps {
  isVisible: boolean;
  onResultClick: () => void;
  isLocalSearching?: boolean;
}

const SearchResults: React.FC<SearchResultsProps> = ({
  isVisible,
  onResultClick,
  isLocalSearching = false,
}) => {
  const { searchResults, isSearching, hasResults, searchQuery } = useSearch();
  const navigate = useNavigate();

  if (!isVisible) return null;

  const handleResultClick = (result: any) => {
    onResultClick();

    if (result.type === "idea") {
      navigate(`/ideas?ideaId=${result.id}`);
    } else if (result.type === "video") {
      navigate(`/production/project/${result.id}`);
    } else if (result.type === "task") {
      navigate(`/tasks/details/${result.id}`);
    }
  };

  const getTypeIcon = (type: "idea" | "video" | "task") => {
    return type === "idea" ? (
      <Lightbulb className="w-4 h-4 text-red-500" />
    ) : type === "video" ? (
      <Video className="w-4 h-4 text-red-500" />
    ) : (
      <Newspaper className="w-4 h-4 text-red-500" />
    );
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div className="mt-2 bg-white border border-gray-200 rounded-2xl shadow-xl max-h-96 overflow-y-auto">
      {isSearching || isLocalSearching ? (
        <div className="p-6 text-center text-gray-500">
          <div className="flex items-center justify-center gap-3">
            <Loader2 className="w-5 h-5 animate-spin text-red-500" />
            <span className="font-medium">Searching...</span>
          </div>
        </div>
      ) : searchQuery && !hasResults ? (
        <div className="p-6 text-center text-gray-500">
          <div className="flex flex-col items-center gap-2">
            <span className="font-medium">No results found</span>
            <span className="text-sm text-gray-400">
              Try different keywords
            </span>
          </div>
        </div>
      ) : hasResults ? (
        <div className="py-2">
          {searchResults.map((result) => (
            <div
              key={`${result.type}-${result.id}`}
              onClick={() => handleResultClick(result)}
              className="px-6 py-3 hover:bg-red-50 cursor-pointer border-b border-gray-100 last:border-b-0 transition-colors group"
            >
              <div className="flex items-center gap-4">
                <div className="flex-shrink-0">{getTypeIcon(result.type)}</div>

                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-gray-900 truncate group-hover:text-red-500 transition-colors mb-1">
                    {result.title}
                  </h4>

                  {result.summary && result.summary !== result.title && (
                    <p className="text-sm text-gray-500 line-clamp-1 mb-1 group-hover:text-gray-600 transition-colors">
                      {result.summary}
                    </p>
                  )}

                  <div className="flex items-center gap-3 text-xs text-gray-400">
                    <span className="capitalize text-red-500">
                      {result.type}
                    </span>

                    {result.categories && result.categories.length > 0 && (
                      <>
                        <span className="text-gray-300">•</span>
                        <span className="text-gray-500">
                          {result.categories[0]}
                        </span>
                      </>
                    )}

                    {result.publish_date && (
                      <>
                        <span className="text-gray-300">•</span>
                        <span className="text-gray-500">
                          {formatDate(result.publish_date)}
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
};

export default SearchResults;
