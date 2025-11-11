import React, { useState, useEffect } from 'react';
import { Booking, BookingStatus, Rider, Passenger, NewPassenger, NewBooking } from '../types';
import { CheckIcon } from './icons';
import Tooltip from './Tooltip';

interface BookingFormProps {
  booking: Booking | null;
  onSave: (bookingData: Booking | NewBooking, passengerId?: string) => void;
  riders: Rider[];
  passengers: Passenger[];
  onAddPassenger: (passengerData: NewPassenger, avatarFile?: File) => Passenger;
  bookings: Booking[];
  showToast: (message: string) => void;
}

const barangays = [
  "Anawan", "Atulayan", "Bañadero", "Binibitinan", "Bislian", "Bucao",
  "Canicanian", "Kalubakis", "Languyin", "Libjo", "Pamatdan", "Pilion",
  "Pinaglubayan", "Poblacion", "Sabang", "Salipsip", "Sibulan",
  "Tamulaya", "Taluong"
];

const BookingForm: React.FC<BookingFormProps> = ({ booking, onSave, riders, passengers, onAddPassenger, bookings, showToast }) => {
    const [formData, setFormData] = useState<NewBooking>({
        passengerId: '',
        riderId: '',
        pickupLocation: '',
        dropoffLocation: '',
        fare: 0,
        status: BookingStatus.FOR_CONFIRMATION,
        notes: '',
    });

    const [newPassengerName, setNewPassengerName] = useState('');
    const [newPassengerPhone, setNewPassengerPhone] = useState('');
    const [isAutoAssigned, setIsAutoAssigned] = useState(false);
    const [hasManuallySelectedRider, setHasManuallySelectedRider] = useState(false);
    const [bookingError, setBookingError] = useState<string | null>(null);
    const [noRidersAvailable, setNoRidersAvailable] = useState(false);

    useEffect(() => {
        if (booking) {
            setFormData({
                passengerId: booking.passengerId,
                riderId: booking.riderId || '',
                pickupLocation: booking.pickupLocation,
                dropoffLocation: booking.dropoffLocation,
                fare: booking.fare,
                status: booking.status,
                notes: booking.notes || '',
            });
            setIsAutoAssigned(false);
            setHasManuallySelectedRider(true); 
            setNoRidersAvailable(false);
        } else {
            setFormData({
                passengerId: '',
                riderId: '',
                pickupLocation: barangays[0],
                dropoffLocation: barangays[1] || barangays[0],
                fare: 10,
                status: BookingStatus.FOR_CONFIRMATION,
                notes: '',
            });
            setIsAutoAssigned(false);
            setHasManuallySelectedRider(false);
        }
    }, [booking]);
    
    useEffect(() => {
        if (booking || hasManuallySelectedRider) {
          return;
        }

        const busyRiderIds = bookings
          .filter(b => b.status === BookingStatus.IN_PROGRESS || b.status === BookingStatus.FOR_CONFIRMATION)
          .map(b => b.riderId);
        
        const availableRiders = riders.filter(
          r => r.status === 'Active' && !busyRiderIds.includes(r.id)
        );
        
        if (availableRiders.length === 0) {
            setFormData(prev => ({ ...prev, riderId: '' }));
            setIsAutoAssigned(false);
            setNoRidersAvailable(true);
            return;
        }
        
        setNoRidersAvailable(false);

        // --- Optimized ride count calculation ---
        const now = new Date();
        const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const ridesTodayByRider = new Map<string, number>();

        for (const b of bookings) {
            if (b.riderId && b.status === BookingStatus.COMPLETED && new Date(b.createdAt) >= todayStart) {
                ridesTodayByRider.set(b.riderId, (ridesTodayByRider.get(b.riderId) || 0) + 1);
            }
        }
        
        const ridersWithRideCounts = availableRiders.map(rider => ({
            ...rider,
            ridesToday: ridesTodayByRider.get(rider.id) || 0,
        }));
        // --- End of optimization ---

        ridersWithRideCounts.sort((a, b) => {
            const aAtPickup = a.currentLocation === formData.pickupLocation;
            const bAtPickup = b.currentLocation === formData.pickupLocation;
            if (aAtPickup !== bAtPickup) return aAtPickup ? -1 : 1;
            
            const aHomeAtPickup = a.homeBarangay === formData.pickupLocation;
            const bHomeAtPickup = b.homeBarangay === formData.pickupLocation;
            if (aHomeAtPickup !== bHomeAtPickup) return aHomeAtPickup ? -1 : 1;
            
            const aHeadingHome = a.homeBarangay === formData.dropoffLocation;
            const bHeadingHome = b.homeBarangay === formData.dropoffLocation;
            if (aHeadingHome !== bHeadingHome) return aHeadingHome ? -1 : 1;
            
            if (a.ridesToday !== b.ridesToday) return a.ridesToday - b.ridesToday;
            
            return a.name.localeCompare(b.name);
        });

        const bestRider = ridersWithRideCounts[0];

        if (bestRider) {
          setFormData(prev => ({ ...prev, riderId: bestRider.id }));
          setIsAutoAssigned(true);
        } else {
          setFormData(prev => ({ ...prev, riderId: '' }));
          setIsAutoAssigned(false);
        }
    }, [formData.pickupLocation, formData.dropoffLocation, booking, riders, bookings, hasManuallySelectedRider]);


    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;

        if (name === 'riderId') {
          setIsAutoAssigned(false);
          setHasManuallySelectedRider(true);
        }
        
        setFormData(prev => ({ ...prev, [name]: name === 'fare' ? parseFloat(value) || 0 : value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setBookingError(null);

        let passengerIdToUse: string;
        let passengerNameForError: string;

        if (booking) {
            passengerIdToUse = formData.passengerId;
            passengerNameForError = getPassengerName(booking.passengerId);
        } else {
            if (!formData.riderId) {
                setBookingError("No available riders to assign. Please wait for a rider to become free or check rider statuses.");
                return;
            }
            if (!newPassengerName.trim() || !newPassengerPhone.trim()) {
                setBookingError("Please provide both passenger name and phone number.");
                return;
            }

            passengerNameForError = newPassengerName.trim();
            const existingPassenger = passengers.find(p =>
                p.name.trim().toLowerCase() === newPassengerName.trim().toLowerCase() &&
                p.phone.trim() === newPassengerPhone.trim()
            );

            if (existingPassenger) {
                passengerIdToUse = existingPassenger.id;
            } else {
                const newPassengerData: NewPassenger = {
                    name: newPassengerName.trim(),
                    phone: newPassengerPhone.trim(),
                    avatarUrl: `https://picsum.photos/seed/${encodeURIComponent(newPassengerName.trim())}/200`,
                };
                const newPassenger = onAddPassenger(newPassengerData);
                passengerIdToUse = newPassenger.id;
                showToast("New passenger created!");
            }
        }
        
        const isPassengerBusy = bookings.some(b =>
            b.id !== booking?.id &&
            b.passengerId === passengerIdToUse &&
            (b.status === BookingStatus.IN_PROGRESS || b.status === BookingStatus.FOR_CONFIRMATION)
        );
        
        if (isPassengerBusy) {
            setBookingError(`${passengerNameForError} already has an active booking. A new ride cannot be created until the current one is completed or cancelled.`);
            return;
        }

        if (formData.riderId) {
            const isRiderBusy = bookings.some(b =>
                b.id !== booking?.id &&
                b.riderId === formData.riderId &&
                (b.status === BookingStatus.IN_PROGRESS || b.status === BookingStatus.FOR_CONFIRMATION)
            );

            if (isRiderBusy) {
                const riderName = riders.find(r => r.id === formData.riderId)?.name || 'The selected rider';
                setBookingError(`${riderName} is already on another active ride. Please select an available rider.`);
                return;
            }
        }

        if (booking) {
          const bookingData: Booking = {
              ...booking,
              ...formData,
              passengerId: passengerIdToUse,
              riderId: formData.riderId || null,
          };
          onSave(bookingData);
        } else {
          onSave(formData, passengerIdToUse);
        }
    };

    const getPassengerName = (id: string) => passengers.find(p => p.id === id)?.name || 'Unknown';

    const busyRiderIds = bookings
      .filter(b => 
        (b.status === BookingStatus.IN_PROGRESS || b.status === BookingStatus.FOR_CONFIRMATION) && 
        b.id !== booking?.id
      )
      .map(b => b.riderId)
      .filter((id): id is string => !!id); 

    const activeRiders = riders.filter(r => r.status === 'Active');
    const availableRiders = activeRiders.filter(
      rider => !busyRiderIds.includes(rider.id)
    );


    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            {booking ? (
                <div>
                    <label className="block text-base font-medium text-gray-700 dark:text-gray-300">Passenger</label>
                    <div className="mt-1 block w-full rounded-lg border border-gray-300 bg-gray-100 dark:bg-gray-800 dark:border-gray-600 dark:text-gray-300 px-4 py-3 sm:text-base">
                        {getPassengerName(booking.passengerId)}
                    </div>
                </div>
            ) : (
                <>
                    <div>
                        <label htmlFor="passengerName" className="block text-base font-medium text-gray-700 dark:text-gray-300">Passenger Name <span className="text-red-500">*</span></label>
                        <input
                            type="text"
                            name="passengerName"
                            id="passengerName"
                            value={newPassengerName}
                            onChange={(e) => setNewPassengerName(e.target.value)}
                            required
                            placeholder="e.g., Jane Doe"
                            className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-800 focus:ring-2 focus:ring-blue-800/50 sm:text-base dark:bg-gray-700 dark:border-gray-600 dark:text-white px-4 py-3"
                        />
                    </div>
                     <div>
                        <label htmlFor="passengerPhone" className="block text-base font-medium text-gray-700 dark:text-gray-300">Passenger Phone <span className="text-red-500">*</span></label>
                        <input
                            type="tel"
                            name="passengerPhone"
                            id="passengerPhone"
                            value={newPassengerPhone}
                            onChange={(e) => setNewPassengerPhone(e.target.value)}
                            required
                            placeholder="e.g., 555-0105"
                            className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-800 focus:ring-2 focus:ring-blue-800/50 sm:text-base dark:bg-gray-700 dark:border-gray-600 dark:text-white px-4 py-3"
                        />
                    </div>
                </>
            )}

            <div>
                <label htmlFor="pickupLocation" className="block text-base font-medium text-gray-700 dark:text-gray-300">Pickup Location <span className="text-red-500">*</span></label>
                <select name="pickupLocation" id="pickupLocation" value={formData.pickupLocation} onChange={handleChange} required className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-800 focus:ring-2 focus:ring-blue-800/50 sm:text-base dark:bg-gray-700 dark:border-gray-600 dark:text-white px-4 py-3">
                    {barangays.map(b => <option key={`pickup-${b}`} value={b}>{b}</option>)}
                </select>
            </div>
            
            <div>
              <label htmlFor="notes" className="block text-base font-medium text-gray-700 dark:text-gray-300">
                Notes for Rider <span className="text-gray-400 font-normal">(Optional)</span>
              </label>
              <textarea
                name="notes"
                id="notes"
                value={formData.notes}
                onChange={handleChange}
                rows={3}
                placeholder="e.g., Landmark, specific instructions..."
                className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-800 focus:ring-2 focus:ring-blue-800/50 sm:text-base dark:bg-gray-700 dark:border-gray-600 dark:text-white px-4 py-3"
              />
            </div>

            <div>
                <label htmlFor="dropoffLocation" className="block text-base font-medium text-gray-700 dark:text-gray-300">Dropoff Location <span className="text-red-500">*</span></label>
                <select name="dropoffLocation" id="dropoffLocation" value={formData.dropoffLocation} onChange={handleChange} required className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-800 focus:ring-2 focus:ring-blue-800/50 sm:text-base dark:bg-gray-700 dark:border-gray-600 dark:text-white px-4 py-3">
                    {barangays.map(b => <option key={`dropoff-${b}`} value={b}>{b}</option>)}
                </select>
            </div>

            <div>
                <label htmlFor="riderId" className="block text-base font-medium text-gray-700 dark:text-gray-300">Assign Rider { !booking && <span className="text-red-500">*</span>}</label>
                <div className="flex items-center space-x-2">
                    <select name="riderId" id="riderId" value={formData.riderId || ''} onChange={handleChange} className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-800 focus:ring-2 focus:ring-blue-800/50 sm:text-base dark:bg-gray-700 dark:border-gray-600 dark:text-white px-4 py-3">
                        <option value="">Unassigned</option>
                        {availableRiders.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                    </select>
                     {isAutoAssigned && (
                        <Tooltip content="Rider auto-assigned based on location, route, and fair rotation.">
                            <div className="mt-1 flex items-center space-x-1 text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
                                <CheckIcon className="w-5 h-5" />
                                <span className="text-xs font-semibold">Auto-assigned</span>
                            </div>
                        </Tooltip>
                    )}
                </div>

                {noRidersAvailable && !booking && (
                    <div className="mt-2 p-2.5 bg-rose-50 dark:bg-rose-900/30 border-l-4 border-rose-400 text-rose-800 dark:text-rose-300 text-sm rounded-r-lg" role="alert">
                        <p><strong>Warning:</strong> No riders are currently available for a new booking.</p>
                    </div>
                )}
                
                {availableRiders.length < activeRiders.length && !noRidersAvailable && (
                    <div className="mt-2 p-2.5 bg-amber-50 dark:bg-amber-900/30 border-l-4 border-amber-400 text-amber-800 dark:text-amber-300 text-sm rounded-r-lg" role="alert">
                        <p>
                            <strong>Heads up:</strong> Some riders aren't listed because they are currently busy on another ride.
                        </p>
                    </div>
                )}
            </div>

            <div>
                <label htmlFor="fare" className="block text-base font-medium text-gray-700 dark:text-gray-300">Fare (₱) <span className="text-red-500">*</span></label>
                <input type="number" name="fare" id="fare" value={formData.fare} onChange={handleChange} required step="0.01" min="0" className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-800 focus:ring-2 focus:ring-blue-800/50 sm:text-base dark:bg-gray-700 dark:border-gray-600 dark:text-white px-4 py-3" />
            </div>

            <div>
                <label htmlFor="status" className="block text-base font-medium text-gray-700 dark:text-gray-300">Status</label>
                <select name="status" id="status" value={formData.status} onChange={handleChange} className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-800 focus:ring-2 focus:ring-blue-800/50 sm:text-base dark:bg-gray-700 dark:border-gray-600 dark:text-white px-4 py-3">
                    {Object.values(BookingStatus).map(s => <option key={s} value={s}>{s}</option>)}
                </select>
            </div>

            {bookingError && (
                <div className="p-2.5 bg-rose-50 dark:bg-rose-900/30 border-l-4 border-rose-400 text-rose-800 dark:text-rose-300 text-sm rounded-r-lg" role="alert">
                    <p>
                        <strong>Booking Error:</strong> {bookingError}
                    </p>
                </div>
            )}
            
            <div className="flex justify-end pt-4">
                <button type="submit" className="bg-blue-900 text-white font-semibold px-6 py-3 rounded-lg hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                    Save Booking
                </button>
            </div>
        </form>
    );
};

export default BookingForm;