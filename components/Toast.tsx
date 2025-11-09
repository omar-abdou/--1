import React, { useEffect, useState } from 'react';
import { Achievement } from '../types';

interface ToastProps {
  achievement: Achievement | null;
  onClose: () => void;
}

const Toast: React.FC<ToastProps> = ({ achievement, onClose }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (achievement) {
      setVisible(true);
      const timer = setTimeout(() => {
        handleClose();
      }, 5000); // Auto-close after 5 seconds
      return () => clearTimeout(timer);
    }
  }, [achievement]);

  const handleClose = () => {
    setVisible(false);
    // Allow animation to finish before calling onClose
    setTimeout(onClose, 300);
  };

  if (!achievement) return null;

  return (
    <div
      className={`fixed top-5 right-5 w-80 max-w-[90vw] bg-white dark:bg-dark-card shadow-lg rounded-lg p-4 flex items-center gap-4 border-l-4 border-accent z-50 transition-transform duration-300 ease-in-out ${
        visible ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'
      }`}
      role="alert"
      aria-live="assertive"
    >
      <div className="flex-shrink-0 text-accent">
        <achievement.icon className="w-8 h-8" />
      </div>
      <div className="flex-grow">
        <p className="font-bold text-gray-800 dark:text-white">تم فتح إنجاز!</p>
        <p className="text-sm text-gray-600 dark:text-gray-300">{achievement.name}</p>
      </div>
      <button
        onClick={handleClose}
        aria-label="إغلاق"
        className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
};

export default Toast;
