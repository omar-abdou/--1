
import React from 'react';
import { Page } from '../types';
import BulbIcon from '../components/icons/BulbIcon';

interface HomePageProps {
  onNavigate: (page: Page) => void;
}

const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center p-4">
      <div className="bg-secondary p-6 rounded-full mb-6">
        <BulbIcon className="w-16 h-16 text-white" />
      </div>
      <h1 className="text-4xl md:text-5xl font-bold text-primary dark:text-secondary mb-4">
        المخترع الصغير محمد
      </h1>
      <p className="max-w-md text-lg text-gray-600 dark:text-gray-300 mb-8">
        مساعدك الذكي لاستكشاف عالم العلوم والتكنولوجيا. هل أنت مستعد لاختراع اليوم؟
      </p>
      <button
        onClick={() => onNavigate(Page.Chat)}
        className="px-10 py-4 text-xl font-bold text-white bg-primary rounded-full shadow-lg transition-transform transform hover:scale-105 hover:bg-blue-600 focus:outline-none focus:ring-4 focus:ring-blue-300 dark:focus:ring-blue-800"
      >
        ابدأ المغامرة!
      </button>
    </div>
  );
};

export default HomePage;
