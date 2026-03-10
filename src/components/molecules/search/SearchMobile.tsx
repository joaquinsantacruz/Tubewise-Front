import React, { useState, useEffect, useRef } from "react";
import Lupa from "@/assets/icons/mobile/mystery.svg";
import SearchResults from "../SearchResults";
import { useSearch } from "../../../contexts/SearchContext";
import { useClickOutside } from "../../../hooks/useClickOutside";
import { useChannel } from "../../../contexts/ChannelContext";

const SearchMobile: React.FC = () => {
  const [showResults, setShowResults] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [isLocalSearching, setIsLocalSearching] = useState(false);
  const { performSearch, clearSearch } = useSearch();
  const inputRef = useRef<HTMLInputElement>(null);
  const {channelRole} = useChannel();
  const searchRef = useClickOutside(() => {
    setShowResults(false);
  });

  // Debounced search
  useEffect(() => {
    if (inputValue.trim()) {
      setIsLocalSearching(true);
      setShowResults(true);
    } else {
      setIsLocalSearching(false);
      clearSearch();
      setShowResults(false);
    }

    const timeoutId = setTimeout(() => {
      if (inputValue.trim()) {
        performSearch(inputValue);
        setIsLocalSearching(false);
      }
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [inputValue, performSearch, clearSearch]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
  };

  const handleInputFocus = () => {
    if (inputValue.trim()) {
      setShowResults(true);
    }
  };

  const handleResultClick = () => {
    setShowResults(false);
    setInputValue("");
    clearSearch();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      setShowResults(false);
      inputRef.current?.blur();
    }
  };

  return (
    <div ref={searchRef} className="relative flex-1">
      <div className="relative">
        <div className="absolute top-1/2 -translate-y-1/2 left-3">
          <img className="h-4 w-4 object-contain" src={Lupa} alt="search" />
        </div>
        <input
          ref={inputRef}
          className="w-full h-10 pl-10 pr-4 rounded-full border border-[#D1D1D1] text-sm outline-none"
          type="text"
          placeholder={
            channelRole === "channel_manager"
              ? "Search videos, ideas"
              : "Search tasks"
          }
          value={inputValue}
          onChange={handleInputChange}
          onFocus={handleInputFocus}
          onKeyDown={handleKeyDown}
        />
      </div>

      <SearchResults
        isVisible={showResults}
        onResultClick={handleResultClick}
        isLocalSearching={isLocalSearching}
      />
    </div>
  );
};

export default SearchMobile;
