import React from "react";
import { Outlet } from "react-router-dom";
import { SessionProvider } from "../../contexts/SessionContext";
import { ChannelProvider } from "../../contexts/ChannelContext";
import CreatorDashboard from "./SubLayouts/CreatorDashboard";

const dashboardLayout: React.FC = () => {
  return (
    <SessionProvider>
      <ChannelProvider>
        {/* <PrivateRoutes> */}
        <div className="max-lg:hidden">{/* <Navbar /> */}</div>
        <div className="lg:hidden">{/* <NavbarMobile /> */}</div>
        <CreatorDashboard />
        <main className="w-full pl-[300px] max-lg:px-[10px] max-sm:pr-[10px] pr-[30px] pt-[20px]">
          <Outlet />
        </main>
        <footer></footer>
        {/* </PrivateRoutes> */}
      </ChannelProvider>
    </SessionProvider>
  );
};

export default dashboardLayout;
