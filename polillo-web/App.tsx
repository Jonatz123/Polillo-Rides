import React, { useState, useEffect, useRef } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Booking, Passenger, Rider, View, Admin, NewRider, NewPassenger, NewBooking, BookingStatus, AppState } from './types';
import BottomNav from './components/BottomNav';
import Dashboard from './components/Dashboard';
import Bookings from './components/Bookings';
import Riders from './components/Riders';
import Passengers from './components/Passengers';
import Reports from './components/Reports';
import Toast from './components/Toast';
import AdminPanel from './components/AdminPanel';
import Landing from './components/Landing';
import { Logo } from './components/Logo';
import { mockAdmin, mockRiders, mockPassengers, mockBookings } from './data';
import { RefreshCwIcon, MaximizeIcon } from './components/icons';

const FullScreenLoader: React.FC = () => (
    <div className="flex flex-col justify-center items-center h-full text-center">
        <Logo className="w-24 h-24 mx-auto object-contain animate-breathe" />
        <h2 className="text-xl font-semibold text-slate-800 dark:text-white mt-4">Loading Polillo Rides...</h2>
        <p className="text-slate-600 dark:text-slate-400">Please wait a moment.</p>
    </div>
);

// A rider is considered busy if they have a booking that is 'In Progress' or 'For Confirmation'.
const BUSY_STATUSES = [BookingStatus.IN_PROGRESS, BookingStatus.FOR_CONFIRMATION];

const App: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [view, setView] = useState<View>('dashboard');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [initialRiderProfileId, setInitialRiderProfileId] = useState<string | null>(null);
  const [initialPassengerProfileId, setInitialPassengerProfileId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [highlightedBookingId, setHighlightedBookingId] = useState<string | null>(null);
  const [navigationOrigin, setNavigationOrigin] = useState<{ fromView: View; entityId: string } | null>(null);
  
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined' && window.localStorage) {
      const storedPrefs = window.localStorage.getItem('theme');
      if (storedPrefs === 'dark' || storedPrefs === 'light') {
        return storedPrefs;
      }
      if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
        return 'dark';
      }
    }
    return 'light';
  });

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);
  
  const handleThemeToggle = () => {
    setTheme(prevTheme => prevTheme === 'light' ? 'dark' : 'light');
  };

  // App State initialized with mock data
  const [admin, setAdmin] = useState<Admin>(mockAdmin);
  const [riders, setRiders] = useState<Rider[]>(mockRiders);
  const [passengers, setPassengers] = useState<Passenger[]>(mockPassengers);
  const [bookings, setBookings] = useState<Booking[]>(mockBookings);

  const showToast = (message: string) => {
    setToastMessage(message);
  };
  
  // Simulate loading when logging in
  useEffect(() => {
    if(isLoggedIn) {
        setIsLoading(true);
        setTimeout(() => {
            setIsLoading(false);
        }, 1000);
    }
  }, [isLoggedIn]);

  // Swipe navigation logic
  const touchStartX = useRef(0);
  const touchEndX = useRef(0);
  const touchStartY = useRef(0);
  const touchEndY = useRef(0);
  const isScrollingChild = useRef(false);
  const views: View[] = ['dashboard', 'bookings', 'riders', 'passengers', 'reports'];

  const handleTouchStart = (e: React.TouchEvent) => {
    // Reset flag for the new touch sequence
    isScrollingChild.current = false;

    // Check if the touch started on a horizontally scrollable element
    let element = e.target as HTMLElement;
    while (element && element !== e.currentTarget) {
        if (element.scrollWidth > element.clientWidth) {
            isScrollingChild.current = true;
            break;
        }
        element = element.parentElement as HTMLElement;
    }

    touchStartX.current = e.targetTouches[0].clientX;
    touchEndX.current = e.targetTouches[0].clientX;
    touchStartY.current = e.targetTouches[0].clientY;
    touchEndY.current = e.targetTouches[0].clientY;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.targetTouches[0].clientX;
    touchEndY.current = e.targetTouches[0].clientY;
  };

  const handleTouchEnd = () => {
    // If the touch gesture was on a scrollable child, do not trigger navigation
    if (isScrollingChild.current) {
        return;
    }

    const swipeThreshold = 50;
    const swipeXDistance = touchStartX.current - touchEndX.current;
    const swipeYDistance = touchStartY.current - touchEndY.current;

    if (Math.abs(swipeYDistance) > Math.abs(swipeXDistance)) {
      return;
    }

    if (Math.abs(swipeXDistance) > swipeThreshold) {
      const currentViewIndex = views.indexOf(view);

      if (swipeXDistance > 0) {
        const nextViewIndex = Math.min(currentViewIndex + 1, views.length - 1);
        if (nextViewIndex !== currentViewIndex) {
          setView(views[nextViewIndex]);
        }
      } else {
        const prevViewIndex = Math.max(currentViewIndex - 1, 0);
        if (prevViewIndex !== currentViewIndex) {
          setView(views[prevViewIndex]);
        }
      }
    }
  };
  
  const handleLogout = () => {
    setIsLoggedIn(false);
  };
  
  const navigateToRiderProfile = (riderId: string, origin?: { fromView: View; entityId: string }) => {
    if (origin) {
      setNavigationOrigin(origin);
    }
    setView('riders');
    setInitialRiderProfileId(riderId);
  };
  
  const navigateToPassengerProfile = (passengerId: string, origin?: { fromView: View; entityId: string }) => {
    if (origin) {
      setNavigationOrigin(origin);
    }
    setView('passengers');
    setInitialPassengerProfileId(passengerId);
  };
  
  const handleProfileModalClose = () => {
    if (navigationOrigin?.fromView === 'bookings' && navigationOrigin.entityId) {
      setView('bookings');
      setHighlightedBookingId(navigationOrigin.entityId);
    } else if (navigationOrigin?.fromView === 'reports') {
      setView('reports');
    }
    setNavigationOrigin(null);
  };

  const navigateToBooking = (bookingId: string) => {
    setView('bookings');
    setHighlightedBookingId(bookingId);
  };

  // --- State Manipulation Handlers ---
  const handleUpdateAdmin = (adminData: Partial<Admin>, avatarFile?: File) => {
      setAdmin(prevAdmin => {
          const updatedAdmin = { ...prevAdmin, ...adminData };
          if (avatarFile) {
              updatedAdmin.avatarUrl = URL.createObjectURL(avatarFile);
          }
          return updatedAdmin;
      });
      showToast("Admin profile updated!");
  };

  // Rider Handlers
  const handleAddRider = (riderData: NewRider, avatarFile?: File, attachmentFiles?: File[]) => {
      const newRider: Rider = {
          ...riderData,
          id: uuidv4(),
          rating: riderData.rating || 5,
          avatarUrl: avatarFile ? URL.createObjectURL(avatarFile) : `https://i.pravatar.cc/150?u=${uuidv4()}`,
          attachments: attachmentFiles ? attachmentFiles.map(file => ({
              name: file.name,
              type: file.type,
              url: URL.createObjectURL(file)
          })) : [],
          commissionOwed: 0,
      };
      setRiders(prev => [newRider, ...prev]);
  };
  const handleUpdateRider = (id: string, riderData: Partial<Rider>, avatarFile?: File, newAttachmentFiles?: File[]) => {
      setRiders(prev => prev.map(r => {
          if (r.id === id) {
              const updatedRider = { ...r, ...riderData };
              if (avatarFile) {
                  updatedRider.avatarUrl = URL.createObjectURL(avatarFile);
              }
              if (newAttachmentFiles && newAttachmentFiles.length > 0) {
                  const newAttachments = newAttachmentFiles.map(file => ({
                      name: file.name,
                      type: file.type,
                      url: URL.createObjectURL(file)
                  }));
                  updatedRider.attachments = [...(riderData.attachments || []), ...newAttachments];
              }
              return updatedRider;
          }
          return r;
      }));
  };
  const handleDeleteRider = (id: string) => {
      setRiders(prev => prev.filter(r => r.id !== id));
  };

  // Passenger Handlers
  const handleAddPassenger = (passengerData: NewPassenger, avatarFile?: File): Passenger => {
      const newPassenger: Passenger = {
          ...passengerData,
          id: uuidv4(),
          avatarUrl: avatarFile ? URL.createObjectURL(avatarFile) : `https://i.pravatar.cc/150?u=${uuidv4()}`,
          notes: passengerData.notes || '',
      };
      setPassengers(prev => [newPassenger, ...prev]);
      return newPassenger;
  };
  const handleUpdatePassenger = (id: string, passengerData: Partial<Passenger>, avatarFile?: File) => {
      setPassengers(prev => prev.map(p => {
        if (p.id === id) {
            const updatedPassenger = { ...p, ...passengerData };
            if (avatarFile) {
                updatedPassenger.avatarUrl = URL.createObjectURL(avatarFile);
            }
            return updatedPassenger;
        }
        return p;
      }));
  };
  const handleDeletePassenger = (id: string) => {
      setPassengers(prev => prev.filter(p => p.id !== id));
  };

  // Booking Handlers - REWRITTEN FOR STRICT PREVENTION
    const handleAddBooking = (bookingData: NewBooking) => {
        const newBooking: Booking = {
            ...bookingData,
            id: uuidv4(),
            createdAt: new Date(),
            riderId: bookingData.riderId || null,
        };

        setBookings(currentBookings => {
            // This entire block is atomic due to functional setState.
            
            // --- PREVENTATIVE CHECKS ---
            const newStatusIsBusy = BUSY_STATUSES.includes(newBooking.status);

            // 1. Check if the RIDER is already busy with another ride.
            if (newStatusIsBusy && newBooking.riderId) {
                const isRiderBusy = currentBookings.some(b => 
                    b.riderId === newBooking.riderId && BUSY_STATUSES.includes(b.status)
                );
                if (isRiderBusy) {
                    const riderName = riders.find(r => r.id === newBooking.riderId)?.name || 'That rider';
                    setTimeout(() => showToast(`${riderName} is already busy. A new ride cannot be assigned.`), 0);
                    return currentBookings; // Abort: return original state.
                }
            }

            // 2. Check if the PASSENGER is already busy with another ride.
            if (newStatusIsBusy && newBooking.passengerId) {
                const isPassengerBusy = currentBookings.some(b => 
                    b.passengerId === newBooking.passengerId && BUSY_STATUSES.includes(b.status)
                );
                if (isPassengerBusy) {
                    const passengerName = passengers.find(p => p.id === newBooking.passengerId)?.name || 'That passenger';
                    setTimeout(() => showToast(`${passengerName} is already on an active ride.`), 0);
                    return currentBookings; // Abort: return original state.
                }
            }

            // All checks passed, add the new booking.
            return [newBooking, ...currentBookings];
        });
    };
  
    const handleUpdateBooking = (id: string, bookingData: Partial<Booking>) => {
        setBookings(currentBookings => {
            // This entire block is atomic due to functional setState.
            const originalBooking = currentBookings.find(b => b.id === id);
            if (!originalBooking) return currentBookings;

            const updatedBooking = { ...originalBooking, ...bookingData };
            const updatedStatusIsBusy = BUSY_STATUSES.includes(updatedBooking.status);
            
            // --- PREVENTATIVE CHECKS ---

            // 1. Check if the RIDER is already busy with another ride.
            if (updatedStatusIsBusy && updatedBooking.riderId) {
                const isRiderBusy = currentBookings.some(b => 
                    b.id !== id && // Exclude the booking we are currently updating
                    b.riderId === updatedBooking.riderId && 
                    BUSY_STATUSES.includes(b.status)
                );
                if (isRiderBusy) {
                    const riderName = riders.find(r => r.id === updatedBooking.riderId)?.name || 'That rider';
                    setTimeout(() => showToast(`${riderName} is already busy. Cannot assign this ride.`), 0);
                    return currentBookings; // Abort: return original state.
                }
            }
            
            // 2. Check if the PASSENGER is already busy with another ride.
             if (updatedStatusIsBusy && updatedBooking.passengerId) {
                const isPassengerBusy = currentBookings.some(b => 
                    b.id !== id && // Exclude the booking we are currently updating
                    b.passengerId === updatedBooking.passengerId && 
                    BUSY_STATUSES.includes(b.status)
                );
                if (isPassengerBusy) {
                    const passengerName = passengers.find(p => p.id === updatedBooking.passengerId)?.name || 'That passenger';
                    setTimeout(() => showToast(`${passengerName} is already on an active ride.`), 0);
                    return currentBookings; // Abort: return original state.
                }
            }
            
            // All checks passed, update the booking.
            return currentBookings.map(b => (b.id === id ? updatedBooking : b));
        });
    };


  const handleDeleteBooking = (id: string) => {
      setBookings(prev => prev.filter(b => b.id !== id));
  };
  
  const renderView = () => {
    if (isLoading) {
        return <FullScreenLoader />;
    }

    switch (view) {
      case 'dashboard':
        return <Dashboard 
          admin={admin}
          bookings={bookings} 
          riders={riders} 
          passengers={passengers}
          setView={setView}
          navigateToRiderProfile={navigateToRiderProfile}
          navigateToBooking={navigateToBooking}
        />;
      case 'bookings':
        return <Bookings 
          bookings={bookings} 
          riders={riders} 
          passengers={passengers} 
          onAddBooking={handleAddBooking}
          onUpdateBooking={handleUpdateBooking}
          onDeleteBooking={handleDeleteBooking}
          onAddPassenger={handleAddPassenger}
          onUpdateRider={handleUpdateRider}
          showToast={showToast} 
          navigateToRiderProfile={navigateToRiderProfile}
          navigateToPassengerProfile={navigateToPassengerProfile}
          highlightedBookingId={highlightedBookingId}
          setHighlightedBookingId={setHighlightedBookingId}
        />;
      case 'riders':
        return <Riders 
          admin={admin}
          riders={riders} 
          onAddRider={handleAddRider}
          onUpdateRider={handleUpdateRider}
          onDeleteRider={handleDeleteRider}
          showToast={showToast} 
          bookings={bookings} 
          passengers={passengers}
          initialRiderProfileId={initialRiderProfileId}
          setInitialRiderProfileId={setInitialRiderProfileId}
          onProfileModalClose={handleProfileModalClose}
        />;
      case 'passengers':
        return <Passengers 
          passengers={passengers}
          onAddPassenger={handleAddPassenger}
          onUpdatePassenger={handleUpdatePassenger}
          onDeletePassenger={handleDeletePassenger}
          showToast={showToast} 
          bookings={bookings} 
          riders={riders}
          initialPassengerProfileId={initialPassengerProfileId}
          setInitialPassengerProfileId={setInitialPassengerProfileId}
          onProfileModalClose={handleProfileModalClose}
        />;
      case 'reports':
        return <Reports 
            bookings={bookings} 
            riders={riders} 
            passengers={passengers} 
            navigateToRiderProfile={navigateToRiderProfile}
        />;
      default:
        return <Dashboard 
          admin={admin}
          bookings={bookings} 
          riders={riders} 
          passengers={passengers}
          setView={setView}
          navigateToRiderProfile={navigateToRiderProfile}
          navigateToBooking={navigateToBooking}
        />;
    }
  };

  if (!isLoggedIn) {
    return <Landing onLogin={() => setIsLoggedIn(true)} />;
  }

  return (
    <div className="font-sans">
      {toastMessage && <Toast message={toastMessage} onClose={() => setToastMessage(null)} />}
      <div className="max-w-lg mx-auto bg-[#89B6E0] dark:bg-slate-900 min-h-screen flex flex-col">
        <div className="sticky top-0 z-20 p-2 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md">
            <div className="flex justify-between items-center px-2 mb-2">
                <h1 className="text-xl font-bold text-slate-800 dark:text-white">Polillo Rides</h1>
                <div className="flex items-center space-x-3">
                    <button className="text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white transition-colors">
                        <RefreshCwIcon className="w-5 h-5" />
                    </button>
                    <button className="text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white transition-colors">
                        <MaximizeIcon className="w-5 h-5" />
                    </button>
                </div>
            </div>
            <AdminPanel 
                admin={admin} 
                onUpdateAdmin={handleUpdateAdmin} 
                onLogout={handleLogout} 
                isConnected={true}
                theme={theme}
                onThemeToggle={handleThemeToggle}
            />
        </div>
        <main 
          className="flex-grow pb-20"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          {renderView()}
        </main>
        <BottomNav currentView={view} setView={setView} />
      </div>
    </div>
  );
};

export default App;