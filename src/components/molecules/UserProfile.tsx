import React, { useEffect, useState } from "react";
import type { UserProfileType } from "../../types/user";
import { useId, useUser } from "../../hooks/useSession";
import CircularLoader from "../atoms/Loaders/CircularLoader";
import BarLoader from "../atoms/Loaders/BarLoader";

const UserProfile: React.FC<UserProfileType> = ({
  name = "",
  profile_picture = "src/assets/user.png",
}) => {
  const [user, setUser] = useState<UserProfileType>({
    name: name,
    profile_picture: profile_picture,
  });

  const [isLoading, setIsLoading] = useState<boolean>(true);

  const id = useId();
  const userData = useUser();

  useEffect(() => {
    const fetchUser = async () => {
      if (!id) return;
      if (userData) {
        setUser(userData);
        setIsLoading(false);
      }
    };

    fetchUser();
  }, [id]);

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
            <p className="inter">{user.name || "Cameron Williamson"}</p>
            <p className="text-gray-500 text-xs">Channel Manager</p>
          </>
        )}
      </div>
      <div className="border rounded-full border-[#D1D1D1] overflow-hidden flex items-center justify-center h-10 w-10">
        {isLoading ? (
          <CircularLoader width={10} height={10} />
        ) : (
          <img
            className="w-full h-full object-contain"
            src={user.profile_picture || "src/assets/user.png"}
            alt="img user"
          />
        )}
      </div>
    </div>
  );
};

export default UserProfile;
