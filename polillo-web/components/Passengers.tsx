import React, { useState, useEffect } from 'react';
import { Passenger, Booking, Rider, NewPassenger } from '../types';
import { PlusIcon, EditIcon, TrashIcon } from './icons';
import Modal from './Modal';
import PassengerForm from './PassengerForm';
import ConfirmationModal from './ConfirmationModal';
import Tooltip from './Tooltip';
import PassengerProfileModal from './PassengerProfileModal';

interface PassengersProps {
  passengers: Passenger[];
  onAddPassenger: (passengerData: NewPassenger, avatarFile?: File) => Passenger;
  onUpdatePassenger: (id: string, passengerData: Partial<Passenger>, avatarFile?: File) => void;
  onDeletePassenger: (id: string) => void;
  showToast: (message: string) => void;
  bookings: Booking[];
  riders: Rider[];
  initialPassengerProfileId: string | null;
  setInitialPassengerProfileId: (id: string | null) => void;
  onProfileModalClose: () => void;
}

const PassengerCard: React.FC<{ passenger: Passenger; onEdit: () => void; onDelete: () => void; onViewProfile: () => void; }> = ({ passenger, onEdit, onDelete, onViewProfile }) => {
  return (
    <div 
      className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4 flex items-center space-x-4 transition-shadow hover:shadow-md interactive-scale cursor-pointer"
      onClick={onViewProfile}
      role="button"
      tabIndex={0}
      onKeyPress={(e) => e.key === 'Enter' && onViewProfile()}
      aria-label={`View profile for ${passenger.name}`}
    >
      <img src={passenger.avatarUrl} alt={passenger.name} className="w-14 h-14 rounded-full object-cover" />
      <div className="flex-grow">
        <p className="font-bold text-lg text-gray-800 dark:text-white">{passenger.name}</p>
        <p className="text-sm text-gray-500 dark:text-gray-400">{passenger.phone}</p>
      </div>
      <div className="flex items-center space-x-1">
        <Tooltip content={`Edit ${passenger.name}'s details`}>
          <button 
            onClick={(e) => {
              e.stopPropagation();
              onEdit();
            }} 
            className="p-2 text-gray-500 hover:text-blue-800 dark:hover:text-blue-400 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors interactive-scale"
            aria-label={`Edit passenger ${passenger.name}`}
          >
            <EditIcon className="w-5 h-5" />
          </button>
        </Tooltip>
        <Tooltip content={`Delete ${passenger.name}`}>
         <button 
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }} 
          className="p-2 text-gray-500 hover:text-rose-500 dark:hover:text-rose-400 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors interactive-scale"
          aria-label={`Delete passenger ${passenger.name}`}
        >
          <TrashIcon className="w-5 h-5" />
        </button>
        </Tooltip>
      </div>
    </div>
  );
};

const Passengers: React.FC<PassengersProps> = ({ passengers, onAddPassenger, onUpdatePassenger, onDeletePassenger, showToast, bookings, riders, initialPassengerProfileId, setInitialPassengerProfileId, onProfileModalClose }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPassenger, setEditingPassenger] = useState<Passenger | null>(null);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [deletingPassenger, setDeletingPassenger] = useState<Passenger | null>(null);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [viewingPassenger, setViewingPassenger] = useState<Passenger | null>(null);

  const handleOpenProfileModal = (passenger: Passenger) => {
    setViewingPassenger(passenger);
    setIsProfileModalOpen(true);
  };

  useEffect(() => {
    if (initialPassengerProfileId) {
      const passengerToView = passengers.find(p => p.id === initialPassengerProfileId);
      if (passengerToView) {
        handleOpenProfileModal(passengerToView);
      }
      setInitialPassengerProfileId(null);
    }
  }, [initialPassengerProfileId, passengers, setInitialPassengerProfileId]);

  const handleOpenModal = (passenger: Passenger | null) => {
    setEditingPassenger(passenger);
    setIsModalOpen(true);
  };


  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingPassenger(null);
  };

  const handleSavePassenger = (passengerData: NewPassenger, newAvatarFile?: File) => {
    if (editingPassenger) {
        onUpdatePassenger(editingPassenger.id, passengerData, newAvatarFile);
        showToast("Passenger updated successfully!");
    } else {
        onAddPassenger(passengerData, newAvatarFile);
        showToast("Passenger added successfully!");
    }
    handleCloseModal();
  };

  const handleOpenDeleteModal = (passenger: Passenger) => {
    setDeletingPassenger(passenger);
    setIsConfirmOpen(true);
  };

  const handleCloseDeleteModal = () => {
    setIsConfirmOpen(false);
    setDeletingPassenger(null);
  };

  const handleConfirmDelete = () => {
    if (!deletingPassenger) return;
    onDeletePassenger(deletingPassenger.id);
    showToast("Passenger deleted successfully!");
    handleCloseDeleteModal();
  };

  const handleCloseProfileModal = () => {
    setIsProfileModalOpen(false);
    setViewingPassenger(null);
    onProfileModalClose();
  };


  return (
    <div className="p-4 sm:p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Passengers</h1>
      </div>

      <div className="space-y-4">
        {passengers.map(passenger => (
          <PassengerCard 
            key={passenger.id} 
            passenger={passenger} 
            onEdit={() => handleOpenModal(passenger)}
            onDelete={() => handleOpenDeleteModal(passenger)}
            onViewProfile={() => handleOpenProfileModal(passenger)}
          />
        ))}
      </div>

      <Tooltip content="Add New Passenger" position="left">
        <button
          onClick={() => handleOpenModal(null)}
          className="fixed z-40 right-4 bottom-20 sm:right-6 bg-blue-900 text-white rounded-full p-4 shadow-lg hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200 ease-in-out hover:scale-110 active:scale-95"
          aria-label="Add New Passenger"
        >
          <PlusIcon className="w-6 h-6" />
        </button>
      </Tooltip>

      <Modal isOpen={isModalOpen} onClose={handleCloseModal} title={editingPassenger ? 'Edit Passenger' : 'Add New Passenger'}>
        <PassengerForm onSave={handleSavePassenger} passenger={editingPassenger} />
      </Modal>

      <ConfirmationModal
        isOpen={isConfirmOpen}
        onClose={handleCloseDeleteModal}
        onConfirm={handleConfirmDelete}
        title="Delete Passenger"
        message={`Are you sure you want to delete the profile for ${deletingPassenger?.name}? This action cannot be undone.`}
      />

      <PassengerProfileModal
        isOpen={isProfileModalOpen}
        onClose={handleCloseProfileModal}
        passenger={passengers.find(p => p.id === viewingPassenger?.id) || null}
        onUpdatePassenger={onUpdatePassenger}
        showToast={showToast}
        bookings={bookings}
        riders={riders}
      />
    </div>
  );
};

export default Passengers;
