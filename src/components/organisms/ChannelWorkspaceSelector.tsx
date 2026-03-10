import React, { useState } from "react";
import { ChevronsUpDown, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { useChannel } from "../../contexts/ChannelContext";
import ChannelSelectorLoader from "../atoms/Loaders/ChannelSelectorLoader";

const ChannelWorkspaceSelector: React.FC = () => {
  const { channels, channelsSelected, setChannelsSelected } = useChannel();
  const [open, setOpen] = useState(false);

  const handleChannelSelector = () => {
    setOpen(!open);
  };

  return (
    <div className="w-full relative">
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
                {channelsSelected?.name || "Connecting..."}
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
              }}
              className="flex items-center gap-3 px-2 py-2 hover:bg-gray-100 cursor-pointer"
            >
              <img
                src={channel.logo}
                alt={channel.name}
                className="w-6 h-6 rounded-full"
              />
              <span className="text-sm">{channel.name}</span>
            </li>
          ))}
          <li className="flex items-center gap-3 px-4 py-2 hover:bg-gray-100 cursor-pointer">
            <Link
              className="gap-3 items-center flex"
              to="/link/google/redirect"
            >
              <Plus />
              <span className="text-sm w-full">Add Channel</span>
            </Link>
          </li>
        </ul>
      </div>
    </div>
  );
};

export default ChannelWorkspaceSelector;
