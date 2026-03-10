import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import UserComponent from "../../components/molecules/UserComponent";
import EntryDashboard from "../../components/molecules/EntryDashboard";
import IconRounded from "../../components/atoms/IconRounded";
import Chat from "@/assets/icons/chat.svg";
import Notifys from "@/assets/icons/notifications.svg";
import { LogOut } from "lucide-react";
import type { User } from "../../types/user";
// import { useChannel } from '../../contexts/ChannelContext';
import { useUser } from "../../hooks/useSession";

const Init: React.FC = () => {
  // const { channelsSelected } = useChannel();

  const userData = useUser();
  const [user, setUser] = useState<User>({
    id: 0,
    name: "",
    email: "",
    profile_picture: "",
  });

  useEffect(() => {
    
    setUser(userData);
  }, [userData]);

  return (
    <section className="inter pt-10 max-w-[1120px] mx-auto px-4">
      <div>
        <div
          className="h-12  bg-[url('/Logo.png')] bg-no-repeat bg-contain bg-center"
          role="img"
          aria-label="Tubewise logo"
        >
          <h1 className="sr-only">Tubewise</h1>
        </div>
        <p className="text-center text-gray-700 mt-8 text-lg max-w-[700px] mx-auto">
          Welcome to Tubewise. Start by creating your workspace or join an
          existing one to grow together with your team.
        </p>
      </div>

      <div className="mt-7 flex items-center justify-end max-w-2xl mx-auto  gap-2">
        <IconRounded img={Chat} />
        <IconRounded img={Notifys} />
      </div>
      <div className="mt-3 flex flex-col items-center max-w-2xl mx-auto  gap-6">
        <div className="w-full bg-white overflow-hidden rounded-xl flex flex-col gap-y-2  border-[#D1D1D1]/30 max-w-2xl">
          <div className=" flex justify-between items-center p-3">
            <UserComponent profile_picture={user.profile_picture} name={user.name} />
            <button className="flex gap-x-2 border items-center px-2 py-1  rounded-3xl text-sm border-gray-400/60 text-gray-400 ">
              <LogOut size={20} strokeWidth={1.4} />
              Logout
            </button>
          </div>

          {/* {channelsSelected && <EntryDashboard name={channelsSelected.name} logo={channelsSelected.logo} />} */}
          <EntryDashboard name={"TriviaDaily"} logo={""} />
        </div>

        {/* JOIN workspace */}
        <div className="w-full flex flex-col rounded-xl  gap-y-2 bg-white overflow-hidden border border-[#D1D1D1]/30">
          <div className="bg-white p-8 w-full max-w-2xl text-center">
            <h3 className="text-lg font-semibold mb-2">Join a workspace</h3>
            <p className="text-gray-600 mb-4">
              Use an invitation code to connect with your team.
            </p>
            <div className="flex gap-x-2 items-center">
              <input
                type="text"
                placeholder="Enter the code"
                className="border border-gray-300 w-full rounded-full px-4 py-2  text-sm focus:outline-none focus:ring-2 focus:ring-[#FF3F28]"
              />
              <button className=" bg-[#FA280F] text-white px-5 py-2 cursor-pointer rounded-full hover:bg-white border border-[#FF3F28] hover:text-[#FA280F] transition ">
                Join
              </button>
            </div>
          </div>

          {/* Separator */}
          <div className="flex px-4 items-center w-full max-w-2xl">
            <hr className="flex-grow border-t border-gray-300" />
            <span className="mx-3 text-sm text-gray-500">or</span>
            <hr className="flex-grow border-t border-gray-300" />
          </div>

          {/* CREATE workspace */}
          <div className="text-center bg-white p-8 w-full max-w-2xl">
            <h2 className="text-xl font-semibold mb-2">
              Want to create your first workspace?
            </h2>
            <p className="text-gray-600 mb-4">
              Get a plan and start your growth journey.
            </p>
            <Link
              to={"/pricing"}
              className="bg-[#FA280F] text-white px-5 hover:text-[#FA280F] py-2 rounded-full cursor-pointer hover:bg-white border border-[#FF3F28] transition"
            >
              Get a Plan
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Init;
