import React from "react";
import UserPlaceholeder from "@/assets/user.png";
import BarLoader from "../atoms/Loaders/BarLoader";
import CircularLoader from "../atoms/Loaders/CircularLoader";

interface UserInfo {
  name: string;
  profile_picture: string;
}

const UserComponent: React.FC<UserInfo> = ({ name, profile_picture }) => {
  return (
    <div className="flex w-full items-center  gap-4">
      {profile_picture === "" || name === "" ? (
        // Mostrar loader mientras falta data
        <div className="flex items-center gap-x-2">
          <CircularLoader width={12} height={12} />
          <BarLoader width={250} height={16} />
        </div>
      ) : (
        // Mostrar usuario cuando hay data
        <>
          <img
            src={profile_picture || UserPlaceholeder}
            alt={`${name} avatar`}
            className="w-12 h-12 rounded-full border-[#FF3F28] border-1 object-cover"
          />
          <span className="text-gray-800 text-2xl font-medium">
            Hi, {name} 👋
          </span>
        </>
      )}
    </div>
  );
};

export default UserComponent;
