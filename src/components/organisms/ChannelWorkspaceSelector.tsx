import React, { useState } from "react";
import { ChevronsUpDown, Plus } from "lucide-react";
import { useChannel } from "../../contexts/ChannelContext";
import ChannelSelectorLoader from "../atoms/Loaders/ChannelSelectorLoader";
import { useClickOutside } from "../../hooks/useClickOutside";
import { useModal } from "../../hooks/useModal";
import CreateChannel from "./CreateChannel";
const ChannelWorkspaceSelector: React.FC = () => {
  const {
    channels,
    channelsSelected,
    setChannelsSelected,
    setChanged,
    channelRole,
  } = useChannel();
  const [open, setOpen] = useState(false);
  const dropdownRef = useClickOutside(() => setOpen(false));
  const { openModal } = useModal();
  const handleChannelSelector = () => {
    setOpen(!open);
  };

  const openModalLinkChannel = () => {
    setOpen(false);
    openModal(
      "Create channel",
      <>
        <CreateChannel />
      </>
    );
  };

  return (
    <>
      <div ref={dropdownRef} className="w-full relative">
        <div
          onClick={handleChannelSelector}
          className="flex bg-white select-none cursor-pointer w-full px-2 py-2 items-center justify-between gap-3 border border-[#E7E7E7] rounded-full"
        >
          {channelsSelected ? (
            <>
              <div className="flex items-center gap-3">
                <img
                  src={channelsSelected?.logo}
                  alt="Profile"
                  className="w-6 h-6 rounded-full"
                />

                <p className="text-[13px] truncate max-w-[120px]">
                  {channelsSelected?.channel_name || "Connecting..."}
                </p>
              </div>
              <ChevronsUpDown className="text-black w-6 h-6" strokeWidth={1} />
            </>
          ) : (
            <ChannelSelectorLoader />
          )}
        </div>

        <div
          className={`absolute w-full bg-white  transition-all border  shadow-xs overflow-hidden rounded-2xl mt-2 ${
            open
              ? "h-auto border border-[#E7E7E7]"
              : "h-0 p-0 border-transparent hidden"
          }`}
        >
          <ul className="w-full">
            {channels.map((channel) => (
              <li
                key={channel.id}
                onClick={() => {
                  setChannelsSelected(channel);
                  setOpen(false);
                  setChanged(true);
                  const t = setTimeout(() => setChanged(false), 500);
                  return () => clearTimeout(t);
                }}
                className="flex items-center gap-3 px-2 py-2 hover:bg-gray-100 cursor-pointer"
              >
                <img
                  src={channel.logo}
                  alt={channel.channel_name}
                  className="w-6 h-6 rounded-full"
                />
                <span className="text-sm">{channel.channel_name}</span>
              </li>
            ))}
            {channelRole === "channel_manager" && (
              <>
                <li
                  onClick={openModalLinkChannel}
                  className="flex items-center gap-3 px-4 py-2 hover:bg-gray-100 cursor-pointer"
                >
                  <div className="gap-3 items-center flex">
                    <Plus />
                    <span className="text-sm w-full">Add Channel</span>
                  </div>
                  {/* to="/link/google/redirect" */}
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </>
  );
};

export default ChannelWorkspaceSelector;
