import React, { useContext, useEffect } from 'react';
import Card from '../components/Card';
import { Resource } from '../types';
import { AchievementsContext } from '../contexts/AchievementsContext';

const resources: Resource[] = [
  {
    id: 1,
    title: 'كيف تعمل البراكين؟',
    category: 'جيولوجيا',
    description: 'اكتشف القوة الهائلة تحت سطح الأرض وكيف تتشكل البراكين وتثور.',
    image: 'https://picsum.photos/seed/volcano/600/400',
  },
  {
    id: 2,
    title: 'أسرار الجاذبية',
    category: 'فيزياء',
    description: 'لماذا نسقط إلى الأسفل وليس إلى الأعلى؟ تعرف على قانون الجاذبية الذي اكتشفه نيوتن.',
    image: 'https://picsum.photos/seed/gravity/600/400',
  },
  {
    id: 3,
    title: 'عالم الخلايا المدهش',
    category: 'أحياء',
    description: 'كل كائن حي مكون من خلايا. انطلق في رحلة داخلية لاكتشاف هذه الوحدات الأساسية للحياة.',
    image: 'https://picsum.photos/seed/cells/600/400',
  },
];


const ResourcesPage: React.FC = () => {
  const achievements = useContext(AchievementsContext);

  useEffect(() => {
    achievements?.unlockAchievement('RESOURCE_EXPLORER');
  }, [achievements]);

  return (
    <div className="p-4">
      <h1 className="text-3xl font-bold mb-6 text-center text-primary dark:text-secondary">مكتبة الموارد</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {resources.map(resource => (
          <Card
            key={resource.id}
            title={resource.title}
            category={resource.category}
            description={resource.description}
            imageUrl={resource.image}
          />
        ))}
      </div>
    </div>
  );
};

export default ResourcesPage;
