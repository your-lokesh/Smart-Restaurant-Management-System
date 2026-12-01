import React, { useState } from 'react';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { NavigationKey } from '../../types/restaurant';
import { UseBackendHealthResult } from '../../hooks/useBackendHealth';

interface DashboardLayoutProps {
  children: React.ReactNode;
  currentKey: NavigationKey;
  onSelectKey: (key: NavigationKey) => void;
  healthState: UseBackendHealthResult;
  onOpenQuickOrder?: () => void;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  children,
  currentKey,
  onSelectKey,
  healthState,
  onOpenQuickOrder,
}) => {
  const [isOpenMobile, setIsOpenMobile] = useState(false);

  return (
    <div className="min-h-screen bg-[#08090c] text-white flex">
      {/* Sidebar Navigation */}
      <Sidebar
        currentKey={currentKey}
        onSelectKey={onSelectKey}
        isOpenMobile={isOpenMobile}
        onCloseMobile={() => setIsOpenMobile(false)}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        <Topbar
          currentKey={currentKey}
          onToggleMobileSidebar={() => setIsOpenMobile((prev) => !prev)}
          healthState={healthState}
          onOpenQuickOrder={onOpenQuickOrder}
        />

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
