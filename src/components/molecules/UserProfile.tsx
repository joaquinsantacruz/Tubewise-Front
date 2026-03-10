import { useEffect, useState } from "react";
import { useUser } from "../../hooks/useSession";
import CircularPulseLoader from "../atoms/Loaders/CircularPulseLoader";
import BarLoader from "../atoms/Loaders/BarLoader";
import type { User } from "../../types/user";
import profilePlaceholder from "../../assets/profile-placeholder.png";
import { useChannel } from "../../contexts/ChannelContext";
import { USER_ROLES } from "../../constants/userRoles";

const UserProfile = () => {
  const userData = useUser();
  const { channelRole } = useChannel();

  const [user, setUser] = useState<User>({
    id: 0,
    name: "",
    email: "",
    profile_picture: "",
  });

  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    if (userData) {
      setUser(userData);
      setIsLoading(false);
    }
  }, [userData]);

  return (
    <div className="flex items-center gap-2">
      <div className="text-sm leading-tight max-[420px]:text-[10px] max-[370px]:hidden text-right">
        {isLoading ? (
          <>
            <div className="flex flex-col gap-y-1">
              <BarLoader width={100} height={10} />
              <BarLoader width={100} height={10} />
            </div>
          </>
        ) : (
          <>
            <p className="inter">{user.name || "Name"}</p>
            <p className="text-gray-500 text-xs">
              {channelRole === USER_ROLES.CHANNEL_MANAGER
                ? "Channel Manager"
                : channelRole === USER_ROLES.ASSISTANT_MANAGER
                ? "Assistant Manager"
                : "Collaborator"}
            </p>
          </>
        )}
      </div>
      <div className="border rounded-full border-[#D1D1D1] overflow-hidden flex items-center justify-center h-10 w-10">
        {isLoading ? (
          <CircularPulseLoader width={10} height={10} />
        ) : (
          <img
            className="w-full h-full object-cover"
            src={user.profile_picture || profilePlaceholder}
            alt="img user"
          />
        )}
      </div>
    </div>
  );
};

export default UserProfile;
