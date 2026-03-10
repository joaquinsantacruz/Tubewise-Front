import React, { useEffect } from "react";
import { Outlet } from "react-router-dom";
import { SessionProvider } from "../../contexts/SessionContext";
import { ChannelProvider, useChannel } from "../../contexts/ChannelContext";
import { IdeasProvider } from "../../contexts/IdeasContext";
import PrivateRoutes from "../../routes/secure/PrivateRoutes";
import CreatorDashboard from "./DashboardLayout/CreatorDashboard";
import { WorkspaceProvider } from "../../contexts/WorkspaceContext";
import { ProjectsProvider } from "../../contexts/ProductionContext";
import { TasksProvider } from "../../contexts/TasksContext";
import ChannelSelected from "../../routes/secure/ChannelSelected";
import { ModalProvider } from "../../contexts/ModalContext";
import { CategoriesProvider } from "../../contexts/CategoriesContext";
import { SearchProvider } from "../../contexts/SearchContext";
import { WebSocketProvider } from "../../contexts/WebSocketContext";
import { ChatProvider } from "../../contexts/ChatContext";
import ErrorBoundary from "../../components/molecules/ErrorBoundary";
import { useModal } from "../../hooks/useModal";
import ChannelCreated from "../../components/organisms/ChannelCreated";
import RolePermission from "../../routes/secure/RolePermission";
import { DeliveryProvider } from "../../contexts/DeliveryContext";
import AppSuspenseLoader from "../../components/atoms/Loaders/AppSuspenseLoader";
import { NotificationProvider } from "../../contexts/NotificationContext";

const ChannelCreatedListener = () => {
  const { openModal } = useModal();
  const { channelCreated, setChannelCreated } = useChannel();

  useEffect(() => {
    if (channelCreated) {
      openModal(
        "Channel created",
        <ChannelCreated channel={channelCreated} />,
        () => {
          setChannelCreated(null);
          localStorage.removeItem("channel_created");
        }
      );
    }
  }, [channelCreated, openModal, setChannelCreated]);

  return null;
};

const AppLayoutContent = () => {
  const { changed } = useChannel();
  return (
    <>
      <div className="max-lg:hidden">{/* <Navbar /> */}</div>
      <div className="lg:hidden">{/* <NavbarMobile /> */}</div>
      <CreatorDashboard />
      <main className="w-full pl-[300px] max-lg:px-[10px] max-sm:pr-[10px] pr-[30px] pt-[25px]">
        {!changed ? (
          <Outlet />
        ) : (
          <>
            <AppSuspenseLoader />
          </>
        )}
      </main>
      <footer></footer>

      <ChannelCreatedListener />
    </>
  );
};

const AppLayout: React.FC = () => {
  return (
    <SessionProvider>
      <WorkspaceProvider>
        <ChannelProvider>
          <ProjectsProvider>
            <IdeasProvider>
              <TasksProvider>
                <SearchProvider>
                  <PrivateRoutes>
                    <ChannelSelected>
                      <RolePermission>
                        <CategoriesProvider>
                          <DeliveryProvider>
                            <WebSocketProvider>
                              <ChatProvider>
                                <ModalProvider>
                                  <NotificationProvider>
                                    <ErrorBoundary>
                                      <AppLayoutContent />
                                    </ErrorBoundary>
                                  </NotificationProvider>
                                </ModalProvider>
                              </ChatProvider>
                            </WebSocketProvider>
                          </DeliveryProvider>
                        </CategoriesProvider>
                      </RolePermission>
                    </ChannelSelected>
                  </PrivateRoutes>
                </SearchProvider>
              </TasksProvider>
            </IdeasProvider>
          </ProjectsProvider>
        </ChannelProvider>
      </WorkspaceProvider>
    </SessionProvider>
  );
};

export default AppLayout;
