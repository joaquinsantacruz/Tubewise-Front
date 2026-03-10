import React, { createContext, useContext, useState, useEffect} from 'react';
import type { ReactNode } from 'react';
import { useId } from '../hooks/useSession';
// import { getChannelsById } from '../service/google/youtube/channels';

interface Channel {
  id: number;
  logo?: string; // solo string o undefined
  name: string;
}



interface ChannelContextType {
  channels: Channel[];
  channelsSelected: Channel | null;
  setChannelsSelected: React.Dispatch<React.SetStateAction<Channel | null>>;
}

const ChannelContext = createContext<ChannelContextType | undefined>(undefined);

// HOOK N1
export const useChannel = (): ChannelContextType => {
  const context = useContext(ChannelContext);
  if (!context) {
    throw new Error('useChannel must be used within a ChannelProvider');
  }
  return context;
};

interface ChannelProviderProps {
  children: ReactNode;
}

export const ChannelProvider: React.FC<ChannelProviderProps> = ({ children }) => {
  const id = useId();
  const [channels, setChannels] = useState<Channel[]>([]);
  const [channelsSelected, setChannelsSelected] = useState<Channel | null>(null);

  const getChannelsById = () => {
    return true;
  }

  useEffect(() => {
    const fetchChannels = async () => {
      if (!id) return;

    //   const response = await getChannelsById(id);
     const response = getChannelsById();
        setChannels([])
        console.log(response);
    //   if (response.data.channels.length > 0) {
    //     const fetchedChannels: Channel[] = response.data.channels;
    //     setChannels(fetchedChannels);

    //     const lastSelectedChannel = localStorage.getItem('lastSelectedChannel');
    //     const channelFound = fetchedChannels.find(c => c.id === Number(lastSelectedChannel));

    //     if (channelFound) {
    //       setChannelsSelected(channelFound);
    //     } else {
    //       setChannelsSelected(fetchedChannels[0]);
    //     }
    //   }
    };

    fetchChannels();
  }, [id]);

  useEffect(() => {
    if (channelsSelected) {
      localStorage.setItem('lastSelectedChannel', channelsSelected.id.toString());
    }
  }, [channelsSelected]);

  return (
    <ChannelContext.Provider value={{ channels, channelsSelected, setChannelsSelected }}>
      {children}
    </ChannelContext.Provider>
  );
};
