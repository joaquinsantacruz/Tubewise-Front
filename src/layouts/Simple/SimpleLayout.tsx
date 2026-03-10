import React from "react";
import { Outlet } from "react-router-dom";
import { SessionProvider } from "../../contexts/SessionContext";
import { ChannelProvider } from "../../contexts/ChannelContext";

const SimpleLayout: React.FC = () => {
  return (
    <>
      <SessionProvider>
        <ChannelProvider>
          <header></header>
          <main className="bg-[#F3F3F3] w-full h-screen">
            <Outlet />
          </main>
          <footer></footer>
        </ChannelProvider>
      </SessionProvider>
    </>
  );
};

export default SimpleLayout;
