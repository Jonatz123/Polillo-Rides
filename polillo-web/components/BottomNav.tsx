
import React from 'react';
import { View } from '../types';
import { HomeIcon, ListIcon, MotorcycleIcon, ChartIcon, UserIcon } from './icons';

interface BottomNavProps {
  currentView: View;
  setView: (view: View) => void;
}

const NavItem: React.FC<{
  icon: React.ReactNode;
  label: string;
  isActive: boolean;
  onClick: () => void;
}> = ({ icon, label, isActive, onClick }) => {
  const activeClasses = 'bg-blue-900 dark:bg-slate-200 text-white dark:text-slate-800';
  const inactiveClasses = 'text-gray-500 hover:text-slate-700 dark:text-gray-400 dark:hover:text-slate-200';

  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center justify-center w-full h-full transition-all duration-200 group ${isActive ? '' : inactiveClasses}`}
    >
      <div className={`flex flex-col items-center justify-center p-2 rounded-lg transition-all duration-200  ${isActive ? activeClasses : 'group-hover:bg-gray-100 dark:group-hover:bg-gray-700/50'}`}>
        {icon}
        <span className="text-xs font-medium mt-0.5">{label}</span>
      </div>
    </button>
  );
};

const BottomNav: React.FC<BottomNavProps> = ({ currentView, setView }) => {
  return (
    <div className="fixed bottom-0 left-0 right-0 h-16 bg-white/90 dark:bg-slate-900/90 backdrop-blur-lg border-t border-slate-200 dark:border-slate-800 shadow-lg md:hidden">
      <div className="flex justify-around items-center h-full max-w-lg mx-auto px-2">
        <NavItem
          icon={<HomeIcon className="w-5 h-5" />}
          label="Dashboard"
          isActive={currentView === 'dashboard'}
          onClick={() => setView('dashboard')}
        />
        <NavItem
          icon={<ListIcon className="w-5 h-5" />}
          label="Bookings"
          isActive={currentView === 'bookings'}
          onClick={() => setView('bookings')}
        />
        <NavItem
          icon={<MotorcycleIcon className="w-5 h-5" />}
          label="Riders"
          isActive={currentView === 'riders'}
          onClick={() => setView('riders')}
        />
        <NavItem
          icon={<UserIcon className="w-5 h-5" />}
          label="Passengers"
          isActive={currentView === 'passengers'}
          onClick={() => setView('passengers')}
        />
        <NavItem
          icon={<ChartIcon className="w-5 h-5" />}
          label="Reports"
          isActive={currentView === 'reports'}
          onClick={() => setView('reports')}
        />
      </div>
    </div>
  );
};

export default BottomNav;