import { useEffect } from "react";
import { useChannel } from "../../contexts/ChannelContext";
interface Channel {
  id: number;
  logo?: string;
  channel_name: string;
}

const ChannelCreated = ({ channel }: { channel: Channel }) => {
  const { setChannelCreated } = useChannel();
  useEffect(() => {
    setChannelCreated(null);
    localStorage.removeItem("channel_created");
  });
  return (
    <div className="flex flex-col gap-y-5 my-7 items-center w-full">
      <p className="text-2xl inter-bold">{channel.channel_name}</p>
      {channel.logo && (
        <div className="mt-2 h-32 w-32 border-[#D1D1D1] border rounded-full overflow-hidden">
          <img
            src={channel.logo}
            className="w-full h-full object-contain"
            alt="Channel Logo"
          />
        </div>
      )}

      <p className="text-center">
        Channel successfully created! Now make the most of our tools to turn
        your efforts into results.
      </p>
    </div>
  );
};

export default ChannelCreated;
