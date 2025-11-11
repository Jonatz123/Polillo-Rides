import React, { useState, useMemo, useEffect } from 'react';
import { Rider, Booking, Passenger, BookingStatus, Attachment, NewRider, Admin } from '../types';
import { PlusIcon, EditIcon, StarIcon, HomeIcon, MapPinIcon, SearchIcon } from './icons';
import Modal from './Modal';
import RiderForm from './RiderForm';
import RiderProfileModal from './RiderProfileModal';
import Tooltip from './Tooltip';

interface RidersProps {
  admin: Admin;
  riders: Rider[];
  onAddRider: (riderData: NewRider, avatarFile?: File, attachmentFiles?: File[]) => void;
  onUpdateRider: (id: string, riderData: Partial<Rider>, avatarFile?: File, newAttachmentFiles?: File[]) => void;
  onDeleteRider: (id: string) => void;
  showToast: (message: string) => void;
  bookings: Booking[];
  passengers: Passenger[];
  initialRiderProfileId: string | null;
  setInitialRiderProfileId: (id: string | null) => void;
  onProfileModalClose: () => void;
}

const RiderCard: React.FC<{ rider: Rider; onEdit: () => void; onViewProfile: () => void; isBusy: boolean; activeBooking?: Booking; }> = ({ rider, onEdit, onViewProfile, isBusy, activeBooking }) => {
  let statusText: string;
  let statusClasses: string;

  if (rider.status === 'Inactive') {
      statusText = 'Inactive';
      statusClasses = 'bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-300';
  } else if (isBusy) {
      statusText = 'On a Ride';
      statusClasses = 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300';
  } else {
      statusText = 'Available';
      statusClasses = 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300';
  }
  
  return (
    <div 
        className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4 flex items-center space-x-4"
    >
        <button
            onClick={onViewProfile}
            className="flex-shrink-0 rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-gray-800 interactive-scale"
            aria-label={`View profile for ${rider.name}`}
        >
            <img src={rider.avatarUrl} alt={rider.name} className="w-16 h-16 rounded-full object-cover" />
        </button>
        <div className="flex-grow min-w-0">
            <div className="flex justify-between items-start">
                <div className="min-w-0">
                    <p className="font-bold text-lg text-gray-800 dark:text-white truncate" title={rider.name}>{rider.name}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400 truncate" title={`${rider.vehicleModel} - ${rider.licensePlate}`}>{rider.vehicleModel} - {rider.licensePlate}</p>
                </div>
                <span className={`flex-shrink-0 ml-2 px-2.5 py-0.5 text-xs font-semibold rounded-full ${statusClasses}`}>
                    {statusText}
                </span>
            </div>
            
            <div className="mt-2 space-y-1 text-xs">
                <div className="flex items-center text-gray-500 dark:text-gray-400">
                    <HomeIcon className="w-3.5 h-3.5 mr-1.5 flex-shrink-0" />
                    <span className="truncate">Home: <strong className="text-gray-700 dark:text-gray-300">{rider.homeBarangay || 'N/A'}</strong></span>
                </div>
                <div className="flex items-center text-gray-500 dark:text-gray-400">
                    <MapPinIcon className="w-3.5 h-3.5 mr-1.5 flex-shrink-0" />
                    {isBusy && activeBooking ? (
                        <span className="truncate italic">
                            En route to <strong className="text-blue-600 dark:text-blue-400 not-italic">{activeBooking.dropoffLocation}</strong>
                        </span>
                    ) : (
                        <span className="truncate">Current: <strong className="text-gray-700 dark:text-gray-300">{rider.currentLocation || 'Unknown'}</strong></span>
                    )}
                </div>
            </div>

            <div className="flex items-center justify-between mt-2">
                <div className="flex items-center space-x-1 text-yellow-400">
                    <StarIcon className="w-4 h-4" />
                    <span className="text-sm font-semibold text-gray-600 dark:text-gray-300">{rider.rating.toFixed(1)}</span>
                </div>
                <Tooltip content={`Edit ${rider.name}'s details`} position="top">
                    <button 
                        onClick={(e) => {
                            e.stopPropagation();
                            onEdit();
                        }} 
                        className="p-2 text-gray-500 hover:text-blue-800 dark:hover:text-blue-400 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors interactive-scale"
                        aria-label={`Edit rider ${rider.name}`}
                    >
                        <EditIcon className="w-5 h-5" />
                    </button>
                </Tooltip>
            </div>
        </div>
    </div>
  );
};

const Riders: React.FC<RidersProps> = ({ admin, riders, onAddRider, onUpdateRider, onDeleteRider, showToast, bookings, passengers, initialRiderProfileId, setInitialRiderProfileId, onProfileModalClose }) => {
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingRider, setEditingRider] = useState<Rider | null>(null);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [viewingRider, setViewingRider] = useState<Rider | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [sortBy, setSortBy] = useState<string>('name-asc');
  const [searchQuery, setSearchQuery] = useState('');
  
  const handleOpenProfileModal = (rider: Rider) => {
    setViewingRider(rider);
    setIsProfileModalOpen(true);
  };

  useEffect(() => {
    if (initialRiderProfileId) {
      const riderToView = riders.find(r => r.id === initialRiderProfileId);
      if (riderToView) {
        handleOpenProfileModal(riderToView);
      }
      setInitialRiderProfileId(null);
    }
  }, [initialRiderProfileId, riders, setInitialRiderProfileId]);

  const handleOpenEditModal = (rider: Rider | null) => {
    setEditingRider(rider);
    setIsEditModalOpen(true);
  };

  const handleCloseEditModal = () => {
    setIsEditModalOpen(false);
    setEditingRider(null);
  };
  
  const handleCloseProfileModal = () => {
    setIsProfileModalOpen(false);
    setViewingRider(null);
    onProfileModalClose();
  };

  const handleSaveRider = (riderData: NewRider, newAvatarFile?: File, newAttachmentFiles?: File[]) => {
    if (editingRider) {
      onUpdateRider(editingRider.id, riderData, newAvatarFile, newAttachmentFiles);
      showToast("Rider updated successfully!");
    } else {
      onAddRider(riderData, newAvatarFile, newAttachmentFiles);
      showToast("Rider added successfully!");
    }
    handleCloseEditModal();
  };
  
  const isRiderBusy = (riderId: string): boolean => {
    return bookings.some(b => b.riderId === riderId && b.status === BookingStatus.IN_PROGRESS);
  };

  const activeBookingsByRider = useMemo(() => {
    const map = new Map<string, Booking>();
    bookings
        .filter(b => b.status === BookingStatus.IN_PROGRESS && b.riderId)
        .forEach(b => {
            if (b.riderId) {
                const existing = map.get(b.riderId);
                if (!existing || b.createdAt > existing.createdAt) {
                    map.set(b.riderId, b);
                }
            }
        });
    return map;
  }, [bookings]);

  const filteredAndSortedRiders = useMemo(() => {
    const lowercasedQuery = searchQuery.toLowerCase();
    
    return [...riders]
      .filter(rider => {
        if (statusFilter === 'All') return true;
        if (statusFilter === 'Active') return rider.status === 'Active';
        if (statusFilter === 'Inactive') return rider.status === 'Inactive';
        
        const busy = isRiderBusy(rider.id);
        if (statusFilter === 'On a Ride') return rider.status === 'Active' && busy;
        if (statusFilter === 'Available') return rider.status === 'Active' && !busy;
        
        return true;
      })
      .filter(rider => {
          if (!lowercasedQuery) return true;
          return (
              rider.name.toLowerCase().includes(lowercasedQuery) ||
              rider.licensePlate.toLowerCase().includes(lowercasedQuery) ||
              rider.vehicleModel.toLowerCase().includes(lowercasedQuery) ||
              (rider.homeBarangay || '').toLowerCase().includes(lowercasedQuery) ||
              (rider.currentLocation || '').toLowerCase().includes(lowercasedQuery)
          );
      })
      .sort((a, b) => {
        switch (sortBy) {
          case 'rating-desc':
            return b.rating - a.rating;
          case 'commission-desc':
            return (b.commissionOwed || 0) - (a.commissionOwed || 0);
          case 'name-asc':
          default:
            return a.name.localeCompare(b.name);
        }
      });
  }, [riders, bookings, statusFilter, sortBy, searchQuery]);
  
  const currentViewingRiderDetails = riders.find(r => r.id === viewingRider?.id) || null;

   
  return (
    <div className="p-4 sm:p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Riders</h1>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-4 space-y-4">
        <div className="relative">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
            <input
                type="text"
                placeholder="Search by name, plate, or barangay..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-md border border-gray-300 focus:ring-blue-800 focus:border-blue-800 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                aria-label="Search riders"
            />
        </div>
        <div className="flex flex-col sm:flex-row gap-4">
           <div className="flex-grow">
            <label htmlFor="statusFilter" className="sr-only">Filter by status</label>
            <select
              id="statusFilter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full rounded-md border-gray-300 focus:ring-blue-800 focus:border-blue-800 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            >
              <option value="All">All Riders</option>
              <option value="Active">Active</option>
              <option value="Available">Available</option>
              <option value="On a Ride">On a Ride</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
          <div className="flex-grow">
            <label htmlFor="sortBy" className="sr-only">Sort by</label>
            <select
              id="sortBy"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full rounded-md border-gray-300 focus:ring-blue-800 focus:border-blue-800 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            >
              <option value="name-asc">Sort by Name (A-Z)</option>
              <option value="rating-desc">Sort by Rating (High-Low)</option>
              <option value="commission-desc">Sort by Commission (High-Low)</option>
            </select>
          </div>
        </div>
      </div>

      {filteredAndSortedRiders.length > 0 ? (
        <div className="space-y-4">
          {filteredAndSortedRiders.map(rider => {
              const busy = isRiderBusy(rider.id);
              const activeBooking = busy ? activeBookingsByRider.get(rider.id) : undefined;
              return (
                <RiderCard 
                  key={rider.id} 
                  rider={rider} 
                  isBusy={busy}
                  activeBooking={activeBooking}
                  onEdit={() => handleOpenEditModal(rider)}
                  onViewProfile={() => handleOpenProfileModal(rider)}
                />
              );
          })}
        </div>
      ) : (
         <div className="text-center py-10 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
            <p className="text-gray-500 dark:text-gray-400">
              {searchQuery 
                ? `No riders match your search for "${searchQuery}".`
                : "No riders match the current filters."
              }
            </p>
        </div>
      )}

      <Tooltip content="Add New Rider" position="left">
        <button
          onClick={() => handleOpenEditModal(null)}
          className="fixed z-40 right-4 bottom-20 sm:right-6 bg-blue-900 text-white rounded-full p-4 shadow-lg hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200 ease-in-out hover:scale-110 active:scale-95"
          aria-label="Add New Rider"
        >
          <PlusIcon className="w-6 h-6" />
        </button>
      </Tooltip>

      <Modal isOpen={isEditModalOpen} onClose={handleCloseEditModal} title={editingRider ? 'Edit Rider' : 'Add New Rider'}>
        <RiderForm onSave={handleSaveRider} rider={editingRider} />
      </Modal>

      <RiderProfileModal 
        admin={admin}
        isOpen={isProfileModalOpen}
        onClose={handleCloseProfileModal}
        rider={currentViewingRiderDetails}
        onUpdateRider={onUpdateRider}
        onDeleteRider={onDeleteRider}
        showToast={showToast}
        bookings={bookings}
        passengers={passengers}
      />
    </div>
  );
};

export default Riders;