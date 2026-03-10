import React from 'react'
import LinkNav from '../atoms/LinkNav';
import ChannelWorkspaceSelector from './ChannelWorkspaceSelector';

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
// import IconFillLogout from "@/assets/icons/nav/fill/logout.svg";

const Menu: React.FC = () => {
    return (
        <aside className='inter lg:hidden max-w-[300px] bg-white z-10 rounded-3xl h-screen pt-6 px-6 pb-10 overflow-y-auto'>
            <div className='flex flex-col gap-y-10 items-center'>
                {/* Logo */}
                <div>
                    <img className='h-9' src="/Logo.png" alt="Logo Tubewise" />
                </div>

                {/* Canal selector */}
                <nav className='flex flex-col gap-y-7 w-full items-center'>
                    <ChannelWorkspaceSelector />

                    {/* Navegación principal */}
                    <ul className='flex flex-col w-full gap-y-5'>
                        <li><LinkNav route='/dashboard' text='Dashboard' image={IconDashboard} image_fill={IconFillDashboard} /></li>
                        <li><LinkNav route='/dashboard/ideas' text='Ideas' image={IconIdeas} image_fill={IconFillIdeas} /></li>
                        <li><LinkNav route='/dashboard/production' text='Production' image={IconRocketLaunch} image_fill={IconFillRocketLaunch} /></li>
                        <li><LinkNav route='/dashboard/calendar' text='Calendar' image={IconCalendar} image_fill={IconFillCalendar} /></li>
                        <li><LinkNav route='/dashboard/analytics' text='Analytics' image={IconAnalytics} image_fill={IconFillAnalytics} /></li>
                        <li><LinkNav route='/dashboard/strategy' text='Strategy' image={IconStrategy} image_fill={IconFillStrategy} /></li>
                    </ul>
                </nav>

                {/* Soporte y configuración */}
                <div className='w-full border-t border-[#D1D1D1] pt-8 mt-10'>
                    <ul className='flex flex-col gap-y-5'>
                        <li><LinkNav route='/support' text='Support' image={IconSupport} image_fill={IconSupport} /></li>
                        <li><LinkNav route='/settings' text='Settings' image={IconSettings} image_fill={IconFillSettings} /></li>
                        <li><LinkNav route='/logout' text='Logout' image={IconLogout} image_fill={IconLogout} /></li>
                    </ul>
                </div>
            </div>
        </aside>
    )
}

export default Menu;
