import React from "react";
import { Outlet } from "react-router-dom";
import { SessionProvider } from "../../contexts/SessionContext";
import { ChannelProvider } from "../../contexts/ChannelContext";
import { WorkspaceProvider } from "../../contexts/WorkspaceContext";
import PrivateRoutes from "../../routes/secure/PrivateRoutes";
import ErrorBoundary from "../../components/molecules/ErrorBoundary";

const SimpleLayout: React.FC = () => {
  return (
    <>
      <SessionProvider>
        <WorkspaceProvider>
          <ChannelProvider>
            <PrivateRoutes>
              <ErrorBoundary>
                <header></header>
                <main className="bg-[#F3F3F3] w-full h-screen">
                  <Outlet />
                </main>
                <footer></footer>
              </ErrorBoundary>
            </PrivateRoutes>
          </ChannelProvider>
        </WorkspaceProvider>
      </SessionProvider>
    </>
  );
};

export default SimpleLayout;
