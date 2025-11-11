import React, { useState } from 'react';
import { Booking, Rider, Passenger } from '../types';
import Modal from './Modal';
import { CopyIcon, CheckIcon } from './icons';

interface BookingConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  booking: Booking | null;
  rider: Rider | null;
  passenger: Passenger | null;
  showToast: (message: string) => void;
}

const BookingConfirmationModal: React.FC<BookingConfirmationModalProps> = ({ isOpen, onClose, booking, rider, passenger, showToast }) => {
  const [isCopied, setIsCopied] = useState(false);

  if (!isOpen || !booking || !rider || !passenger) return null;

  const message = `
New Booking Alert! 🏍️

Rider: ${rider.name}

Passenger: ${passenger.name}
Phone: ${passenger.phone}

📍 Pickup: ${booking.pickupLocation}
🏁 Dropoff: ${booking.dropoffLocation}
💰 Fare: ₱${booking.fare.toFixed(2)}
${booking.notes ? `\n📝 Note: ${booking.notes}` : ''}

Please proceed to the pickup location. Thank you!
`.trim();

  const handleCopy = () => {
    navigator.clipboard.writeText(message).then(() => {
      setIsCopied(true);
      showToast("Message copied to clipboard!");
      setTimeout(() => setIsCopied(false), 2500);
    }, (err) => {
      console.error('Failed to copy text: ', err);
      showToast("Failed to copy message.");
    });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Booking Created Successfully!">
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Rider Notification Message
          </label>
          <div className="bg-slate-50 dark:bg-gray-700/50 p-4 rounded-lg border border-slate-200 dark:border-gray-600">
            <pre className="whitespace-pre-wrap text-sm text-gray-800 dark:text-gray-200 font-sans">{message}</pre>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            onClick={handleCopy}
            className={`w-full flex items-center justify-center gap-2 font-semibold px-4 py-2.5 rounded-lg shadow-md transition-colors interactive-scale ${
              isCopied
                ? 'bg-emerald-500 text-white'
                : 'bg-blue-900 text-white hover:bg-blue-800'
            }`}
          >
            {isCopied ? <CheckIcon className="w-5 h-5" /> : <CopyIcon className="w-5 h-5" />}
            {isCopied ? 'Copied!' : 'Copy to Clipboard'}
          </button>
          <button
            onClick={onClose}
            className="w-full sm:w-auto px-6 py-2.5 rounded-md text-sm font-medium bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-500 transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default BookingConfirmationModal;
