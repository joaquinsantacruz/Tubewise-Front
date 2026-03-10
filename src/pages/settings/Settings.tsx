import React, { useState, useEffect, useCallback, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import TeamAndPermissions from "../../components/organisms/TeamAndPermission";
import WorkspacesSelector from "../../components/organisms/WorkspacesSelector";
import InvitesActions from "../../components/organisms/InvitesActions";
import TabView from "../../components/molecules/TabView";
import ProjectSettings from "../../components/organisms/ProjectSettings";
import { TemplateTasksProvider } from "../../contexts/TemplateTasksContext";
import NotificationList from "../../components/molecules/NotificationList";
import UserProfileSettings from "../../components/organisms/UserProfileSettings";
import { SETTINGS_TABS } from "../../utils/navigation";
import type { SettingsTabKey } from "../../utils/navigation";
import { useChannel } from "../../contexts/ChannelContext";

const Settings: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [tabSelected, setTabSelected] = useState<SettingsTabKey>("team");
  const { channelsSelected, channelRole } = useChannel();
  const isInitialized = useRef(false);
  const lastURLTab = useRef<string>("");

  // Get current tab from URL or default to team
  const getCurrentTabFromURL = useCallback((): SettingsTabKey => {
    const tabParam = searchParams.get("tab") as SettingsTabKey;
    return tabParam && SETTINGS_TABS[tabParam] ? tabParam : "team";
  }, [searchParams]);

  // Initialize tab from URL on mount
  useEffect(() => {
    if (!isInitialized.current) {
      const urlTab = getCurrentTabFromURL();
      setTabSelected(urlTab);
      lastURLTab.current = urlTab;
      isInitialized.current = true;
    }
  }, [getCurrentTabFromURL]);

  // Handle tab selection
  const handleTab = useCallback(
    (tab: string) => {
      // Find the tab key by display name
      const tabKey = Object.entries(SETTINGS_TABS).find(
        ([, displayName]) => displayName === tab
      )?.[0] as SettingsTabKey;
      if (tabKey && tabKey !== tabSelected) {
        setTabSelected(tabKey);
        setSearchParams({ tab: tabKey });
        lastURLTab.current = tabKey;
      }
    },
    [tabSelected, setSearchParams]
  );

  // Sync with URL changes (only when URL changes externally)
  useEffect(() => {
    if (isInitialized.current) {
      const urlTab = getCurrentTabFromURL();
      if (urlTab !== lastURLTab.current) {
        setTabSelected(urlTab);
        lastURLTab.current = urlTab;
      }
    }
  }, [searchParams, getCurrentTabFromURL]);

  const renderTabContent = () => {
    switch (tabSelected) {
      case "profile":
        return <UserProfileSettings />;
      case "notifications":
        return <NotificationList />;
      case "team":
        return <TeamAndPermissions />;
      case "workspaces":
        return <WorkspacesSelector />;
      case "invites":
        return <InvitesActions />;
      case "project_settings":
        if (channelRole !== "collaborator") {
          return (
            <TemplateTasksProvider>
              <ProjectSettings template_id={channelsSelected?.id ?? 1} />
            </TemplateTasksProvider>
          );
        }
        return null;

      default:
        return null;
    }
  };
  return (
    <>
      <section>
        <TabView
          tabs={Object.values(SETTINGS_TABS)}
          selected={SETTINGS_TABS[tabSelected]}
          onSelect={handleTab}
          renderTabExtra={() => null}
        />
        <div className="bg-white mb-10 relative rounded-3xl h-auto min-h-0">
          <div className="w-full mt-6">{renderTabContent()}</div>
        </div>
      </section>
    </>
  );
};

export default Settings;
