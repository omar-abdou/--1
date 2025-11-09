import React, { useContext, useEffect } from 'react';
import { SettingsContext } from '../contexts/SettingsContext';
import { AchievementsContext } from '../contexts/AchievementsContext';
import SunIcon from '../components/icons/SunIcon';
import MoonIcon from '../components/icons/MoonIcon';
import { FontSize } from '../types';

const SettingsPage: React.FC = () => {
  const settings = useContext(SettingsContext);
  const achievements = useContext(AchievementsContext);

  useEffect(() => {
    achievements?.unlockAchievement('SETTINGS_MASTER');
  }, [achievements]);

  if (!settings) {
    return <div>Loading settings...</div>;
  }

  const { theme, setTheme, fontSize, setFontSize } = settings;

  return (
    <div className="p-4 space-y-8">
      <h1 className="text-3xl font-bold text-center text-primary dark:text-secondary">الإعدادات</h1>
      
      {/* Theme Setting */}
      <div className="bg-white dark:bg-dark-card p-6 rounded-lg shadow-md">
        <h2 className="text-xl font-semibold mb-4">المظهر</h2>
        <div className="flex items-center justify-center space-x-4">
          <button
            onClick={() => setTheme('light')}
            className={`p-4 rounded-lg flex flex-col items-center gap-2 border-2 ${
              theme === 'light' ? 'border-primary' : 'border-transparent'
            }`}
          >
            <SunIcon className="w-8 h-8 text-yellow-500" />
            <span>نهاري</span>
          </button>
          <button
            onClick={() => setTheme('dark')}
            className={`p-4 rounded-lg flex flex-col items-center gap-2 border-2 ${
              theme === 'dark' ? 'border-primary' : 'border-transparent'
            }`}
          >
            <MoonIcon className="w-8 h-8 text-slate-400" />
            <span>ليلي</span>
          </button>
        </div>
      </div>

      {/* Font Size Setting */}
      <div className="bg-white dark:bg-dark-card p-6 rounded-lg shadow-md">
        <h2 className="text-xl font-semibold mb-4">حجم الخط</h2>
        <div className="flex justify-around items-center">
          {(['sm', 'base', 'lg'] as FontSize[]).map((size) => (
            <button
              key={size}
              onClick={() => setFontSize(size)}
              className={`px-6 py-2 rounded-full font-semibold transition-colors ${
                fontSize === size
                  ? 'bg-primary text-white'
                  : 'bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600'
              }`}
            >
              {size === 'sm' && 'صغير'}
              {size === 'base' && 'متوسط'}
              {size === 'lg' && 'كبير'}
            </button>
          ))}
        </div>
      </div>

      {/* Notifications Setting */}
       <div className="bg-white dark:bg-dark-card p-6 rounded-lg shadow-md">
        <h2 className="text-xl font-semibold mb-4">الإشعارات</h2>
        <div className="flex items-center justify-between">
          <span>تفعيل أصوات الإشعارات</span>
          <label className="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" value="" className="sr-only peer" />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-primary"></div>
          </label>
        </div>
      </div>

    </div>
  );
};

export default SettingsPage;
