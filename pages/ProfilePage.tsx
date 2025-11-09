import React, { useContext } from 'react';
import { AchievementsContext } from '../contexts/AchievementsContext';
import { achievements } from '../services/achievementsService';
import UserIcon from '../components/icons/UserIcon';

const ProfilePage: React.FC = () => {
  const achievementsContext = useContext(AchievementsContext);

  if (!achievementsContext) {
    return <div>Loading...</div>;
  }

  const { unlockedAchievementIds } = achievementsContext;
  const unlockedCount = unlockedAchievementIds.size;
  const totalCount = achievements.length;

  return (
    <div className="p-4">
      <div className="text-center mb-8">
        <div className="inline-block bg-primary dark:bg-secondary p-4 rounded-full mb-4">
          <UserIcon className="w-16 h-16 text-white dark:text-dark-bg" />
        </div>
        <h1 className="text-3xl font-bold text-primary dark:text-secondary">ملف إنجازات محمد</h1>
        <p className="text-lg text-gray-600 dark:text-gray-400 mt-2">
          لقد أكملت {unlockedCount} من {totalCount} إنجازات!
        </p>
        <div className="w-full bg-gray-200 dark:bg-dark-card rounded-full h-2.5 mt-3">
          <div
            className="bg-accent h-2.5 rounded-full"
            style={{ width: `${(unlockedCount / totalCount) * 100}%` }}
          ></div>
        </div>
      </div>

      <div>
        <h2 className="text-2xl font-bold mb-4 text-gray-800 dark:text-gray-200">الإنجازات</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {achievements.map((ach) => {
            const isUnlocked = unlockedAchievementIds.has(ach.id);
            return (
              <div
                key={ach.id}
                className={`p-4 rounded-lg flex items-center gap-4 transition-all duration-300 ${
                  isUnlocked
                    ? 'bg-white dark:bg-dark-card shadow-md'
                    : 'bg-gray-100 dark:bg-gray-700'
                }`}
              >
                <div
                  className={`p-3 rounded-full ${
                    isUnlocked ? 'bg-secondary text-white' : 'bg-gray-300 dark:bg-gray-600 text-gray-500'
                  }`}
                >
                  <ach.icon className="w-8 h-8" />
                </div>
                <div className="flex-1">
                  <h3
                    className={`font-bold ${
                      isUnlocked ? 'text-gray-800 dark:text-white' : 'text-gray-500 dark:text-gray-400'
                    }`}
                  >
                    {ach.name}
                  </h3>
                  <p
                    className={`text-sm ${
                      isUnlocked ? 'text-gray-600 dark:text-gray-300' : 'text-gray-400 dark:text-gray-500'
                    }`}
                  >
                    {ach.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
