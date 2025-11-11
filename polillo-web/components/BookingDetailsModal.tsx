
import React, { useState } from 'react';
import { Booking, Rider, Passenger, BookingStatus } from '../types';
import Modal from './Modal';
import { CopyIcon, CheckIcon, DownloadIcon, UserIcon, MotorcycleIcon, MapPinIcon, CreditCardIcon, CalendarIcon, MessageIcon } from './icons';

interface BookingDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  booking: Booking | null;
  rider: Rider | null;
  passenger: Passenger | null;
  showToast: (message: string) => void;
  onNavigateToRiderProfile: (riderId: string, bookingId: string) => void;
  onNavigateToPassengerProfile: (passengerId: string, bookingId: string) => void;
}

const DetailRow: React.FC<{ icon: React.ReactNode; label: string; value: string | React.ReactNode; }> = ({ icon, label, value }) => (
    <div className="flex items-start space-x-3 py-2">
        <div className="flex-shrink-0 text-gray-500 dark:text-gray-400">{icon}</div>
        <div>
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{label}</p>
            <div className="text-base font-semibold text-gray-800 dark:text-white">{value}</div>
        </div>
    </div>
);

const getStatusBadge = (status: BookingStatus) => {
    const statusClasses = {
        [BookingStatus.COMPLETED]: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300',
        [BookingStatus.CANCELLED]: 'bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-300',
        [BookingStatus.IN_PROGRESS]: 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300',
        [BookingStatus.FOR_CONFIRMATION]: 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300',
    };
    return <span className={`px-2.5 py-1 text-sm font-semibold rounded-full ${statusClasses[status]}`}>{status}</span>;
};

const BookingDetailsModal: React.FC<BookingDetailsModalProps> = ({ isOpen, onClose, booking, rider, passenger, showToast, onNavigateToRiderProfile, onNavigateToPassengerProfile }) => {
    const [isRiderCopied, setIsRiderCopied] = useState(false);
    const [isPassengerCopied, setIsPassengerCopied] = useState(false);

    if (!isOpen || !booking) return null;

    const riderMessageText = `
New Booking Alert! 🏍️

Rider: ${rider ? rider.name : 'Unassigned'}

Passenger: ${passenger ? passenger.name : 'Unknown Passenger'}
Phone: ${passenger ? passenger.phone : 'N/A'}

📍 Pickup: ${booking.pickupLocation}
🏁 Dropoff: ${booking.dropoffLocation}
💰 Fare: ₱${booking.fare.toFixed(2)}
${booking.notes ? `\n📝 Note: ${booking.notes}` : ''}

Please proceed to the pickup location. Thank you!
`.trim();

 const passengerMessageText = `
Your Polillo Ride booking is confirmed! 🏍️

Rider: ${rider ? rider.name : 'Unassigned'}
Vehicle: ${rider ? `${rider.vehicleModel} (${rider.licensePlate})` : 'N/A'}
Rider's current location: ${rider?.currentLocation || 'N/A'}

📍 Pickup: ${booking.pickupLocation}
🏁 Dropoff: ${booking.dropoffLocation}
💰 Fare: ₱${booking.fare.toFixed(2)}

Please wait for your rider. Thank you for choosing Polillo Rides!
`.trim();


    const handleRiderCopy = () => {
        navigator.clipboard.writeText(riderMessageText).then(() => {
            setIsRiderCopied(true);
            showToast("Details copied for rider!");
            setTimeout(() => setIsRiderCopied(false), 2500);
        }).catch(err => {
            console.error('Failed to copy text: ', err);
            showToast("Failed to copy details.");
        });
    };

    const handlePassengerCopy = () => {
        navigator.clipboard.writeText(passengerMessageText).then(() => {
            setIsPassengerCopied(true);
            showToast("Details copied for passenger!");
            setTimeout(() => setIsPassengerCopied(false), 2500);
        }).catch(err => {
            console.error('Failed to copy text: ', err);
            showToast("Failed to copy details.");
        });
    };
    
    const handleDownload = () => {
        const blob = new Blob([riderMessageText], { type: 'text/plain' });
        const href = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = href;
        link.download = `booking-${booking.id}.txt`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(href);
        showToast("Booking details downloaded!");
    };
    
    const riderDetails = rider ? (
        <button
            onClick={() => {
                onNavigateToRiderProfile(rider.id, booking.id);
                onClose();
            }}
            className="flex items-center space-x-3 text-left w-full hover:bg-slate-100 dark:hover:bg-gray-700 p-2 -m-2 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-gray-800"
            aria-label={`View profile for ${rider.name}`}
        >
            <img src={rider.avatarUrl} alt={rider.name} className="w-10 h-10 rounded-full object-cover flex-shrink-0" />
            <div className="min-w-0">
                <p className="font-semibold text-gray-800 dark:text-white truncate">{rider.name}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400 truncate">{rider.vehicleModel} &bull; {rider.licensePlate}</p>
            </div>
        </button>
    ) : <span className="text-base font-semibold text-gray-800 dark:text-white">Unassigned</span>;

    const passengerDetails = passenger ? (
        <button
            onClick={() => {
                onNavigateToPassengerProfile(passenger.id, booking.id);
                onClose();
            }}
            className="text-left w-full hover:bg-slate-100 dark:hover:bg-gray-700 p-2 -m-2 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-gray-800"
            aria-label={`View profile for ${passenger.name}`}
        >
            <p className="font-semibold text-gray-800 dark:text-white truncate">{passenger.name}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400 truncate">{passenger.phone}</p>
        </button>
    ) : 'Unknown Passenger';

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={`Booking Details: #${booking.id}`}>
            <div className="space-y-5 p-1">
                <div className="bg-slate-50 dark:bg-gray-700/50 p-4 rounded-lg">
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-2">Trip Summary</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4">
                        <DetailRow icon={<UserIcon className="w-5 h-5"/>} label="Passenger" value={passengerDetails} />
                        <DetailRow icon={<MotorcycleIcon className="w-5 h-5"/>} label="Rider" value={riderDetails} />
                        <DetailRow icon={<MapPinIcon className="w-5 h-5"/>} label="Pickup" value={booking.pickupLocation} />
                        <DetailRow icon={<MapPinIcon className="w-5 h-5"/>} label="Dropoff" value={booking.dropoffLocation} />
                        <DetailRow icon={<CreditCardIcon className="w-5 h-5"/>} label="Fare" value={`₱${booking.fare.toFixed(2)}`} />
                        <DetailRow icon={<CalendarIcon className="w-5 h-5"/>} label="Date" value={booking.createdAt.toLocaleString()} />
                    </div>
                     {booking.notes && (
                        <div className="border-t border-gray-200 dark:border-gray-600 mt-3 pt-3">
                             <DetailRow icon={<MessageIcon className="w-5 h-5"/>} label="Notes for Rider" value={<p className="whitespace-pre-wrap">{booking.notes}</p>} />
                        </div>
                    )}
                </div>

                <div className="flex items-center justify-between bg-slate-50 dark:bg-gray-700/50 p-4 rounded-lg">
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Status</h3>
                    {getStatusBadge(booking.status)}
                </div>

                <div className="grid grid-cols-2 gap-3 pt-4 border-t border-gray-200 dark:border-gray-600">
                    <button
                        onClick={handleRiderCopy}
                        className={`w-full flex items-center justify-center gap-2 font-semibold px-4 py-2.5 rounded-lg shadow-md transition-colors interactive-scale ${
                        isRiderCopied
                            ? 'bg-emerald-500 text-white'
                            : 'bg-blue-900 text-white hover:bg-blue-800'
                        }`}
                    >
                        {isRiderCopied ? <CheckIcon className="w-5 h-5" /> : <CopyIcon className="w-5 h-5" />}
                        {isRiderCopied ? 'Copied!' : 'For Rider'}
                    </button>
                    <button
                        onClick={handlePassengerCopy}
                        className={`w-full flex items-center justify-center gap-2 font-semibold px-4 py-2.5 rounded-lg shadow-md transition-colors interactive-scale ${
                        isPassengerCopied
                            ? 'bg-emerald-500 text-white'
                            : 'bg-indigo-600 text-white hover:bg-indigo-700'
                        }`}
                    >
                        {isPassengerCopied ? <CheckIcon className="w-5 h-5" /> : <CopyIcon className="w-5 h-5" />}
                        {isPassengerCopied ? 'Copied!' : 'For Passenger'}
                    </button>
                    <div className="col-span-2">
                        <button
                            onClick={handleDownload}
                            className="w-full flex items-center justify-center gap-2 font-semibold px-4 py-2.5 rounded-lg shadow-md bg-gray-600 text-white hover:bg-gray-700 transition-colors interactive-scale"
                        >
                            <DownloadIcon className="w-5 h-5" />
                            Download (.txt)
                        </button>
                    </div>
                </div>
            </div>
        </Modal>
    );
};

export default BookingDetailsModal;
