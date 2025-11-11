import React, { useMemo, useState, useEffect, useRef } from 'react';
import { Booking, Rider, Passenger, Admin, View, BookingStatus } from '../types';
import { MotorcycleIcon, ChartIcon, ListIcon, UserIcon, FilterIcon, MapPinIcon } from './icons';
import Tooltip from './Tooltip';

interface DashboardProps {
  admin: Admin;
  bookings: Booking[];
  riders: Rider[];
  passengers: Passenger[];
  setView: (view: View) => void;
  navigateToRiderProfile: (riderId: string) => void;
  navigateToBooking: (bookingId: string) => void;
}

const StatCard: React.FC<{ title: string; value: string | number; icon: React.ReactNode; borderColor: string; }> = ({ title, value, icon, borderColor }) => (
    <div className={`bg-white dark:bg-gray-800 rounded-xl shadow-sm p-4 flex items-center space-x-4 border-l-4 ${borderColor} interactive-scale`}>
        <div className="bg-slate-100 dark:bg-gray-700 text-slate-500 dark:text-slate-300 p-3 rounded-full">
            {icon}
        </div>
        <div>
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</p>
            <p className="text-2xl font-bold text-gray-800 dark:text-white">{value}</p>
        </div>
    </div>
);

const Dashboard: React.FC<DashboardProps> = ({ admin, bookings, riders, passengers, setView, navigateToRiderProfile, navigateToBooking }) => {
    const [statusFilter, setStatusFilter] = useState<BookingStatus | 'All'>('All');
    const [rowLimit, setRowLimit] = useState<number | 'All'>(10);
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const filterRef = useRef<HTMLDivElement>(null);
    
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (filterRef.current && !filterRef.current.contains(event.target as Node)) {
                setIsFilterOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    const totalRevenue = useMemo(() => bookings
        .filter(b => b.status === 'Completed')
        .reduce((sum, b) => sum + b.fare, 0), [bookings]);

    const activeRiders = useMemo(() => riders.filter(r => r.status === 'Active').length, [riders]);

    const recentBookings = useMemo(() => {
      const sortedAndFiltered = [...bookings]
          .filter(b => statusFilter === 'All' || b.status === statusFilter)
          .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      
      if (rowLimit === 'All') {
          return sortedAndFiltered;
      }
      return sortedAndFiltered.slice(0, rowLimit);
    }, [bookings, statusFilter, rowLimit]);
        
    const activeRides = useMemo(() => {
        const activeRidesMap = new Map();
        const ACTIVE_STATUSES = [BookingStatus.IN_PROGRESS, BookingStatus.FOR_CONFIRMATION];

        bookings
          .filter(b => ACTIVE_STATUSES.includes(b.status) && b.riderId)
          .forEach(booking => {
            const rider = riders.find(r => r.id === booking.riderId);
            const passenger = passengers.find(p => p.id === booking.passengerId);

            if (rider && passenger) {
              // The map ensures a rider only appears once, showing their most recent active booking
              if (activeRidesMap.has(rider.id)) {
                const existingBooking = activeRidesMap.get(rider.id).booking;
                if (booking.createdAt > existingBooking.createdAt) {
                  activeRidesMap.set(rider.id, { booking, rider, passenger });
                }
              } else {
                activeRidesMap.set(rider.id, { booking, rider, passenger });
              }
            }
          });

        return Array.from(activeRidesMap.values())
            .sort((a, b) => b.booking.createdAt.getTime() - a.booking.createdAt.getTime());
    }, [bookings, riders, passengers]);


    const getPassenger = (id: string) => passengers.find(p => p.id === id);
    const getRider = (id: string | null) => id ? riders.find(r => r.id === id) : null;

  return (
    <div className="p-4 sm:p-6">
       <div className="mb-6 text-center">
            <p className="text-md text-gray-600 dark:text-gray-400">Welcome back, {admin.name}!</p>
            <h1 className="text-3xl font-bold text-slate-800 dark:text-white">Dashboard</h1>
       </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <Tooltip content="Total fare from all completed bookings.">
            <div className="w-full">
                <StatCard title="Total Revenue" value={`₱${totalRevenue.toFixed(2)}`} icon={<ChartIcon className="w-6 h-6"/>} borderColor="border-emerald-500" />
            </div>
        </Tooltip>
        <Tooltip content="Total number of bookings, including all statuses.">
            <div className="w-full">
                <StatCard title="Total Bookings" value={bookings.length} icon={<ListIcon className="w-6 h-6"/>} borderColor="border-blue-500" />
            </div>
        </Tooltip>
        <Tooltip content="View all active riders.">
            <div className="w-full cursor-pointer" onClick={() => setView('riders')}>
                <StatCard title="Active Riders" value={activeRiders} icon={<MotorcycleIcon className="w-6 h-6"/>} borderColor="border-purple-500" />
            </div>
        </Tooltip>
        <Tooltip content="View all passengers.">
            <div className="w-full cursor-pointer" onClick={() => setView('passengers')}>
                <StatCard title="Passengers" value={passengers.length} icon={<UserIcon className="w-6 h-6"/>} borderColor="border-amber-500" />
            </div>
        </Tooltip>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm mt-6">
        <h2 className="text-xl font-semibold p-4 sm:p-6 text-gray-800 dark:text-white border-b border-gray-200 dark:border-gray-700">Active Rides</h2>
        {activeRides.length > 0 ? (
            <div className="p-4 sm:p-6 space-y-4">
                {activeRides.map(({ booking, rider, passenger }) => {
                    const statusColor = {
                        [BookingStatus.IN_PROGRESS]: 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300',
                        [BookingStatus.FOR_CONFIRMATION]: 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300',
                    };
                    return (
                        <div 
                            key={booking.id} 
                            className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-5 border border-gray-200 dark:border-gray-700 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/60 transition-colors interactive-scale"
                            onClick={() => navigateToBooking(booking.id)}
                        >
                            <div className="flex items-start space-x-4">
                                <Tooltip content={`View ${rider!.name}'s Profile`}>
                                    <button 
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            navigateToRiderProfile(rider!.id);
                                        }}
                                        className="flex-shrink-0 rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-gray-800" 
                                        aria-label={`View profile for ${rider!.name}`}
                                    >
                                        <img src={rider!.avatarUrl} alt={rider!.name} className="w-14 h-14 rounded-full object-cover" />
                                    </button>
                                </Tooltip>
                                <div className="flex-grow min-w-0">
                                    <div className="flex justify-between items-start">
                                        <div className="min-w-0">
                                            <p className="font-bold text-lg text-gray-800 dark:text-white truncate" title={rider!.name}>
                                                {rider!.name}
                                            </p>
                                            <div className="mt-1 text-sm text-gray-500 dark:text-gray-400 space-y-1">
                                                <p className="truncate" title={`Passenger: ${passenger!.name}`}>
                                                    <span className="font-medium text-slate-600 dark:text-slate-300">Passenger:</span> {passenger!.name}
                                                </p>
                                                <p className="truncate" title={`Trip: ${booking.pickupLocation} to ${booking.dropoffLocation}`}>
                                                    <span className="font-medium text-slate-600 dark:text-slate-300">Trip:</span> {booking.pickupLocation} - {booking.dropoffLocation}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="text-right flex-shrink-0 ml-2">
                                            <span className={`px-3 py-1.5 rounded-full text-sm font-semibold ${statusColor[booking.status as keyof typeof statusColor]}`}>
                                                {booking.status}
                                            </span>
                                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 whitespace-nowrap">
                                                {booking.createdAt.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true })}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )
                })}
            </div>
        ) : (
            <div className="text-center py-10 px-4">
                <p className="text-gray-500 dark:text-gray-400">No riders are currently on a ride.</p>
            </div>
        )}
    </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm mt-6">
        <div className="flex justify-between items-center p-4 sm:p-6 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-xl font-semibold text-gray-800 dark:text-white">Recent Bookings</h2>
            <div className="flex items-center gap-2">
                <select
                    value={rowLimit}
                    onChange={(e) => setRowLimit(e.target.value === 'All' ? 'All' : parseInt(e.target.value, 10))}
                    className="rounded-md border-gray-300 focus:ring-blue-800 focus:border-blue-800 dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm py-1"
                    aria-label="Select number of rows to display"
                >
                    <option value={5}>Show 5</option>
                    <option value={10}>Show 10</option>
                    <option value={20}>Show 20</option>
                    <option value={'All'}>Show All</option>
                </select>
                <div ref={filterRef} className="relative">
                    <Tooltip content="Filter by status">
                        <button
                            onClick={() => setIsFilterOpen(!isFilterOpen)}
                            className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                            aria-label="Filter recent bookings"
                        >
                            <FilterIcon className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                        </button>
                    </Tooltip>
                    {isFilterOpen && (
                        <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 z-10 animate-fade-in">
                            <div className="p-2">
                                {(['All', ...Object.values(BookingStatus)] as const).map(status => (
                                    <button
                                        key={status}
                                        onClick={() => {
                                            setStatusFilter(status);
                                            setIsFilterOpen(false);
                                        }}
                                        className={`w-full text-left flex items-center px-3 py-2 text-sm rounded-md transition-colors ${
                                            statusFilter === status
                                                ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300'
                                                : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                                        }`}
                                    >
                                        {status}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
        <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                    <tr>
                        <th scope="col" className="px-6 py-3">Participants</th>
                        <th scope="col" className="px-6 py-3">Trip Details</th>
                    </tr>
                </thead>
                <tbody>
                    {recentBookings.map(booking => {
                        const passenger = getPassenger(booking.passengerId);
                        const rider = getRider(booking.riderId);
                        const statusColor = {
                            [BookingStatus.COMPLETED]: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300',
                            [BookingStatus.CANCELLED]: 'bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-300',
                            [BookingStatus.IN_PROGRESS]: 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300',
                            [BookingStatus.FOR_CONFIRMATION]: 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300',
                        };

                        return (
                            <tr 
                                key={booking.id} 
                                className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 cursor-pointer transition-colors"
                                onClick={() => navigateToBooking(booking.id)}
                            >
                                <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white">
                                    <div className="flex items-center">
                                        {rider ? (
                                            <>
                                                <img className="w-10 h-10 rounded-full object-cover mr-3" src={rider.avatarUrl} alt={rider.name} />
                                                <div>
                                                    <div className="font-bold text-base text-slate-800 dark:text-white">{rider.name}</div>
                                                    <div className="text-sm text-gray-500 dark:text-gray-400">
                                                        Passenger: {passenger?.name || 'N/A'}
                                                    </div>
                                                </div>
                                            </>
                                        ) : (
                                            <>
                                                <img className="w-10 h-10 rounded-full object-cover mr-3" src={passenger?.avatarUrl} alt={passenger?.name} />
                                                <div>
                                                    <div className="font-semibold text-base text-slate-800 dark:text-white">{passenger?.name || 'N/A'}</div>
                                                    <div className="text-sm text-gray-500 dark:text-gray-400">Unassigned Rider</div>
                                                </div>
                                            </>
                                        )}
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex items-center font-medium text-gray-700 dark:text-gray-300">
                                        <MapPinIcon className="w-4 h-4 mr-2 text-slate-400 flex-shrink-0" />
                                        <span className="truncate">{booking.pickupLocation} &rarr; {booking.dropoffLocation}</span>
                                    </div>
                                    <div className="mt-1.5">
                                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${statusColor[booking.status]}`}>
                                            {booking.status}
                                        </span>
                                    </div>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
         {recentBookings.length === 0 && (
             <div className="text-center py-10 px-4">
                <p className="text-gray-500 dark:text-gray-400">No bookings to display for the selected filter.</p>
            </div>
        )}
      </div>
    </div>
  );
};

export default React.memo(Dashboard);