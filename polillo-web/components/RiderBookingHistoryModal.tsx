import React from 'react';
import { Rider, Booking, Passenger, BookingStatus } from '../types';
import Modal from './Modal';
import { MapPinIcon } from './icons';

interface RiderBookingHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  rider: Rider;
  bookings: Booking[];
  passengers: Passenger[];
}

const RiderBookingHistoryModal: React.FC<RiderBookingHistoryModalProps> = ({ isOpen, onClose, rider, bookings, passengers }) => {
  const getPassengerName = (id: string) => passengers.find(p => p.id === id)?.name || 'Unknown';

  const completedBookings = bookings
    .filter(b => b.riderId === rider.id && b.status === BookingStatus.COMPLETED)
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Booking History for ${rider.name}`}>
      <div className="space-y-4">
        {completedBookings.length > 0 ? (
          <ul className="space-y-3 max-h-[60vh] overflow-y-auto pr-2">
            {completedBookings.map(booking => (
              <li key={booking.id} className="bg-slate-50 dark:bg-gray-700/50 p-4 rounded-lg border border-slate-200 dark:border-gray-600">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-bold text-gray-800 dark:text-white">{getPassengerName(booking.passengerId)}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{booking.createdAt.toLocaleDateString()}</p>
                  </div>
                  <p className="font-bold text-lg text-emerald-500">₱{booking.fare.toFixed(2)}</p>
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-300 space-y-2 border-t border-gray-200 dark:border-gray-700/50 pt-3 mt-3">
                    <div className="flex items-center">
                        <MapPinIcon className="w-4 h-4 mr-2 text-blue-500 flex-shrink-0"/> 
                        <span className="truncate">From: {booking.pickupLocation}</span>
                    </div>
                    <div className="flex items-center">
                        <MapPinIcon className="w-4 h-4 mr-2 text-emerald-500 flex-shrink-0"/>
                        <span className="truncate">To: {booking.dropoffLocation}</span>
                    </div>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="text-center py-10">
            <p className="text-gray-500 dark:text-gray-400">This rider has no completed bookings.</p>
          </div>
        )}
      </div>
    </Modal>
  );
};

export default RiderBookingHistoryModal;
