export const USER_ROLES = {
  CHANNEL_MANAGER: 'channel_manager',
  ASSISTANT_MANAGER: 'assistant_manager',
  COLLABORATOR: 'collaborator'
} as const;

export type UserRole = typeof USER_ROLES[keyof typeof USER_ROLES]; 