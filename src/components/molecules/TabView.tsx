import React, {useState, useEffect} from "react";
import { useChannel } from "../../contexts/ChannelContext";

interface TabViewProps {
  tabs: string[];
  selected: string;
  onSelect: (tab: string) => void;
  renderTabExtra?: (tab: string) => React.ReactNode;
  renderTabFirst?: (tab: string) => React.ReactNode;
  className?: string;
}

const TabView: React.FC<TabViewProps> = ({
  tabs,
  selected,
  onSelect,
  renderTabExtra,
  renderTabFirst,
  className = "",
}) => {
  const {channelRole} = useChannel();
  const [tabFilter, setTabFilter] = useState<string[]>([])

  const handleTabs =  async () => {
      let newTabs = []
      if(channelRole === "collaborator"){
        newTabs =  await tabs.filter(t => t !== 'Project Settings')
        setTabFilter(newTabs);
      }else{
        setTabFilter(tabs);
      }

  }

  useEffect(() => {
    handleTabs()
  }, [channelRole])

  return (
    <>
      <ul
        className={`w-full inter flex text-sm items-center bg-transparent ${className}`}
      >
        {tabFilter.map((tab) => (
          <li
            key={tab}
            onClick={() => onSelect(tab)}
            className={`text-center py-2 w-full cursor-pointer transition-all flex items-center justify-center gap-2 ${
              selected === tab
                ? "border-b-2 border-[#FA280F] font-semibold text-black"
                : "border-b-2 border-[#D1D1D1] text-black/60"
            }`}
          >
            {renderTabFirst && renderTabFirst(tab)}
            <span>{tab}</span>
            {renderTabExtra && renderTabExtra(tab)}
          </li>
        ))}
      </ul>
    </>
  );
};

export default TabView;
