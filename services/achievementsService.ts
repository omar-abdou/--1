import React from 'react';
import { Achievement } from '../types';
import ChatIcon from '../components/icons/ChatIcon';
import BulbIcon from '../components/icons/BulbIcon';
import BookIcon from '../components/icons/BookIcon';
import CogIcon from '../components/icons/CogIcon';

// Fix: Define the icon component using React.createElement to avoid using JSX in a .ts file.
const QuickLearnerIcon: React.FC<{ className?: string }> = (props) => (
  React.createElement('svg', { xmlns: "http://www.w3.org/2000/svg", ...props, viewBox: "0 0 24 24", strokeWidth: "2", stroke: "currentColor", fill: "none", strokeLinecap: "round", strokeLinejoin: "round"},
    React.createElement('path', { stroke: "none", d: "M0 0h24v24H0z", fill: "none"}),
    React.createElement('path', { d: "M3 12h1m8 -9v1m8 8h1m-15.4 -6.4l.7 .7m12.1 -.7l-.7 .7" }),
    React.createElement('path', { d: "M9 16a5 5 0 1 1 6 0a3.5 3.5 0 0 0 -1 3a2 2 0 0 1 -4 0a3.5 3.5 0 0 0 -1 -3" }),
    React.createElement('line', { x1: "9.7", y1: "17", x2: "14.3", y2: "17" }),
    React.createElement('polyline', { points: "15 6 15 3 12 3 12 6 15 6" }),
    React.createElement('line', { x1: "12", y1: "6", x2: "13.5", y2: "4.5" })
  )
);

// Using React components directly as icons
export const achievements: Achievement[] = [
  {
    id: 'FIRST_CHAT',
    name: 'أول محادثة',
    description: 'لقد بدأت أول محادثة لك! بداية رائعة.',
    icon: ChatIcon,
  },
  {
    id: 'CURIOUS_MIND',
    name: 'العقل الفضولي',
    description: 'لقد سألت 5 أسئلة. استمر في الاستكشاف!',
    icon: BulbIcon,
  },
  {
    id: 'QUICK_LEARNER',
    name: 'المتعلم السريع',
    description: 'استخدمت 3 ردود سريعة. أنت تتقن التطبيق!',
    // Fix: Use the newly defined component instead of inline JSX.
    icon: QuickLearnerIcon,
  },
  {
    id: 'RESOURCE_EXPLORER',
    name: 'مستكشف المكتبة',
    description: 'لقد زرت مكتبة الموارد. المعرفة قوة!',
    icon: BookIcon,
  },
  {
    id: 'SETTINGS_MASTER',
    name: 'خبير الإعدادات',
    description: 'لقد قمت بتخصيص تجربتك. ممتاز!',
    icon: CogIcon,
  },
];

const STORAGE_KEY = 'unlockedAchievements';

export const getUnlockedAchievements = (): Set<string> => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return new Set(JSON.parse(stored));
    }
  } catch (error) {
    console.error("Failed to parse achievements from localStorage", error);
  }
  return new Set();
};

export const storeUnlockedAchievements = (unlockedIds: Set<string>): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(unlockedIds)));
  } catch (error) {
    console.error("Failed to store achievements in localStorage", error);
  }
};
