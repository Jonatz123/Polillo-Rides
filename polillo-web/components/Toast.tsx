import React, { useEffect } from 'react';
import { CheckIcon } from './icons';

interface ToastProps {
  message: string;
  onClose: () => void;
  duration?: number;
}

const Toast: React.FC<ToastProps> = ({ message, onClose, duration = 3000 }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, duration);

    return () => {
      clearTimeout(timer);
    };
  }, [onClose, duration]);

  return (
    <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[100] flex items-center w-full max-w-xs p-4 space-x-4 text-gray-500 bg-white divide-x divide-gray-200 rounded-lg shadow-lg dark:text-gray-400 dark:divide-gray-700 dark:bg-gray-800 animate-fade-in" role="alert">
      <div className="flex-shrink-0 w-10 h-10 flex items-center justify-center bg-green-100 rounded-lg dark:bg-green-800 text-green-500 dark:text-green-200">
        <CheckIcon className="w-6 h-6" />
        <span className="sr-only">Check icon</span>
      </div>
      <div className="pl-4 text-sm font-normal">{message}</div>
    </div>
  );
};

export default Toast;