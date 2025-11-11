import React from 'react';

const SkeletonBase: React.FC<{ className?: string }> = ({ className }) => (
  <div className={`bg-gray-200 dark:bg-gray-700/50 rounded-md animate-pulse ${className}`} />
);

export const RiderCardSkeleton: React.FC = () => (
  <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4 flex items-center space-x-4">
    <div className="w-16 h-16 rounded-full bg-gray-200 dark:bg-gray-700/50 animate-pulse" />
    <div className="flex-grow space-y-2">
      <SkeletonBase className="h-5 w-3/4" />
      <SkeletonBase className="h-4 w-1/2" />
      <div className="flex items-center justify-between mt-2 pt-2">
         <SkeletonBase className="h-4 w-1/4" />
         <SkeletonBase className="h-8 w-8 rounded-full" />
      </div>
    </div>
  </div>
);

export const PassengerCardSkeleton: React.FC = () => (
  <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4 flex items-center space-x-4">
    <div className="w-14 h-14 rounded-full bg-gray-200 dark:bg-gray-700/50 animate-pulse" />
    <div className="flex-grow space-y-2">
      <SkeletonBase className="h-5 w-3/5" />
      <SkeletonBase className="h-4 w-2/5" />
    </div>
    <div className="flex space-x-2">
        <SkeletonBase className="h-8 w-8 rounded-full" />
        <SkeletonBase className="h-8 w-8 rounded-full" />
    </div>
  </div>
);


export const BookingCardSkeleton: React.FC = () => (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md border border-gray-200 dark:border-gray-700 p-4 space-y-3">
        <div className="flex justify-between items-start gap-4">
            <div className="flex-grow min-w-0 space-y-2">
                <SkeletonBase className="h-6 w-3/4" />
                <SkeletonBase className="h-4 w-1/2" />
            </div>
            <SkeletonBase className="h-6 w-24 rounded-full" />
        </div>
        <div className="grid