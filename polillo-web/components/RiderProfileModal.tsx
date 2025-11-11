import React, { useState, useMemo, useRef } from 'react';
import { Rider, Booking, BookingStatus, Passenger, Attachment, Admin } from '../types';
import Modal from './Modal';
import { StarIcon, DownloadIcon, TrashIcon, HistoryIcon, CreditCardIcon, EyeIcon, CameraIcon, PhoneIcon, MessageIcon, MapPinIcon } from './icons';
import ConfirmationModal from './ConfirmationModal';
import RiderBookingHistoryModal from './RiderBookingHistoryModal';
import AttachmentPreviewModal from './AttachmentPreviewModal';
import Tooltip from './Tooltip';
import PaidConfirmationModal from './PaidConfirmationModal';

interface RiderProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  admin: Admin;
  rider: Rider | null;
  onUpdateRider: (id: string, riderData: Partial<Rider>, avatarFile?: File) => void;
  onDeleteRider: (id: string) => void;
  showToast: (message: string) => void;
  bookings: Booking[];
  passengers: Passenger[];
}

const DetailItem: React.FC<{label: string, value?: string}> = ({ label, value }) => (
    <div className="bg-slate-50 dark:bg-gray-700/50 p-3 rounded-lg">
        <p className="text-xs font-medium text-gray-500 dark:text-gray-400">{label}</p>
        <p className="text-gray-800 dark:text-gray-200 font-semibold">{value || 'N/A'}</p>
    </div>
);

const FinanceStatCard: React.FC<{ label: string; value: string; icon: React.ReactNode; onClick?: () => void; isClickable?: boolean; }> = ({ label, value, icon, onClick, isClickable }) => (
    <div 
        className={`bg-slate-100 dark:bg-gray-700 p-3 rounded-lg flex items-center space-x-3 ${isClickable ? 'cursor-pointer hover:bg-slate-200 dark:hover:bg-gray-600 transition-colors interactive-scale' : ''}`}
        onClick={onClick}
        role={isClickable ? 'button' : undefined}
        tabIndex={isClickable ? 0 : -1}
        onKeyPress={isClickable ? (e) => e.key === 'Enter' && onClick && onClick() : undefined}
    >
        <div className="bg-white dark:bg-gray-600 text-gray-600 dark:text-gray-300 p-2 rounded-full">
            {icon}
        </div>
        <div>
            <p className="text-xs font-medium text-gray-600 dark:text-gray-400">{label}</p>
            <p className="text-lg font-bold text-gray-800 dark:text-white">{value}</p>
        </div>
    </div>
);


const RiderProfileModal: React.FC<RiderProfileModalProps> = ({ isOpen, onClose, admin, rider, onUpdateRider, onDeleteRider, showToast, bookings, passengers }) => {
  const [isConfirmDeleteOpen, setIsConfirmDeleteOpen] = useState(false);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [previewingFile, setPreviewingFile] = useState<Attachment | null>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const [isPaidConfirmOpen, setIsPaidConfirmOpen] = useState(false);
  const [isPaidSuccessOpen, setIsPaidSuccessOpen] = useState(false);
  
  const isBusy = useMemo(() => {
    if (!rider) return false;
    return bookings.some(
      (b) => b.riderId === rider.id && b.status === BookingStatus.IN_PROGRESS
    );
  }, [rider, bookings]);
  
  const financialStats = useMemo(() => {
    if (!rider) {
        return {
            completedRides: 0,
            netIncome: 0,
        };
    }

    const completedRiderBookings = bookings.filter(
        (b) => b.riderId === rider.id && b.status === BookingStatus.COMPLETED
    );
    
    const grossIncome = completedRiderBookings.reduce((sum, b) => sum + b.fare, 0);
    const netIncome = grossIncome * 0.85; 

    return {
        completedRides: completedRiderBookings.length,
        netIncome: netIncome,
    };

  }, [rider, bookings]);

  const commissionHistory = useMemo(() => {
    if (!rider) return [];

    const getPassengerName = (id: string) => passengers.find(p => p.id === id)?.name || 'Unknown Passenger';

    return bookings
      .filter(b => b.riderId === rider.id && b.status === BookingStatus.COMPLETED)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .map(booking => ({
        id: booking.id,
        passengerName: getPassengerName(booking.passengerId),
        date: booking.createdAt.toLocaleDateString(),
        fare: booking.fare,
        commission: booking.fare * 0.15,
        pickupLocation: booking.pickupLocation,
        dropoffLocation: booking.dropoffLocation,
      }));
  }, [rider, bookings, passengers]);

  if (!rider) return null;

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

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0] && rider) {
        const file = e.target.files[0];
        const updatedAvatarUrl = URL.createObjectURL(file);
        onUpdateRider(rider.id, { avatarUrl: updatedAvatarUrl }, file);
        showToast("Profile picture updated!");
    }
  };

  const handleAvatarClick = () => {
    avatarInputRef.current?.click();
  };

  const handleDownload = (file: Attachment) => {
    const a = document.createElement('a');
    a.href = file.url;
    a.download = file.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleConfirmPaid = () => {
    if (!rider) return;
    onUpdateRider(rider.id, { commissionOwed: 0 });
    setIsPaidConfirmOpen(false);
    setIsPaidSuccessOpen(true);
    showToast("Commission marked as paid!");
  };

  const handleDeleteClick = () => {
    if (!rider) return;
    onDeleteRider(rider.id);
    showToast("Rider deleted successfully!");
    setIsConfirmDeleteOpen(false);
    onClose();
  };


  return (
    <>
      <Modal isOpen={isOpen} onClose={onClose} title="Rider Profile">
        <div className="space-y-6">
          <div className="text-center">
            <div className="relative inline-block group">
              <img src={rider.avatarUrl} alt={rider.name} className="w-24 h-24 rounded-full object-cover shadow-md mx-auto" />
              <div className="absolute inset-0 bg-black/60 rounded-full flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity gap-4">
                  <Tooltip content="View Photo" position="top">
                      <button
                          onClick={() => setPreviewingFile({ name: `${rider.name}'s Profile Picture`, type: 'image/jpeg', url: rider.avatarUrl })}
                          className="p-3 bg-black/20 rounded-full hover:bg-black/40 transition-colors"
                          aria-label="View profile picture"
                      >
                          <EyeIcon className="w-6 h-6" />
                      </button>
                  </Tooltip>
                  <Tooltip content="Upload Photo" position="top">
                      <button
                          onClick={handleAvatarClick}
                          className="p-3 bg-black/20 rounded-full hover:bg-black/40 transition-colors"
                          aria-label="Change profile picture"
                      >
                          <CameraIcon className="w-6 h-6" />
                      </button>
                  </Tooltip>
              </div>
              <input
                type="file"
                ref={avatarInputRef}
                onChange={handleAvatarChange}
                className="hidden"
                accept="image/*"
              />
            </div>
            <h3 className="text-2xl font-bold text-gray-800 dark:text-white mt-3">{rider.name}</h3>
            <div className="flex flex-col sm:flex-row items-center justify-center space-y-2 sm:space-y-0 sm:space-x-4 mt-2">
                <span className={`px-3 py-1 text-sm font-semibold rounded-full inline-block ${statusClasses}`}>
                    {statusText}
                </span>
                <div className="flex items-center space-x-1 text-yellow-400">
                  <StarIcon className="w-5 h-5" />
                  <span className="text-lg font-semibold text-gray-600 dark:text-gray-300">{rider.rating.toFixed(1)} Rating</span>
                </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
              <Tooltip content={`Call ${rider.phone}`} position="bottom">
                <a 
                    href={`tel:${rider.phone}`}
                    className="w-full flex items-center justify-center gap-2 bg-emerald-500 text-white font-semibold px-4 py-2.5 rounded-lg shadow-md hover:bg-emerald-600 transition-colors interactive-scale"
                    aria-label={`Call ${rider.name}`}
                >
                    <PhoneIcon className="w-5 h-5" />
                    Call
                </a>
              </Tooltip>
              <Tooltip content={`Send SMS to ${rider.phone}`} position="bottom">
                <a 
                    href={`sms:${rider.phone}`}
                    className="w-full flex items-center justify-center gap-2 bg-blue-500 text-white font-semibold px-4 py-2.5 rounded-lg shadow-md hover:bg-blue-600 transition-colors interactive-scale"
                    aria-label={`Message ${rider.name}`}
                >
                    <MessageIcon className="w-5 h-5" />
                    Message
                </a>
              </Tooltip>
          </div>

          <div className="grid grid-cols-2 gap-3 text-sm">
            <DetailItem label="Phone Number" value={rider.phone} />
            <DetailItem label="Home Barangay" value={rider.homeBarangay} />
            <DetailItem label="Vehicle Model" value={rider.vehicleModel} />
            <DetailItem label="License Plate" value={rider.licensePlate} />
          </div>

          <div className="bg-slate-50 dark:bg-gray-700/50 p-3 rounded-lg flex items-center space-x-3">
              <MapPinIcon className="w-5 h-5 text-slate-500 dark:text-slate-400 flex-shrink-0" />
              <div>
                  <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Last Known Location</p>
                  <p className="text-gray-800 dark:text-gray-200 font-semibold">{rider.currentLocation || 'Unknown'}</p>
              </div>
          </div>

          <div className="space-y-3 pt-2">
              <h4 className="text-lg font-semibold text-gray-700 dark:text-gray-300">Finances</h4>
              
              <div className="bg-blue-50 dark:bg-blue-900/40 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
                  <div className="flex justify-between items-center">
                      <div>
                          <p className="text-sm font-medium text-blue-800 dark:text-blue-300">Commission Owed</p>
                          <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                              ₱{(rider.commissionOwed || 0).toFixed(2)}
                          </p>
                      </div>
                      <Tooltip content="Reset owed commission to ₱0.00">
                          <button
                              onClick={() => setIsPaidConfirmOpen(true)}
                              className="bg-blue-800 text-white font-semibold px-4 py-2 rounded-lg shadow-md hover:bg-blue-700 transition-colors disabled:bg-gray-400 dark:disabled:bg-gray-600 disabled:cursor-not-allowed interactive-scale"
                              disabled={(rider.commissionOwed || 0) === 0}
                              aria-label="Reset commission to zero"
                          >
                              Mark as Paid
                          </button>
                      </Tooltip>
                  </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                 <Tooltip content="View rider's full booking history">
                     <FinanceStatCard 
                          label="Completed Rides"
                          value={String(financialStats.completedRides)}
                          icon={<HistoryIcon className="w-5 h-5" />}
                          isClickable={true}
                          onClick={() => setIsHistoryModalOpen(true)}
                      />
                  </Tooltip>
                  <FinanceStatCard 
                      label="Net Income"
                      value={`₱${financialStats.netIncome.toFixed(2)}`}
                      icon={<CreditCardIcon className="w-5 h-5" />}
                  />
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-500 px-1 pt-1">
                  Net income is total fare from completed rides minus 15% admin commission.
              </p>
          </div>

          <div className="pt-2">
            <h4 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">Commission History</h4>
            {commissionHistory.length > 0 ? (
              <ul className="space-y-2 max-h-48 overflow-y-auto border border-gray-200 dark:border-gray-600 rounded-md p-2 bg-slate-50 dark:bg-gray-900/50">
                {commissionHistory.map(item => (
                  <li key={item.id} className="flex items-center justify-between bg-white dark:bg-gray-700 p-2.5 rounded-md shadow-sm">
                    <div>
                      <p className="font-semibold text-gray-800 dark:text-gray-200 text-sm">{item.passengerName}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{item.date}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-sm text-emerald-600 dark:text-emerald-400">+ ₱{item.commission.toFixed(2)}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Fare: ₱{item.fare.toFixed(2)}</p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="text-center py-6 border border-dashed border-gray-300 dark:border-gray-600 rounded-md">
                <p className="text-gray-500 dark:text-gray-400">No completed rides to show.</p>
              </div>
            )}
          </div>

          <div className="pt-2">
            <h4 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">Attachments</h4>
            {rider.attachments && rider.attachments.length > 0 ? (
              <ul className="space-y-2 max-h-48 overflow-y-auto border border-gray-200 dark:border-gray-600 rounded-md p-2 bg-slate-50 dark:bg-gray-900/50">
                {rider.attachments.map((file, index) => (
                  <li key={`${file.name}-${index}`} className="flex items-center justify-between bg-white dark:bg-gray-700 p-2.5 rounded-md shadow-sm">
                    <span className="text-gray-800 dark:text-gray-200 truncate pr-4 text-sm" title={file.name}>{file.name}</span>
                    <div className="flex items-center space-x-1">
                      <Tooltip content={`Preview ${file.name}`} position="top">
                        <button 
                          onClick={() => setPreviewingFile(file)} 
                          className="p-1.5 text-gray-500 hover:text-blue-500 dark:hover:text-blue-400 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors interactive-scale"
                          aria-label={`Preview ${file.name}`}
                        >
                          <EyeIcon className="w-4 h-4" />
                        </button>
                      </Tooltip>
                      <Tooltip content={`Download ${file.name}`} position="top">
                        <button 
                          onClick={() => handleDownload(file)} 
                          className="p-1.5 text-gray-500 hover:text-blue-500 dark:hover:text-blue-400 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors interactive-scale"
                          aria-label={`Download ${file.name}`}
                        >
                          <DownloadIcon className="w-4 h-4" />
                        </button>
                      </Tooltip>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="text-center py-6 border border-dashed border-gray-300 dark:border-gray-600 rounded-md">
                  <p className="text-gray-500 dark:text-gray-400">No attachments found.</p>
              </div>
            )}
          </div>

          <div className="border-t border-gray-200 dark:border-gray-700 pt-5">
              <button
                  onClick={() => setIsConfirmDeleteOpen(true)}
                  className="w-full flex items-center justify-center bg-rose-600 text-white font-semibold px-4 py-2.5 rounded-lg shadow-md hover:bg-rose-700 transition-colors interactive-scale"
                  aria-label="Delete rider profile"
              >
                  <TrashIcon className="w-5 h-5 mr-2" />
                  Delete Rider
              </button>
          </div>

        </div>
      </Modal>

      <RiderBookingHistoryModal
        isOpen={isHistoryModalOpen}
        onClose={() => setIsHistoryModalOpen(false)}
        rider={rider}
        bookings={bookings}
        passengers={passengers}
      />
      
      <AttachmentPreviewModal 
        isOpen={!!previewingFile}
        onClose={() => setPreviewingFile(null)}
        file={previewingFile}
      />

      <ConfirmationModal
        isOpen={isConfirmDeleteOpen}
        onClose={() => setIsConfirmDeleteOpen(false)}
        onConfirm={handleDeleteClick}
        title="Delete Rider"
        message={`Are you sure you want to delete the profile for ${rider.name}? This action cannot be undone.`}
      />

      <ConfirmationModal
        isOpen={isPaidConfirmOpen}
        onClose={() => setIsPaidConfirmOpen(false)}
        onConfirm={handleConfirmPaid}
        title="Confirm Payment"
        message={`Are you sure you want to mark the ₱${(rider.commissionOwed || 0).toFixed(2)} commission as paid?`}
        confirmText="Yes, Mark as Paid"
        cancelText="No"
        confirmButtonClass="bg-emerald-600 hover:bg-emerald-700 focus:ring-emerald-500"
      />

      <PaidConfirmationModal
        admin={admin}
        isOpen={isPaidSuccessOpen}
        onClose={() => setIsPaidSuccessOpen(false)}
        rider={rider}
        history={commissionHistory}
      />
    </>
  );
};

export default RiderProfileModal;