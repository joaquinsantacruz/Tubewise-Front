import React from "react";
import LinkNav from "../atoms/LinkNav";
import HeaderSearch from "../molecules/search/HeaderSearch";
import ChannelWorkspaceSelector from "./ChannelWorkspaceSelector";

import IconDashboard from "@/assets/icons/nav/dashboard.svg";
import IconFillDashboard from "@/assets/icons/nav/fill/dashboard.svg";

import IconIdeas from "@/assets/icons/nav/lightbulb_2.svg";
import IconFillIdeas from "@/assets/icons/nav/fill/lightbulb_2.svg";

import IconRocketLaunch from "@/assets/icons/nav/rocket_launch.svg";
import IconFillRocketLaunch from "@/assets/icons/nav/fill/rocket_launch.svg";

import IconCalendar from "@/assets/icons/nav/calendar_today.svg";
import IconFillCalendar from "@/assets/icons/nav/fill/calendar_today.svg";

import IconAnalytics from "@/assets/icons/nav/database_search.svg";
import IconFillAnalytics from "@/assets/icons/nav/fill/database_search.svg";

import IconStrategy from "@/assets/icons/nav/chart_data.svg";
import IconFillStrategy from "@/assets/icons/nav/fill/chart_data.svg";

import IconSupport from "@/assets/icons/nav/support.svg";
// import IconFillSupport from "@/assets/icons/nav/fill/support.svg";

import IconSettings from "@/assets/icons/nav/settings.svg";
import IconFillSettings from "@/assets/icons/nav/fill/settings.svg";

import IconLogout from "@/assets/icons/nav/logout.svg";


const CreatorNavbar: React.FC = () => {
  return (
    <>
      <HeaderSearch />
      <aside className="inter max-lg:hidden w-full max-w-[300px] fixed h-full top-0 left-0 pt-6 p-10">
        <div className="flex flex-col gap-y-10 h-full items-center">
          <div>
            <img className="h-9" src="/Logo.png" alt="Logo Tubewise" />
          </div>

          <nav className="flex flex-col gap-y-7 w-[180px] items-center ">
            <ChannelWorkspaceSelector />

            <ul className="flex flex-col w-[150px] gap-y-5 list-none">
              <li className="w-full">
                <LinkNav
                  route={"/dashboard"}
                  image_fill={IconFillDashboard}
                  image={IconDashboard}
                  text={"Dashboard"}
                />
              </li>
              <li className="w-full">
                <LinkNav
                  route={"/dashboard/ideas"}
                  image_fill={IconFillIdeas}
                  image={IconIdeas}
                  text={"Ideas"}
                />
              </li>
              <li className="w-full">
                <LinkNav
                  route={"/dashboard/production"}
                  image_fill={IconFillRocketLaunch}
                  image={IconRocketLaunch}
                  text={"Production"}
                />
              </li>
              <li className="w-full">
                <LinkNav
                  route={"/dashboard/calendar"}
                  image_fill={IconFillCalendar}
                  image={IconCalendar}
                  text={"Calendar"}
                />
              </li>
              <li className="w-full">
                <LinkNav
                  route={"/dashboard/analytics"}
                  image_fill={IconFillAnalytics}
                  image={IconAnalytics}
                  text={"Analytics"}
                />
              </li>
              <li className="w-full">
                <LinkNav
                  route={"/dashboard/strategy"}
                  image_fill={IconFillStrategy}
                  image={IconStrategy}
                  text={"Strategy"}
                />
              </li>
            </ul>
          </nav>

          <div className="absolute bottom-10 border-t border-[#D1D1D1] w-[150px] pt-10">
            <ul className="flex flex-col gap-y-5 list-none">
              <li className="w-full">
                <LinkNav
                  route={"/support"}
                  image_fill={IconSupport}
                  image={IconSupport}
                  text={"Support"}
                />
              </li>
              <li className="w-full">
                <LinkNav
                  route={"/settings"}
                  image_fill={IconFillSettings}
                  image={IconSettings}
                  text={"Settings"}
                />
              </li>
              <li className="w-full">
                <LinkNav
                  route={"/logout"}
                  image_fill={IconLogout}
                  image={IconLogout}
                  text={"Logout"}
                />
              </li>
            </ul>
          </div>
        </div>
      </aside>
    </>
  );
};

export default CreatorNavbar;
