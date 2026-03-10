import React from "react";
import LinkNav from "../atoms/LinkNav";
import ChannelWorkspaceSelector from "./ChannelWorkspaceSelector";
import { useChannel } from "../../contexts/ChannelContext";
import IconDashboard from "@/assets/icons/nav/dashboard.svg";
import IconFillDashboard from "@/assets/icons/nav/fill/dashboard.svg";

import IconIdeas from "@/assets/icons/nav/lightbulb_2.svg";
import IconFillIdeas from "@/assets/icons/nav/fill/lightbulb_2.svg";
import IconChat from "@/assets/icons/nav/chat.svg";

import IconRocketLaunch from "@/assets/icons/nav/rocket_launch.svg";
import IconFillRocketLaunch from "@/assets/icons/nav/fill/rocket_launch.svg";

import IconCalendar from "@/assets/icons/nav/calendar_today.svg";
import IconFillCalendar from "@/assets/icons/nav/fill/calendar_today.svg";

import IconSupport from "@/assets/icons/nav/support.svg";
// import IconFillSupport from "@/assets/icons/nav/fill/support.svg";

import IconSettings from "@/assets/icons/nav/settings.svg";
import IconFillSettings from "@/assets/icons/nav/fill/settings.svg";

import IconLogout from "@/assets/icons/nav/logout.svg";
// import IconFillLogout from "@/assets/icons/nav/fill/logout.svg";
import { useModal } from "../../hooks/useModal";
import LogoutConfirmation from "./LogoutConfirmation";

const Menu: React.FC = () => {
  const { openModal } = useModal();
  const { channelRole } = useChannel();
  return (
    <aside className="inter lg:hidden max-w-[300px] bg-white z-10 rounded-3xl h-screen pt-6 px-6 pb-10 overflow-y-auto">
      <div className="flex flex-col gap-y-10 items-center">
        {/* Logo */}
        <div>
          <img className="h-9" src="/Logo.png" alt="Logo Tubewise" />
        </div>

        {/* Canal selector */}
        <nav className="flex flex-col gap-y-7 w-full items-center">
          {channelRole === "channel_manager" && <ChannelWorkspaceSelector />}

          {/* Navegación principal */}
          <ul className="flex flex-col w-full gap-y-5">
            <li>
              <LinkNav
                route="/dashboard"
                text="Dashboard"
                image={IconDashboard}
                image_fill={IconFillDashboard}
              />
            </li>
            {channelRole !== "collaborator" ? (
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
            ) : (
              <></>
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
                image_fill={IconChat}
                image={IconChat}
                text={"Chat"}
              />
            </li>
          </ul>
        </nav>

        {/* Soporte y configuración */}
        <div className="w-full border-t border-[#D1D1D1] pt-8 mt-10">
          <ul className="flex flex-col gap-y-5">
            <li>
              <LinkNav
                route="/support"
                text="Support"
                image={IconSupport}
                image_fill={IconSupport}
              />
            </li>
            <li>
              <LinkNav
                route="/settings"
                text="Settings"
                image={IconSettings}
                image_fill={IconFillSettings}
              />
            </li>
            <li className="w-full">
              <div
                onClick={() => openModal("Logout", <LogoutConfirmation />)}
                className={`w-full px-4 py-2.5 text-[13px] flex items-center inter gap-4 transition-all rounded-full cursor-pointer
      text-[#454545] hover:bg-gray-100`}
              >
                <img src={IconLogout} alt="Logout" className="w-4.5 h-4.5" />
                <span className="font-medium">Logout</span>
              </div>
            </li>
          </ul>
        </div>
      </div>
    </aside>
  );
};

export default Menu;
