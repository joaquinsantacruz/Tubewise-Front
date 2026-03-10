export enum UserRole {
  CHANNEL_MANAGER = 'channel_manager',
  COLLABORATOR = 'collaborator'
}

export interface User{
    id: number, // 1
    name: string, // Thomas Chaures
    email: string, // example@gmail.com
    profile_picture: string
    role?: string
    // created_at: string, // 16-12-2003
    // account_type: number,  // 1, 2, 3
    // role: string // admin or user
}

export interface UserProfileType{
    name: string,
    profile_picture: string
}