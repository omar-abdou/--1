import React from 'react';
import { Page } from '../types';
import ChatIcon from './icons/ChatIcon';
import BookIcon from './icons/BookIcon';
import UserIcon from './icons/UserIcon';
import CogIcon from './icons/CogIcon';
import BulbIcon from './icons/BulbIcon';
import MicrophoneIcon from './icons/MicrophoneIcon';

interface HeaderProps {
  currentPage: Page;
  onNavigate: (page: Page) => void;
}

const navItems = [
  { page: Page.Home, icon: BulbIcon, label: 'الرئيسية' },
  { page: Page.Chat, icon: ChatIcon, label: 'المحادثة' },
  { page: Page.LiveChat, icon: MicrophoneIcon, label: 'مباشر'},
  { page: Page.Resources, icon: BookIcon, label: 'المكتبة' },
  { page: Page.Profile, icon: UserIcon, label: 'الإنجازات' },
  { page: Page.Settings, icon: CogIcon, label: 'الإعدادات' },
];

const Header: React.FC<HeaderProps> = ({ currentPage, onNavigate }) => {
  return (
    <header className="bg-white dark:bg-dark-card shadow-md flex-shrink-0">
      <nav className="flex justify-around items-center p-2">
        {navItems.map(({ page, icon: Icon, label }) => (
          <button
            key={page}
            onClick={() => onNavigate(page)}
            className={`flex flex-col items-center justify-center p-2 rounded-lg transition-colors w-20 h-16 text-xs sm:text-sm ${
              currentPage === page
                ? 'bg-secondary text-gray-900'
                : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
            }`}
            aria-current={currentPage === page ? 'page' : undefined}
          >
            <Icon className="w-6 h-6 mb-1" />
            <span>{label}</span>
          </button>
        ))}
      </nav>
    </header>
  );
};

export default Header;
