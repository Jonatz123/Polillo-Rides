import React, { useState, useEffect, useRef } from 'react';
import { UserIcon, LogoutIcon, ChevronDownIcon, SunIcon, MoonIcon } from './icons';
import AdminProfileModal from './AdminProfileModal';
import { Admin } from '../types';
import Tooltip from './Tooltip';

interface AdminPanelProps {
  admin: Admin;
  onUpdateAdmin: (adminData: Partial<Admin>, avatarFile?: File) => void;
  onLogout: () => void;
  isConnected: boolean;
  theme: 'light' | 'dark';
  onThemeToggle: () => void;
}

const AdminPanel: React.FC<AdminPanelProps> = ({ admin, onUpdateAdmin, onLogout, isConnected, theme, onThemeToggle }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  // Close dropdown if clicked outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleProfileClick = () => {
    setIsProfileModalOpen(true);
    setIsOpen(false);
  }

  return (
    <>
      <div className="relative" ref={panelRef}>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center space-x-2 p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-800 dark:focus:ring-offset-gray-800"
        >
          <div className="relative">
            <img
              src={admin.avatarUrl}
              alt={admin.name}
              className="w-10 h-10 rounded-full object-cover"
            />
            <Tooltip content={isConnected ? "Live connection active" : "Disconnected"} position="bottom">
              <div className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white dark:border-gray-800 ${isConnected ? 'bg-emerald-500' : 'bg-rose-500'}`} />
            </Tooltip>
          </div>
           <div className="hidden sm:block">
            <p className="text-sm font-semibold text-gray-800 dark:text-white text-left">{admin.name}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">{admin.role}</p>
           </div>
          <ChevronDownIcon className={`w-5 h-5 text-gray-500 dark:text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </button>

        {isOpen && (
          <div className="absolute left-0 mt-2 w-56 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 z-20 animate-fade-in">
            <div className="p-2">
              <button
                onClick={handleProfileClick}
                className="w-full text-left flex items-center px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors"
              >
                <UserIcon className="w-4 h-4 mr-3" />
                View Profile
              </button>
              <button
                onClick={onThemeToggle}
                className="w-full text-left flex items-center justify-between px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors"
                aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
              >
                <div className="flex items-center">
                  {theme === 'light' ? <SunIcon className="w-4 h-4 mr-3" /> : <MoonIcon className="w-4 h-4 mr-3" />}
                  <span>Theme</span>
                </div>
                <div className="relative inline-flex items-center cursor-pointer" aria-hidden="true">
                    <div className="w-11 h-6 bg-gray-200 rounded-full dark:bg-gray-600 transition-colors">
                        <div className={`absolute top-0.5 left-0.5 bg-white border-gray-300 border rounded-full h-5 w-5 transition-transform ${theme === 'dark' ? 'transform translate-x-5' : ''}`}></div>
                    </div>
                </div>
              </button>
              <div className="border-t border-gray-100 dark:border-gray-700 my-1"></div>
              <button
                onClick={onLogout}
                className="w-full text-left flex items-center px-3 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/50 rounded-md transition-colors"
              >
                <LogoutIcon className="w-4 h-4 mr-3" />
                Logout
              </button>
            </div>
          </div>
        )}
      </div>
      <AdminProfileModal 
        isOpen={isProfileModalOpen} 
        onClose={() => setIsProfileModalOpen(false)} 
        admin={admin}
        onUpdateAdmin={onUpdateAdmin}
      />
    </>
  );
};

export default AdminPanel;