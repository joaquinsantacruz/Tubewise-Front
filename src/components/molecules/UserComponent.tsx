import React from "react";
import BarLoader from "../atoms/Loaders/BarLoader";
import CircularPulseLoader from "../atoms/Loaders/CircularPulseLoader";
import profilePlaceholder from '../../assets/profile-placeholder.png';
interface UserInfo {
  name: string;
  profile_picture: string;
}

const UserComponent: React.FC<UserInfo> = ({ name, profile_picture }) => {
  return (
    <div className="flex w-full items-center  gap-4">
      {profile_picture === "" || name === "" ? (
        <div className="flex items-center gap-x-2">
          <CircularPulseLoader width={12} height={12} />
          <BarLoader width={250} height={16} />
        </div>
      ) : (
        <>
          {profile_picture ? (
            <div className="h-15 w-15  rounded-full overflow-hidden">
              <img
                src={profile_picture || profilePlaceholder}
                className="object-cover"
                alt=""
              />
            </div>
          ) : (
            <div className="h-15 w-15 rounded-full overflow-hidden">
              <img src={profilePlaceholder} className="object-cover" alt="" />
            </div>
          )}
          <span className="text-gray-800 text-2xl font-medium">
            Hi, {name} 👋
          </span>
        </>
      )}
    </div>
  );
};

export default UserComponent;
