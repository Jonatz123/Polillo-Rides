import React from 'react';
import { XIcon } from './icons';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl';
  position?: 'center' | 'top';
  bare?: boolean;
}

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children, size = 'md', position = 'center', bare = false }) => {
  if (!isOpen) return null;

  const sizeClasses = {
      sm: 'max-w-sm',
      md: 'max-w-md',
      lg: 'max-w-lg',
      xl: 'max-w-xl',
      '2xl': 'max-w-2xl',
      '3xl': 'max-w-3xl',
      '4xl': 'max-w-4xl',
  };
  
  const positionClasses = {
      center: 'items-center',
      top: 'items-start pt-24'
  };

  if (bare) {
    return (
      <div 
        className={`fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex justify-center p-4 animate-fade-in ${positionClasses[position]}`}
        onClick={onClose}
        role="dialog"
        aria-modal="true"
      >
        <div 
            onClick={(e) => e.stopPropagation()} 
            className={`w-full ${sizeClasses[size]} animate-slide-up relative`}
        >
          {children}
        </div>
      </div>
    );
  }

  return (
    <div 
      className={`fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex justify-center p-4 animate-fade-in ${positionClasses[position]}`}
      onClick={onClose}
      onTouchStart={(e) => e.stopPropagation()}
      onTouchMove={(e) => e.stopPropagation()}
      onTouchEnd={(e) => e.stopPropagation()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div 
        className={`bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full ${sizeClasses[size]} max-h-[90vh] flex flex-col animate-slide-up`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-gray-700 sticky top-0 bg-white dark:bg-gray-800 z-10 rounded-t-lg">
          <h2 id="modal-title" className="text-xl font-semibold text-gray-800 dark:text-white truncate pr-4" title={title}>{title}</h2>
          <button onClick={onClose} className="flex-shrink-0 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700">
            <XIcon className="w-5 h-5" />
          </button>
        </div>
        <div className="p-2 sm:p-6 overflow-y-auto">
          {children}
        </div>
      </div>
    </div>
  );
};

export default Modal;