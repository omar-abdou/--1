import { createContext } from 'react';
import { AchievementsContextType } from '../types';

export const AchievementsContext = createContext<AchievementsContextType | undefined>(undefined);
