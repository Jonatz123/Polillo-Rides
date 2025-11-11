import React, { useState, useMemo, useEffect } from 'react';
import { Passenger, Booking, Rider, BookingStatus } from '../types';
import Modal from './Modal';
import { PhoneIcon, MessageIcon, MapPinIcon, EditIcon } from './icons';
import Tooltip from './Tooltip';

interface PassengerProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  passenger: Passenger | null;
  onUpdatePassenger: (id: string, passengerData: Partial<Passenger>) => void;
  showToast: (message: string) => void;
  bookings: Booking[];
  riders: Rider[];
}

const PassengerProfileModal: React.FC<PassengerProfileModalProps> = ({ isOpen, onClose, passenger, onUpdatePassenger, showToast, bookings, riders }) => {
  const [isEditingNotes, setIsEditingNotes] = useState(false);
  const [notes, setNotes] = useState(passenger?.notes || '');
  
  useEffect(() => {
    if (passenger) {
      setNotes(passenger.notes || '');
    }
  }, [passenger]);

  const passengerBookings = useMemo(() => {
    if (!passenger) return [];
    return bookings
      .filter(b => b.passengerId === passenger.id)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }, [passenger, bookings]);

  const getRiderName = (riderId: string | null) => {
    if (!riderId) return 'Unassigned';
    return riders.find(r => r.id === riderId)?.name || 'Unknown Rider';
  };

  if (!passenger) return null;

  const handleSaveNotes = () => {
    if (!passenger) return;
    onUpdatePassenger(passenger.id, { notes });
    showToast("Notes saved successfully!");
    setIsEditingNotes(false);
  };
  
  const statusColor = {
    [BookingStatus.COMPLETED]: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300',
    [BookingStatus.CANCELLED]: 'bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-300',
    [BookingStatus.IN_PROGRESS]: 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300',
    [BookingStatus.FOR_CONFIRMATION]: 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300',
  };

  return (
    <>
      <Modal isOpen={isOpen} onClose={onClose} title="Passenger Profile">
        <div className="space-y-6">
          <div className="text-center">
            <img src={passenger.avatarUrl} alt={passenger.name} className="w-24 h-24 rounded-full object-cover shadow-md mx-auto" />
            <h3 className="text-2xl font-bold text-gray-800 dark:text-white mt-3">{passenger.name}</h3>
            <p className="text-md text-gray-500 dark:text-gray-400">{passenger.phone}</p>
          </div>

          <div className="grid grid-cols-2 gap-2">
              <Tooltip content={`Call ${passenger.phone}`} position="bottom">
                <a 
                    href={`tel:${passenger.phone}`}
                    className="w-full flex items-center justify-center gap-2 bg-emerald-500 text-white font-semibold px-4 py-2.5 rounded-lg shadow-md hover:bg-emerald-600 transition-colors interactive-scale"
                    aria-label={`Call ${passenger.name}`}
                >
                    <PhoneIcon className="w-5 h-5" />
                    Call
                </a>
              </Tooltip>
              <Tooltip content={`Send SMS to ${passenger.phone}`} position="bottom">
                <a 
                    href={`sms:${passenger.phone}`}
                    className="w-full flex items-center justify-center gap-2 bg-blue-500 text-white font-semibold px-4 py-2.5 rounded-lg shadow-md hover:bg-blue-600 transition-colors interactive-scale"
                    aria-label={`Message ${passenger.name}`}
                >
                    <MessageIcon className="w-5 h-5" />
                    Message
                </a>
              </Tooltip>
          </div>
          
          <div>
            <div className="flex justify-between items-center mb-2">
                <h4 className="text-lg font-semibold text-gray-700 dark:text-gray-300">Admin Notes</h4>
                {!isEditingNotes && (
                    <Tooltip content="Edit Notes">
                        <button onClick={() => setIsEditingNotes(true)} className="p-2 text-gray-500 hover:text-blue-800 dark:hover:text-blue-400 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                            <EditIcon className="w-5 h-5"/>
                        </button>
                    </Tooltip>
                )}
            </div>
             {isEditingNotes ? (
                <div className="space-y-3">
                    <textarea 
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        rows={4}
                        className="w-full p-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:text-white dark:border-gray-600 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Add notes for this passenger..."
                    />
                    <div className="flex justify-end gap-2">
                        <button onClick={() => { setIsEditingNotes(false); setNotes(passenger.notes || '')}} className="px-4 py-2 rounded-md text-sm font-medium bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-500">
                            Cancel
                        </button>
                        <button onClick={handleSaveNotes} className="px-4 py-2 rounded-md text-sm font-medium bg-blue-900 text-white hover:bg-blue-800">
                            Save Notes
                        </button>
                    </div>
                </div>
            ) : (
                <div className="bg-slate-50 dark:bg-gray-700/50 p-3 rounded-lg min-h-[6rem]">
                    <p className="text-gray-600 dark:text-gray-300 whitespace-pre-wrap">
                        {notes || <span className="text-gray-400 italic">No notes added yet.</span>}
                    </p>
                </div>
            )}
          </div>

          <div>
            <h4 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">Booking History ({passengerBookings.length})</h4>
            {passengerBookings.length > 0 ? (
              <ul className="space-y-3 max-h-[40vh] overflow-y-auto pr-2 border border-gray-200 dark:border-gray-600 rounded-md p-2 bg-slate-50 dark:bg-gray-900/50">
                {passengerBookings.map(booking => (
                  <li key={booking.id} className="bg-white dark:bg-gray-700 p-3 rounded-lg border border-slate-200 dark:border-gray-600">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                {new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(booking.createdAt)}
                            </p>
                            <p className="text-sm font-medium text-gray-800 dark:text-white">
                                Rider: <span className="font-semibold">{getRiderName(booking.riderId)}</span>
                            </p>
                        </div>
                        <span className={`px-2.5 py-1 text-xs font-semibold rounded-full flex-shrink-0 ${statusColor[booking.status] || statusColor[BookingStatus.FOR_CONFIRMATION]}`}>
                            {booking.status}
                        </span>
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-300 space-y-1.5 border-t border-gray-200 dark:border-gray-700/50 pt-2 mt-2">
                        <div className="flex items-center">
                            <MapPinIcon className="w-4 h-4 mr-2 text-blue-500 flex-shrink-0"/> 
                            <span className="truncate">{booking.pickupLocation} &rarr; {booking.dropoffLocation}</span>
                        </div>
                    </div>
                     <p className="text-right font-bold text-md text-emerald-600 dark:text-emerald-400 mt-1">₱{booking.fare.toFixed(2)}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="text-center py-8 border border-dashed border-gray-300 dark:border-gray-600 rounded-md">
                <p className="text-gray-500 dark:text-gray-400">No booking history for this passenger.</p>
              </div>
            )}
          </div>
        </div>
      </Modal>
    </>
  );
};

export default PassengerProfileModal;
