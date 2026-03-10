import React, { useState, useEffect } from "react";
import { useChannel } from "../../contexts/ChannelContext";
import { get_channels_by_user } from "../../services/channels.service";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useToast } from "../../hooks/useToast";
import SettingsTabLoader from "../molecules/SettingsTabLoader";

interface Channel {
  id: number;
  channel_name: string;
  logo?: string;
}

interface Workspace {
  id: number;
  name: string;
  owner_id: number;
  channels: Channel[];
}

const WorkspacesSelector: React.FC = () => {
  const { workspaceSelected, setWorkspaceSelected, refetchChannels } = useChannel();
  const [allSpaces, setAllSpaces] = useState<Workspace[]>([]);
  const [expandedWorkspaceId, setExpandedWorkspaceId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const { showToast } = useToast();

  useEffect(() => {
    async function fetchSpaces() {
      setIsLoading(true);
      try {
        const response = await get_channels_by_user();
        setAllSpaces(response);
      } catch (error) {
        console.error("Failed to fetch workspaces:", error);
        showToast({
          type: "error",
          title: "Error",
          description: "Failed to load workspaces. Please try again.",
        });
      } finally {
        setIsLoading(false);
      }
    }
    fetchSpaces();
  }, [showToast]);

  const toggleAccordion = (id: number) => {
    setExpandedWorkspaceId(expandedWorkspaceId === id ? null : id);
  };

  const changeTheWorkspace = async (id: number) => {
    try {
      setWorkspaceSelected(id);
      refetchChannels(id)
    } catch (error) {
      showToast({
        type: "error",
        title: "Error",
        description: "Something went wrong selecting a workspace. Please try again.",
      });
    }
  };

  if (isLoading) {
    return (
      <SettingsTabLoader
        title="Workspaces"
        description="Click a workspace to select it or view its channels"
      />
    );
  }

  return (
    <div className="bg-white rounded-3xl border border-[#E7E7E7] overflow-hidden">
      <div className="px-8 py-6 border-b border-[#E7E7E7]">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-800">Workspaces</h2>
            <p className="text-sm text-gray-500 mt-1">Click a workspace to select it or view its channels</p>
          </div>
        </div>
      </div>
      
      <div className="px-8 py-6">
        <ul className="flex flex-col gap-y-4">
          {allSpaces.map((workspace) => {
            const isExpanded = expandedWorkspaceId === workspace.id;
            const isSelected = workspace.id === workspaceSelected;

            return (
              <li
                key={workspace.id}
                className="border border-[#E7E7E7] rounded-xl p-4 hover:border-[#FA280F] transition-colors"
              >
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-semibold text-gray-800">{workspace.name}</h3>
                    <p className="text-sm text-gray-500">
                      {workspace.channels.length} channel{workspace.channels.length !== 1 ? 's' : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => changeTheWorkspace(workspace.id)}
                      className={`px-4 py-2 text-sm rounded-full transition-colors ${
                        isSelected
                          ? 'bg-[#FA280F] text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {isSelected ? 'Selected' : 'Select'}
                    </button>
                    <button
                      onClick={() => toggleAccordion(workspace.id)}
                      className="p-2 hover:bg-gray-100 rounded-full cursor-pointer transition-colors"
                    >
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4 text-gray-500" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-gray-500" />
                      )}
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="mt-4 pt-4 border-t border-[#E7E7E7]">
                    <h4 className="text-sm font-medium text-gray-700 mb-3">Channels:</h4>
                    <div className="space-y-2">
                      {workspace.channels.map((channel) => (
                        <div
                          key={channel.id}
                          className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg"
                        >
                          <img
                            src={channel.logo || "/default-avatar.png"}
                            alt={channel.channel_name}
                            className="w-8 h-8 rounded-full object-cover"
                          />
                          <span className="text-sm text-gray-700">{channel.channel_name}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};

export default WorkspacesSelector;
