import React, { useState, useEffect, useCallback } from 'react';
import { Page, Theme, FontSize, Achievement } from './types';
import { SettingsContext } from './contexts/SettingsContext';
import { AchievementsContext } from './contexts/AchievementsContext';
import { getUnlockedAchievements, storeUnlockedAchievements, achievements } from './services/achievementsService';

import Header from './components/Header';
import Toast from './components/Toast';

import HomePage from './pages/HomePage';
import ChatPage from './pages/ChatPage';
import LiveChatPage from './pages/LiveChatPage';
import ResourcesPage from './pages/ResourcesPage';
import ProfilePage from './pages/ProfilePage';
import SettingsPage from './pages/SettingsPage';


const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<Page>(Page.Home);
  const [theme, setThemeState] = useState<Theme>(() => {
    const savedTheme = localStorage.getItem('theme') as Theme | null;
    return savedTheme || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  });
  const [fontSize, setFontSize] = useState<FontSize>(() => (localStorage.getItem('fontSize') as FontSize | null) || 'base');

  const [unlockedAchievementIds, setUnlockedAchievementIds] = useState<Set<string>>(getUnlockedAchievements());
  const [toastQueue, setToastQueue] = useState<Achievement[]>([]);

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('fontSize', fontSize);
  }, [fontSize]);
  
  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
  };
  
  const unlockAchievement = useCallback((id: string) => {
    // FIX: Explicitly type `prevIds` to ensure correct type inference downstream.
    setUnlockedAchievementIds((prevIds: Set<string>) => {
      if (!prevIds.has(id)) {
        const newIds = new Set(prevIds);
        newIds.add(id);
        storeUnlockedAchievements(newIds);
        
        const achievement = achievements.find(a => a.id === id);
        if (achievement) {
          setToastQueue(q => [...q, achievement]);
        }
        
        return newIds;
      }
      return prevIds;
    });
  }, []);

  const handleToastClose = () => {
    setToastQueue(q => q.slice(1));
  };
  
  const renderPage = () => {
    switch (currentPage) {
      case Page.Home:
        return <HomePage onNavigate={setCurrentPage} />;
      case Page.Chat:
        return <ChatPage />;
      case Page.LiveChat:
        return <LiveChatPage />;
      case Page.Resources:
        return <ResourcesPage />;
      case Page.Profile:
        return <ProfilePage />;
      case Page.Settings:
        return <SettingsPage />;
      default:
        return <HomePage onNavigate={setCurrentPage} />;
    }
  };

  return (
    <SettingsContext.Provider value={{ theme, setTheme, fontSize, setFontSize }}>
      <AchievementsContext.Provider value={{ unlockedAchievementIds, unlockAchievement }}>
        <div className="flex flex-col h-screen bg-light-bg dark:bg-dark-bg text-gray-800 dark:text-gray-200 font-sans">
          <main className="flex-grow overflow-y-auto">
            {renderPage()}
          </main>
          <Header currentPage={currentPage} onNavigate={setCurrentPage} />
          <Toast achievement={toastQueue[0] || null} onClose={handleToastClose} />
        </div>
      </AchievementsContext.Provider>
    </SettingsContext.Provider>
  );
};

export default App;
