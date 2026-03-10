import React, { useState } from "react";
import profilePlaceholder from "../../assets/profile-placeholder.png";
import { USER_ROLES } from "../../constants/userRoles";
import { Ellipsis, ShieldUser, UserMinus } from "lucide-react";
import { useChannel } from "../../contexts/ChannelContext";
import MiniModal from "../atoms/Modals/MiniModal";
import { useModal } from "../../hooks/useModal";
import RemoveUserChannel from "./RemoveUserChannel";
import RoleChangeModal from "../organisms/RoleChangeModal";
import Guider from "../atoms/Guider";

import { useClickOutside } from "../../hooks/useClickOutside";
import { useId } from "../../hooks/useSession";

interface UserProps {
  user_id: number;
  name: string;
  email: string;
  status?: string;
  channel_user_id: number;
  profile_picture?: string;
  role?: string;
  isOpen: boolean;
  onToggle: () => void;
}

const formatRole = (role: string) => {
  return role.replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
};

const UserChannel: React.FC<UserProps> = ({
  user_id,
  name,
  email,
  profile_picture,
  channel_user_id,
  role = USER_ROLES.COLLABORATOR,
  isOpen,
  onToggle,
}) => {
  const [openGuider, setOpenGuider] = useState<boolean>(false);
  const { channelRole } = useChannel();
  const { openModal } = useModal();
  const id = useId();
  const handleRemoveModal = () => {
    openModal(
      "Remove channel user",
      <>
        <RemoveUserChannel user_id={user_id} username={name} />
      </>
    );
  };
  const modalRef = useClickOutside(() => {
    if (isOpen) onToggle();
  });

  const handleRoleChangeModal = () => {
    openModal(
      "Change user role",
      <>
        <RoleChangeModal id={channel_user_id} user={name} currentRole={role} />
      </>
    );
  };

  return (
    <>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="h-10 w-10 rounded-full overflow-hidden">
            <img
              src={profile_picture || profilePlaceholder}
              className="object-contain"
              alt=""
            />
          </div>
          <div className="flex text-sm flex-col">
            <p>{name}</p>
            <p className="text-xs opacity-65">{email}</p>
          </div>
        </div>

        <div className="flex relative items-center gap-x-3">
          <div className="px-4 py-1 text-sm opacity-90 border-[#D1D1D1] border rounded-lg">
            <p>{formatRole(role)}</p>
          </div>

          {channelRole === "channel_manager" && user_id !== Number(id) && (
            <>
              <Ellipsis
                onClick={onToggle}
                className="cursor-pointer"
                size={18}
              />

              <div className="absolute right-1.5 top-4.5 z-10">
                {isOpen && (
                  <div ref={modalRef}>
                    {openGuider && (
                      <>
                        <Guider
                          show={openGuider}
                          position="bottom-[-80px] left-1/2 transform -translate-x-1/2 w-44 p-3 text-center whitespace-normal"
                        >
                          To perform this action <br /> on an assistant manager, <br /> you
                          must first change <br /> their role to collaborator.
                        </Guider>
                      </>
                    )}
                    <MiniModal>
                      <ul className="text-sm inter flex flex-col">
                        <li
                          onClick={handleRoleChangeModal}
                          className="cursor-pointer hover:bg-[#D1D1D1] flex gap-x-2 items-center p-3 py-1.5"
                        >
                          <ShieldUser size={15} fill="black" /> Change role
                        </li>
                        {role !== USER_ROLES.ASSISTANT_MANAGER ? (
                          <>
                            <li
                              onClick={handleRemoveModal}
                              className="cursor-pointer hover:bg-[#D1D1D1] flex gap-x-2 items-center p-3 py-1.5"
                            >
                              <UserMinus size={15} /> Remove
                            </li>
                          </>
                        ) : (
                          <>
                            <li
                              onMouseEnter={() => {
                                setOpenGuider(true);
                              }}
                              onMouseLeave={() => {
                                setOpenGuider(false);
                              }}
                              className="cursor-not-allowed relative text-black/50 bg-white flex gap-x-2 items-center p-3 py-1.5"
                            >
                              <UserMinus size={15} /> Remove
                            </li>
                          </>
                        )}
                      </ul>
                    </MiniModal>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
};

export default UserChannel;
