import React from 'react';
import { ComingSoonModal } from '../components/common/ComingSoonModal';
import { NavigationKey } from '../types/restaurant';

interface ModulePlaceholderPageProps {
  moduleKey: NavigationKey;
  onBackToDashboard: () => void;
}

export const ModulePlaceholderPage: React.FC<ModulePlaceholderPageProps> = ({
  moduleKey,
  onBackToDashboard,
}) => {
  return (
    <div className="p-4 sm:p-8 rounded-2xl bg-[#12141c] border border-[#202330] shadow-card-dark">
      <ComingSoonModal moduleKey={moduleKey} onBackToDashboard={onBackToDashboard} />
    </div>
  );
};
