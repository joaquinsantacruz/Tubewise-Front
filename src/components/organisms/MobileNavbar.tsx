import React, { useState } from "react";
import SearchMobile from "../molecules/search/SearchMobile";
import UserProfile from "../molecules/UserProfile";
import MenuButton from "../molecules/MenuButton";
import Menu from "./Menu";
import IconRounded from "../atoms/IconRounded";
import Notify from "@/assets/icons/notifications.svg";


const CreatorMobileNavbar: React.FC = () => {
  const [open, setOpen] = useState(false);

  const handleMenu = () => {
    setOpen(!open);
  };
  return (
    <>
      <header
        className={`z-20 pl-[10px]  transition-all pr-[10px] pt-4 w-full ${
          open && "fixed"
        }`}
      >
        <div className="bg-white w-full px-4 py-3 rounded-full flex justify-between items-center gap-5">
          <div className="flex items-center gap-5 shrink-0">
            {/* SEARCH BAR */}
            <div onClick={handleMenu}>
              <MenuButton open={open} />
            </div>
            <SearchMobile />
            <IconRounded img={Notify} />
          </div>

          {/* RIGHT SIDE ICONS + USER */}
          <div className="flex items-center gap-5 shrink-0">
            <UserProfile name="" profile_picture="" />
          </div>
        </div>
      </header>
      {open && (
        <>
          {" "}
          <div className="fixed z-0 bg-black/10 transition-all w-full h-full top-0"></div>
        </>
      )}

      <div
        className={`h-full fixed top-24 transition-all  ${
          open ? " left-3 z-10" : "left-[-100%]"
        }`}
      >
        <Menu />
      </div>
    </>
  );
};

export default CreatorMobileNavbar;
