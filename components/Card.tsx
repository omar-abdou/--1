
import React from 'react';

interface CardProps {
  title: string;
  category?: string;
  description: string;
  imageUrl: string;
  children?: React.ReactNode;
}

const Card: React.FC<CardProps> = ({ title, category, description, imageUrl, children }) => {
  return (
    <div className="bg-white dark:bg-dark-card rounded-xl shadow-lg overflow-hidden transition-transform duration-300 hover:scale-105">
      <img className="w-full h-40 object-cover" src={imageUrl} alt={title} />
      <div className="p-6">
        {category && (
          <p className="text-sm font-semibold text-primary dark:text-secondary mb-1">
            {category}
          </p>
        )}
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{title}</h3>
        <p className="text-gray-600 dark:text-gray-300 text-base">{description}</p>
        {children && <div className="mt-4">{children}</div>}
      </div>
    </div>
  );
};

export default Card;
