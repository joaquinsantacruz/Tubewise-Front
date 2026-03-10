import React, { useState, useEffect, useRef } from "react";
import IconRounded from "../../atoms/IconRounded";
import UserProfile from "../UserProfile";
import SearchResults from "../SearchResults";
import Chat from "@/assets/icons/nav/chat.svg";
import Lupa from "@/assets/icons/mystery.svg";
import { useSearch } from "../../../contexts/SearchContext";
import { useClickOutside } from "../../../hooks/useClickOutside";
import NotificationDropdown from '../NotificationDropdown';
import { useChannel } from "../../../contexts/ChannelContext";

const HeaderSearch: React.FC = () => {
  const [showResults, setShowResults] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [isLocalSearching, setIsLocalSearching] = useState(false);
  const { performSearch, clearSearch } = useSearch();
  const inputRef = useRef<HTMLInputElement>(null);
   const { channelRole } = useChannel();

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
    if (e.key === 'Escape') {
      setShowResults(false);
      inputRef.current?.blur();
    }
  };

  return (
    <header className="lg:pl-[300px] max-lg:hidden pl-[30px] transition-all pr-[30px] pt-4 w-full">
      <div className="bg-white w-full px-4 py-3 rounded-full border border-[#E7E7E7] flex justify-between items-center gap-5">
        {/* SEARCH BAR */}
        <div ref={searchRef} className="flex-1 w-full relative">
          <form className="relative" onSubmit={(e) => e.preventDefault()}>
            <div className="absolute top-1/2 -translate-y-1/2 left-4">
              <img className="h-5 w-5 object-contain" src={Lupa} alt="" />
            </div>
            <input
              ref={inputRef}
              className="border border-[#E7E7E7] w-full rounded-full p-2 pl-11 text-base outline-none"
              type="text"
              placeholder={channelRole === "channel_manager" ? 'Search videos, ideas' : 'Search tasks'}
              value={inputValue}
              onChange={handleInputChange}
              onFocus={handleInputFocus}
              onKeyDown={handleKeyDown}
            />
          </form>
          
          <div className="absolute top-full left-0 right-0 z-50">
            <SearchResults 
              isVisible={showResults} 
              onResultClick={handleResultClick}
              isLocalSearching={isLocalSearching}
            />
          </div>
        </div>

        {/* RIGHT SIDE ICONS + USER */}
        <div className="flex items-center gap-5 shrink-0">
          <IconRounded img={Chat} />
          <NotificationDropdown />
          <UserProfile />
        </div>
      </div>
    </header>
  );
};

export default HeaderSearch;
