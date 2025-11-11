import React, { useState, useRef, useEffect } from 'react';
import { Booking, BookingStatus, Passenger, Rider, NewBooking, NewPassenger, View } from '../types';
import { PlusIcon, EditIcon, MapPinIcon, SearchIcon, TrashIcon, CheckIcon, XIcon as CloseIcon, MessageIcon, MotorcycleIcon, EyeIcon } from './icons';
import Modal from './Modal';
import BookingForm from './BookingForm';
import ConfirmationModal from './ConfirmationModal';
import Tooltip from './Tooltip';
import BookingConfirmationModal from './BookingConfirmationModal';
import BookingDetailsModal from './BookingDetailsModal';

interface ActionMenuProps {
  booking: Booking;
  position: { top: number; left: number };
  onClose: () => void;
  onUpdateStatus: (booking: Booking, newStatus: BookingStatus) => void;
}

const ActionMenu: React.FC<ActionMenuProps> = ({ booking, position, onClose, onUpdateStatus }) => {
    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                onClose();
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [onClose]);

    return (
        <div
            ref={menuRef}
            style={position}
            className="fixed z-50 bg-white dark:bg-gray-800 rounded-lg shadow-2xl border border-gray-200 dark:border-gray-700 p-2 space-y-1 w-56 animate-fade-in"
        >
            {booking.status === BookingStatus.FOR_CONFIRMATION && (
                <button
                    onClick={() => onUpdateStatus(booking, BookingStatus.IN_PROGRESS)}
                    className="w-full flex items-center text-left px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-blue-50 dark:hover:bg-blue-900/50 hover:text-blue-700 dark:hover:text-blue-300 rounded-md transition-colors"
                >
                    <MotorcycleIcon className="w-4 h-4 mr-3" />
                    Start Ride
                </button>
            )}
            {booking.status === BookingStatus.IN_PROGRESS && (
                <button
                    onClick={() => onUpdateStatus(booking, BookingStatus.COMPLETED)}
                    className="w-full flex items-center text-left px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-emerald-50 dark:hover:bg-emerald-900/50 hover:text-emerald-700 dark:hover:text-emerald-300 rounded-md transition-colors"
                >
                    <CheckIcon className="w-4 h-4 mr-3" />
                    Mark as Completed
                </button>
            )}
            <button
                onClick={() => onUpdateStatus(booking, BookingStatus.CANCELLED)}
                className="w-full flex items-center text-left px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-rose-50 dark:hover:bg-rose-900/50 hover:text-rose-700 dark:hover:text-rose-300 rounded-md transition-colors"
            >
                <CloseIcon className="w-4 h-4 mr-3" />
                Mark as Cancelled
            </button>
        </div>
    );
};

interface BookingsProps {
  bookings: Booking[];
  riders: Rider[];
  passengers: Passenger[];
  onAddBooking: (bookingData: NewBooking) => void;
  onUpdateBooking: (id: string, bookingData: Partial<Booking>) => void;
  onDeleteBooking: (id: string) => void;
  onAddPassenger: (passengerData: NewPassenger, avatarFile?: File) => Passenger;
  onUpdateRider: (id: string, riderData: Partial<Rider>) => void;
  showToast: (message: string) => void;
  navigateToRiderProfile: (riderId: string, origin: { fromView: View; entityId: string }) => void;
  navigateToPassengerProfile: (passengerId: string, origin: { fromView: View; entityId: string }) => void;
  highlightedBookingId: string | null;
  setHighlightedBookingId: (id: string | null) => void;
}

const BookingCard: React.FC<{ booking: Booking; passengerName: string; riderName: string; onEdit: () => void; onDelete: () => void; onViewDetails: () => void; onLongPressStatus: (booking: Booking, position: { clientX: number, clientY: number }) => void; onNavigateToPassengerProfile: (passengerId: string, bookingId: string) => void; onNavigateToRiderProfile: (riderId: string | null, bookingId: string) => void; highlightedBookingId: string | null; }> = ({ booking, passengerName, riderName, onEdit, onDelete, onViewDetails, onLongPressStatus, onNavigateToPassengerProfile, onNavigateToRiderProfile, highlightedBookingId }) => {
    const statusColor = {
        [BookingStatus.COMPLETED]: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300',
        [BookingStatus.CANCELLED]: 'bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-300',
        [BookingStatus.IN_PROGRESS]: 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300',
        [BookingStatus.FOR_CONFIRMATION]: 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300',
    };
    
    const pressTimer = useRef<number | null>(null);

    const handleStatusPressStart = (event: React.TouchEvent | React.MouseEvent) => {
        const target = event.target as HTMLElement;
        if (target.closest('button')) return;

        const clientX = 'touches' in event ? event.touches[0].clientX : event.clientX;
        const clientY = 'touches' in event ? event.touches[0].clientY : event.clientY;

        pressTimer.current = window.setTimeout(() => {
            onLongPressStatus(booking, { clientX, clientY });
        }, 500);
    };

    const handleStatusPressEnd = () => {
        if (pressTimer.current) {
            window.clearTimeout(pressTimer.current);
        }
    };

    const handleRiderClick = () => {
        if (booking.riderId) onNavigateToRiderProfile(booking.riderId, booking.id);
    };

    const isActionable = booking.status === BookingStatus.IN_PROGRESS || booking.status === BookingStatus.FOR_CONFIRMATION;
    const isHighlighted = booking.id === highlightedBookingId;

    const baseClasses = 'bg-white dark:bg-gray-800 rounded-xl shadow-md border border-gray-200 dark:border-gray-700 p-4 space-y-3 transition-all duration-500 ease-in-out';
    let dynamicClasses = '';

    if (isHighlighted) {
        dynamicClasses = 'ring-2 ring-offset-2 ring-emerald-500 dark:ring-offset-gray-800 animate-glow-emerald';
    } else if (isActionable) {
        dynamicClasses = 'ring-2 ring-blue-500/70 shadow-lg shadow-blue-500/20 dark:shadow-blue-400/10';
    } else {
        dynamicClasses = 'hover:shadow-lg';
    }

    return (
        <div id={`booking-card-${booking.id}`} className={`${baseClasses} ${dynamicClasses}`}>
             {/* Header: Passenger, Rider, Status */}
            <div className="flex justify-between items-start gap-4">
                <div className="flex-grow min-w-0">
                    <Tooltip content={`Click to view ${passengerName}'s profile`}>
                        <p 
                            className="font-semibold text-lg text-gray-800 dark:text-white truncate cursor-pointer"
                            onClick={() => onNavigateToPassengerProfile(booking.passengerId, booking.id)}
                            title={passengerName}
                        >
                            {passengerName}
                        </p>
                    </Tooltip>
                    <Tooltip content={booking.riderId ? `Click to view ${riderName}'s profile` : 'No rider assigned'}>
                        <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                            with Rider <strong 
                                className={`font-bold text-gray-700 dark:text-gray-300 ${booking.riderId ? 'cursor-pointer' : ''}`}
                                onClick={booking.riderId ? handleRiderClick : undefined}
                            >{riderName}</strong>
                        </p>
                    </Tooltip>
                </div>
                <div
                    className={`px-3 py-1 text-xs font-semibold rounded-full flex-shrink-0 ${statusColor[booking.status]} ${isActionable ? 'cursor-pointer hover:opacity-80' : ''}`}
                    onTouchStart={isActionable ? handleStatusPressStart : undefined}
                    onTouchEnd={isActionable ? handleStatusPressEnd : undefined}
                    onMouseDown={isActionable ? handleStatusPressStart : undefined}
                    onMouseUp={isActionable ? handleStatusPressEnd : undefined}
                    onMouseLeave={isActionable ? handleStatusPressEnd : undefined}
                    onContextMenu={isActionable ? (e) => e.preventDefault() : undefined}
                >
                    {booking.status}
                </div>
            </div>

            {/* Body: Two columns */}
            <div className="grid grid-cols-2 items-end gap-4">
                {/* Left column: Locations */}
                <div className="text-sm text-gray-600 dark:text-gray-300 space-y-2 self-start">
                    <div className="flex items-center">
                        <MapPinIcon className="w-4 h-4 mr-2 text-blue-500 flex-shrink-0"/>
                        <span className="truncate">From: {booking.pickupLocation}</span>
                    </div>
                    <div className="flex items-center">
                        <MapPinIcon className="w-4 h-4 mr-2 text-emerald-500 flex-shrink-0"/>
                        <span className="truncate">To: {booking.dropoffLocation}</span>
                    </div>
                    {booking.notes && (
                        <div className="flex items-center pt-1">
                          <Tooltip content={booking.notes}>
                            <div className="flex items-center text-gray-500 dark:text-gray-400">
                              <MessageIcon className="w-4 h-4 mr-2 text-amber-500 flex-shrink-0" />
                              <span className="italic truncate">Note available</span>
                            </div>
                          </Tooltip>
                        </div>
                    )}
                </div>

                {/* Right column: Fare, Date, Actions */}
                <div className="flex flex-col items-end text-right">
                    <p className="text-md font-bold text-slate-800 dark:text-slate-200">
                        <span className="text-xs font-medium text-gray-500 dark:text-gray-400">Pasahe: </span>
                        ₱{booking.fare.toFixed(2)}
                    </p>
                     <p className="text-gray-500 dark:text-gray-400 text-xs mt-0.5">
                        {new Intl.DateTimeFormat('en-US', { month: 'numeric', day: 'numeric', year: 'numeric' }).format(booking.createdAt)} at {booking.createdAt.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}
                    </p>
                    <div className="flex items-center space-x-1 mt-1.5">
                        <Tooltip content="View booking details">
                          <button onClick={onViewDetails} className="p-2 text-gray-500 hover:text-indigo-500 dark:hover:text-indigo-400 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors interactive-scale" aria-label="View booking details">
                              <EyeIcon className="w-5 h-5" />
                          </button>
                        </Tooltip>
                        <Tooltip content="Edit this booking">
                          <button onClick={onEdit} className="p-2 text-gray-500 hover:text-blue-900 dark:hover:text-blue-400 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors interactive-scale" aria-label="Edit booking">
                              <EditIcon className="w-5 h-5" />
                          </button>
                        </Tooltip>
                        <Tooltip content="Delete this booking">
                          <button onClick={onDelete} className="p-2 text-gray-500 hover:text-rose-500 dark:hover:text-rose-400 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors interactive-scale" aria-label="Delete booking">
                              <TrashIcon className="w-5 h-5" />
                          </button>
                        </Tooltip>
                    </div>
                </div>
            </div>
        </div>
    );
};

type DateFilter = 'All' | 'Today' | 'This Week' | 'This Month';


const Bookings: React.FC<BookingsProps> = ({ bookings, riders, passengers, onAddBooking, onUpdateBooking, onDeleteBooking, onAddPassenger, onUpdateRider, showToast, navigateToRiderProfile, navigateToPassengerProfile, highlightedBookingId, setHighlightedBookingId }) => {
  const [statusFilter, setStatusFilter] = useState<BookingStatus | 'All'>('All');
  const [dateFilter, setDateFilter] = useState<DateFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBooking, setEditingBooking] = useState<Booking | null>(null);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [deletingBooking, setDeletingBooking] = useState<Booking | null>(null);
  const [actionMenu, setActionMenu] = useState<{ booking: Booking; position: { top: number; left: number } } | null>(null);
  const [bookingToComplete, setBookingToComplete] = useState<Booking | null>(null);
  const [bookingToCancel, setBookingToCancel] = useState<Booking | null>(null);
  const [confirmationData, setConfirmationData] = useState<{
    booking: Booking;
    rider: Rider;
    passenger: Passenger;
  } | null>(null);
  const [viewingBooking, setViewingBooking] = useState<Booking | null>(null);

  useEffect(() => {
    if (highlightedBookingId) {
        // Scroll the highlighted card into view
        const element = document.getElementById(`booking-card-${highlightedBookingId}`);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        
        // Set a timer to remove the highlight after the animation
        const timer = setTimeout(() => {
            setHighlightedBookingId(null);
        }, 3000); // Highlight for 3 seconds
        
        return () => clearTimeout(timer);
    }
  }, [highlightedBookingId, setHighlightedBookingId]);

  const handleOpenModal = (booking: Booking | null) => {
    setEditingBooking(booking);
    setIsModalOpen(true);
  };
  
  const handleOpenViewModal = (booking: Booking) => {
    setViewingBooking(booking);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingBooking(null);
  };
  
  const handleCloseViewModal = () => {
    if (viewingBooking) {
        setHighlightedBookingId(viewingBooking.id);
    }
    setViewingBooking(null);
  };

  const handleSaveBooking = (bookingData: Booking | NewBooking, passengerId?: string) => {
    if ('id' in bookingData && bookingData.id) { // This is an update
        const { id, ...updateData } = bookingData;
        
        if (updateData.status === BookingStatus.COMPLETED && editingBooking?.status !== BookingStatus.COMPLETED) {
            setBookingToComplete({ ...editingBooking, ...updateData });
            handleCloseModal();
            return;
        }
        onUpdateBooking(id, updateData);
        showToast("Booking updated successfully!");
    } else { // This is a new booking
        if (!passengerId) {
            showToast("Error: Passenger ID is missing.");
            return;
        }
        const newBookingData = { ...bookingData, passengerId };
        onAddBooking(newBookingData);

        const rider = riders.find(r => r.id === newBookingData.riderId);
        const passenger = passengers.find(p => p.id === passengerId);

        if (rider && passenger) {
            const tempBooking: Booking = { ...newBookingData, id: 'temp', createdAt: new Date() };
            setConfirmationData({ booking: tempBooking, rider, passenger });
        } else {
            showToast("Booking created successfully!");
        }
    }
    handleCloseModal();
  };
  
  const handleOpenDeleteModal = (booking: Booking) => {
    setDeletingBooking(booking);
    setIsConfirmOpen(true);
  };

  const handleCloseDeleteModal = () => {
    setIsConfirmOpen(false);
    setDeletingBooking(null);
  };

  const handleConfirmDelete = () => {
    if (!deletingBooking) return;
    onDeleteBooking(deletingBooking.id);
    showToast("Booking deleted successfully!");
    handleCloseDeleteModal();
  };

  const handleConfirmCompletion = () => {
    if (!bookingToComplete) return;
    
    const rider = riders.find(r => r.id === bookingToComplete.riderId);
    
    onUpdateBooking(bookingToComplete.id, { status: BookingStatus.COMPLETED });

    if (rider && bookingToComplete.riderId) {
        const commission = bookingToComplete.fare * 0.15;
        const riderUpdateData: Partial<Rider> = {
            commissionOwed: (rider.commissionOwed || 0) + commission,
            currentLocation: bookingToComplete.dropoffLocation,
        };
        onUpdateRider(rider.id, riderUpdateData);
    }
    
    const toastMsg = `Ride Completed! ${rider ? `${rider.name} is now available at ${bookingToComplete.dropoffLocation}.` : 'Status updated.'}`;
    showToast(toastMsg);
    setBookingToComplete(null);
  };
  
  const handleConfirmCancellation = () => {
    if (!bookingToCancel) return;
    onUpdateBooking(bookingToCancel.id, { status: BookingStatus.CANCELLED });
    showToast(`Booking marked as Cancelled!`);
    setBookingToCancel(null);
  };

  const handleQuickStatusUpdate = (bookingToUpdate: Booking, newStatus: BookingStatus) => {
    setActionMenu(null);
    const BUSY_STATUSES = [BookingStatus.IN_PROGRESS, BookingStatus.FOR_CONFIRMATION];

    if (BUSY_STATUSES.includes(newStatus) && bookingToUpdate.riderId) {
        const isRiderBusy = bookings.some(b =>
            b.id !== bookingToUpdate.id &&
            b.riderId === bookingToUpdate.riderId &&
            BUSY_STATUSES.includes(b.status)
        );

        if (isRiderBusy) {
            const riderName = getRiderName(bookingToUpdate.riderId);
            showToast(`${riderName} is already busy on another ride.`);
            return;
        }
    }

    if (newStatus === BookingStatus.COMPLETED) {
      setBookingToComplete(bookingToUpdate);
      return;
    }
    if (newStatus === BookingStatus.CANCELLED) {
      setBookingToCancel(bookingToUpdate);
      return;
    }
    
    onUpdateBooking(bookingToUpdate.id, { status: newStatus });
    showToast(`Booking marked as ${newStatus}!`);
  };

  const handleLongPress = (pressedBooking: Booking, position: { clientX: number; clientY: number }) => {
    if (!pressedBooking) return;

    const menuWidth = 224; // w-56 in tailwind
    const menuHeight = 100; // estimated height
    const { innerWidth, innerHeight } = window;

    let top = position.clientY;
    let left = position.clientX;

    if (left + menuWidth > innerWidth) {
        left = innerWidth - menuWidth - 16;
    }
    if (top + menuHeight > innerHeight) {
        top = innerHeight - menuHeight - 16;
    }

    setActionMenu({
        booking: pressedBooking,
        position: { top, left },
    });
  };

  const handleNavigateToRiderWithContext = (riderId: string | null, bookingId: string) => {
    if (riderId) {
        navigateToRiderProfile(riderId, { fromView: 'bookings', entityId: bookingId });
    }
  }

  const handleNavigateToPassengerWithContext = (passengerId: string, bookingId: string) => {
    navigateToPassengerProfile(passengerId, { fromView: 'bookings', entityId: bookingId });
  }

  const getPassengerName = (id: string) => passengers.find(p => p.id === id)?.name || 'Unknown';
  const getRiderName = (id: string | null) => id ? riders.find(r => r.id === id)?.name : 'Unassigned';

  const filteredBookings = bookings
    .filter(b => {
      if (dateFilter === 'All') return true;
      
      const now = new Date();
      const bookingDate = b.createdAt;

      if (dateFilter === 'Today') {
        return bookingDate.toDateString() === now.toDateString();
      }

      if (dateFilter === 'This Week') {
        const startOfWeek = new Date(now);
        startOfWeek.setDate(now.getDate() - now.getDay()); // Sunday as start of week
        startOfWeek.setHours(0, 0, 0, 0);

        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(startOfWeek.getDate() + 6);
        endOfWeek.setHours(23, 59, 59, 999);
        
        return bookingDate >= startOfWeek && bookingDate <= endOfWeek;
      }

      if (dateFilter === 'This Month') {
         return bookingDate.getFullYear() === now.getFullYear() && bookingDate.getMonth() === now.getMonth();
      }
      
      return true;
    })
    .filter(b => statusFilter === 'All' || b.status === statusFilter)
    .filter(b => {
        if (!searchQuery.trim()) return true;
        const lowercasedQuery = searchQuery.toLowerCase();
        const passengerName = getPassengerName(b.passengerId).toLowerCase();
        const riderName = getRiderName(b.riderId).toLowerCase();
        const bookingId = b.id.toLowerCase();

        return passengerName.includes(lowercasedQuery) ||
               riderName.includes(lowercasedQuery) ||
               bookingId.includes(lowercasedQuery);
    })
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    
    return (
    <div className="p-4 sm:p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Bookings</h1>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-4 space-y-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-grow">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by ID, passenger, or rider..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-md border border-gray-300 focus:ring-blue-800 focus:border-blue-800 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as BookingStatus | 'All')} className="w-full sm:w-auto rounded-md border-gray-300 focus:ring-blue-800 focus:border-blue-800 dark:bg-gray-700 dark:border-gray-600 dark:text-white">
            <option value="All">All Statuses</option>
            {Object.values(BookingStatus).map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <select value={dateFilter} onChange={(e) => setDateFilter(e.target.value as DateFilter)} className="w-full sm:w-auto rounded-md border-gray-300 focus:ring-blue-800 focus:border-blue-800 dark:bg-gray-700 dark:border-gray-600 dark:text-white">
              <option value="All">All Time</option>
              <option value="Today">Today</option>
              <option value="This Week">This Week</option>
              <option value="This Month">This Month</option>
          </select>
        </div>
      </div>
      
      {filteredBookings.length > 0 ? (
        <div className="grid grid-cols-1 gap-4">
          {filteredBookings.map(booking => (
            <BookingCard
              key={booking.id}
              booking={booking}
              passengerName={getPassengerName(booking.passengerId)}
              riderName={getRiderName(booking.riderId)}
              onEdit={() => handleOpenModal(booking)}
              onDelete={() => handleOpenDeleteModal(booking)}
              onViewDetails={() => handleOpenViewModal(booking)}
              onLongPressStatus={handleLongPress}
              onNavigateToPassengerProfile={handleNavigateToPassengerWithContext}
              onNavigateToRiderProfile={handleNavigateToRiderWithContext}
              highlightedBookingId={highlightedBookingId}
            />
          ))}
        </div>
      ) : (
         <div className="text-center py-10 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
            <p className="text-gray-500 dark:text-gray-400">No bookings match the current filters.</p>
        </div>
      )}

      <Tooltip content="Add New Booking" position="left">
        <button
          onClick={() => handleOpenModal(null)}
          className="fixed z-40 right-4 bottom-20 sm:right-6 bg-blue-900 text-white rounded-full p-4 shadow-lg hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200 ease-in-out hover:scale-110 active:scale-95"
          aria-label="Add New Booking"
        >
          <PlusIcon className="w-6 h-6" />
        </button>
      </Tooltip>

      {actionMenu && (
        <ActionMenu
            booking={actionMenu.booking}
            position={actionMenu.position}
            onClose={() => setActionMenu(null)}
            onUpdateStatus={handleQuickStatusUpdate}
        />
      )}

      <BookingConfirmationModal
        isOpen={!!confirmationData}
        onClose={() => setConfirmationData(null)}
        booking={confirmationData?.booking ?? null}
        rider={confirmationData?.rider ?? null}
        passenger={confirmationData?.passenger ?? null}
        showToast={showToast}
      />
      
      <BookingDetailsModal
        isOpen={!!viewingBooking}
        onClose={handleCloseViewModal}
        booking={viewingBooking}
        rider={viewingBooking ? riders.find(r => r.id === viewingBooking.riderId) : null}
        passenger={viewingBooking ? passengers.find(p => p.id === viewingBooking.passengerId) : null}
        showToast={showToast}
        onNavigateToRiderProfile={handleNavigateToRiderWithContext}
        onNavigateToPassengerProfile={handleNavigateToPassengerWithContext}
      />

      <Modal isOpen={isModalOpen} onClose={handleCloseModal} title={editingBooking ? 'Edit Booking' : 'Add New Booking'}>
        <BookingForm onSave={handleSaveBooking} booking={editingBooking} riders={riders} passengers={passengers} onAddPassenger={onAddPassenger} bookings={bookings} showToast={showToast} />
      </Modal>

      <ConfirmationModal
        isOpen={isConfirmOpen}
        onClose={handleCloseDeleteModal}
        onConfirm={handleConfirmDelete}
        title="Delete Booking"
        message={`Are you sure you want to delete this booking? This action cannot be undone.`}
      />
      
      <ConfirmationModal
        isOpen={!!bookingToComplete}
        onClose={() => setBookingToComplete(null)}
        onConfirm={handleConfirmCompletion}
        title="Confirm Completion"
        message="Are you sure you want to mark this ride as completed?"
        confirmText="Yes, Complete"
        cancelText="No"
        confirmButtonClass="bg-emerald-600 hover:bg-emerald-700 focus:ring-emerald-500"
      />
       <ConfirmationModal
        isOpen={!!bookingToCancel}
        onClose={() => setBookingToCancel(null)}
        onConfirm={handleConfirmCancellation}
        title="Confirm Cancellation"
        message="Are you sure you want to mark this booking as cancelled?"
        confirmText="Yes, Cancel Booking"
        cancelText="No"
        confirmButtonClass="bg-rose-600 hover:bg-rose-700 focus:ring-rose-500"
      />
    </div>
  );
};

export default Bookings;