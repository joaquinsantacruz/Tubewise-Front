/**
 * Navigate to a specific settings tab
 * @param navigate - React Router navigate function
 * @param tab - The tab key to navigate to
 */
export const navigateToSettingsTab = (navigate: any, tab: string) => {
  navigate(`/settings?tab=${encodeURIComponent(tab)}`);
};

/**
 * Get the current tab from URL search params
 * @param searchParams - URL search parameters
 * @param defaultTab - Default tab if none is specified
 * @returns The current tab name
 */
export const getCurrentTab = (searchParams: URLSearchParams, defaultTab: string = "team") => {
  const tabParam = searchParams.get('tab');
  return tabParam || defaultTab;
};

/**
 * Tab configuration for settings
 */
export const SETTINGS_TABS = {
  'team': 'Team & Permissions',
  'workspaces': 'Workspaces',
  'invites': 'Invites',
  'profile': 'Profile',
  'notifications': 'Notifications',
  'project_settings': 'Project Settings',
} as const;

export type SettingsTabKey = keyof typeof SETTINGS_TABS; 