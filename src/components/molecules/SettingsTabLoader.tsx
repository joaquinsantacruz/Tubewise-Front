import React from "react";
import CircularLoader from "../atoms/Loaders/CircularLoader";

interface SettingsTabLoaderProps {
  title: string;
  description: string;
}

const SettingsTabLoader: React.FC<SettingsTabLoaderProps> = ({ 
  title, 
  description,
}) => {
  return (
    <div className="bg-white rounded-3xl border border-[#E7E7E7] overflow-hidden">
      <div className="px-8 py-6 border-b border-[#E7E7E7]">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-800">{title}</h2>
            <p className="text-sm text-gray-500 mt-1">{description}</p>
          </div>
        </div>
      </div>
      <div className="px-8 py-12 text-center min-h-[400px] flex items-center justify-center">
        <div className="flex flex-col items-center justify-center gap-4">
          <CircularLoader size={40} />
        </div>
      </div>
    </div>
  );
};

export default SettingsTabLoader; 