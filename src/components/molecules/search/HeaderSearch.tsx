import React from "react";
import IconRounded from "../../atoms/IconRounded";
import UserProfile from "../UserProfile";
import Chat from "@/assets/icons/chat.svg";
import Notifys from "@/assets/icons/notifications.svg";
import Lupa from "@/assets/icons/mystery.svg";

const HeaderSearch: React.FC = () => {
  return (
    <header className="lg:pl-[300px] max-lg:hidden pl-[30px] transition-all pr-[30px] pt-4 w-full">
      <div className="bg-white w-full px-4 py-3 rounded-full flex justify-between items-center gap-5">
        {/* SEARCH BAR */}
        <form className="flex-1 w-full relative">
          <div className="absolute top-1/2 -translate-y-1/2 left-4">
            <img className="h-5 w-5 object-contain" src={Lupa} alt="" />
          </div>
          <input
            className="border border-[#D1D1D1] w-full rounded-full p-2 pl-11 text-base outline-none"
            type="text"
            placeholder="Search videos, ideas"
          />
        </form>

        {/* RIGHT SIDE ICONS + USER */}
        <div className="flex items-center gap-5 shrink-0">
          <IconRounded img={Chat} />
          <IconRounded img={Notifys} />
          <UserProfile name={""} profile_picture={""} />
        </div>
      </div>
    </header>
  );
};

export default HeaderSearch;
