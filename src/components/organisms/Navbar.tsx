import React from "react";
import LinkNav from "../atoms/LinkNav";
import HeaderSearch from "../molecules/search/HeaderSearch";
import ChannelWorkspaceSelector from "./ChannelWorkspaceSelector";

import BarLoader from "../atoms/Loaders/BarLoader";

import IconDashboard from "@/assets/icons/nav/dashboard.svg";
import IconFillDashboard from "@/assets/icons/nav/fill/dashboard.svg";

import IconIdeas from "@/assets/icons/nav/lightbulb_2.svg";
import IconFillIdeas from "@/assets/icons/nav/fill/lightbulb_2.svg";

import IconRocketLaunch from "@/assets/icons/nav/rocket_launch.svg";
import IconFillRocketLaunch from "@/assets/icons/nav/fill/rocket_launch.svg";

import IconCalendar from "@/assets/icons/nav/calendar_today.svg";
import IconFillCalendar from "@/assets/icons/nav/fill/calendar_today.svg";

import IconChat from "@/assets/icons/nav/chat.svg";
import IconFillChat from "@/assets/icons/nav/fill/chat.svg";

// import IconSupport from "@/assets/icons/nav/support.svg";
// import IconFillSupport from "@/assets/icons/nav/fill/support.svg";

import IconSettings from "@/assets/icons/nav/settings.svg";
import IconFillSettings from "@/assets/icons/nav/fill/settings.svg";

import IconLogout from "@/assets/icons/nav/logout.svg";

import { useModal } from "../../hooks/useModal";
import { useChannel } from "../../contexts/ChannelContext";
import LogoutConfirmation from "./LogoutConfirmation";

const CreatorNavbar: React.FC = () => {
  const { openModal } = useModal();
  const { channelRole } = useChannel();
  return (
    <>
      <HeaderSearch />
      <aside className="inter max-lg:hidden w-full max-w-[300px] fixed h-full top-0 left-0 pt-8 p-10">
        <div className="flex flex-col gap-y-10 h-full items-center">
          <img className="h-9" src="/Logo.png" alt="Logo Tubewise" />

          {channelRole ? (
            <>
              <nav className="flex flex-col gap-y-7 w-full items-start">
                {channelRole !== "collaborator" && (
                  <ChannelWorkspaceSelector />
                )}

                <ul className="flex flex-col w-full gap-y-5 list-none">
                  <li className="w-full">
                    <LinkNav
                      route={"/dashboard"}
                      image_fill={IconFillDashboard}
                      image={IconDashboard}
                      text={"Dashboard"}
                    />
                  </li>
                  {channelRole !== "collaborator" && (
                    <>
                      <li className="w-full">
                        <LinkNav
                          route={"/ideas"}
                          image_fill={IconFillIdeas}
                          image={IconIdeas}
                          text={"Ideas"}
                        />
                      </li>
                      <li className="w-full">
                        <LinkNav
                          route={"/production"}
                          image_fill={IconFillRocketLaunch}
                          image={IconRocketLaunch}
                          text={"Production"}
                        />
                      </li>
                    </>
                  )}
                  <li className="w-full">
                    <LinkNav
                      route={"/calendar"}
                      image_fill={IconFillCalendar}
                      image={IconCalendar}
                      text={"Calendar"}
                    />
                  </li>
                  <li className="w-full">
                    <LinkNav
                      route={"/tasks"}
                      image_fill={IconFillIdeas}
                      image={IconIdeas}
                      text={"Tasks"}
                    />
                  </li>
                  <li className="w-full">
                    <LinkNav
                      route={"/chat"}
                      image_fill={IconFillChat}
                      image={IconChat}
                      text={"Chat"}
                    />
                  </li>
                </ul>
              </nav>
            </>
          ) : (
            <>
              <ul className="w-full flex flex-col gap-y-7">
                <li className="w-full px-4">
                  <BarLoader width={200} height={30} />
                </li>
                <li className="w-full px-4">
                  <BarLoader width={200} height={30} />
                </li>
                <li className="w-full px-4">
                  <BarLoader width={200} height={30} />
                </li>
              </ul>
            </>
          )}

          <div className="absolute bottom-10 w-full pt-10 p-10">
            <ul className="flex flex-col gap-y-5 list-none">
              {/* <li className="w-full">
                <LinkNav
                  route={"/support"}
                  image_fill={IconSupport}
                  image={IconSupport}
                  text={"Support"}
                />
              </li> */}
              <li className="w-full">
                <LinkNav
                  route={"/settings"}
                  image_fill={IconFillSettings}
                  image={IconSettings}
                  text={"Settings"}
                />
              </li>
              <li className="w-full">
                <div
                  onClick={() => openModal("Logout", <LogoutConfirmation />)}
                  className={`w-full px-4 py-2 text-[15px] flex items-center inter gap-4 transition-all rounded-full cursor-pointer
      text-black hover:bg-gray-200`}
                >
                  <img src={IconLogout} alt="Logout" className="w-4.5 h-4.5" />
                  <span className="font-medium">Logout</span>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </aside>
    </>
  );
};

export default CreatorNavbar;
