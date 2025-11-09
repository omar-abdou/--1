import React from 'react';

export enum Page {
  Home = 'Home',
  Chat = 'Chat',
  LiveChat = 'LiveChat',
  Resources = 'Resources',
  Profile = 'Profile',
  Settings = 'Settings',
}

export interface Message {
  id: number;
  sender: 'user' | 'bot';
  text: string;
  quickReplies?: string[];
  image?: string;
}

export interface Resource {
  id: number;
  title: string;
  category: string;
  description: string;
  image: string;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: React.FC<{ className?: string }>;
}

export type Theme = 'light' | 'dark';
export type FontSize = 'sm' | 'base' | 'lg';

export interface SettingsContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  fontSize: FontSize;
  setFontSize: (size: FontSize) => void;
}

export interface AchievementsContextType {
  unlockedAchievementIds: Set<string>;
  unlockAchievement: (id: string) => void;
}
