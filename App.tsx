import React, { useState } from 'react';
import Landing from './components/landing';
import Dashboard from './components/Dashboard';
import { Admin, Booking, Rider, Passenger } from './lib/supabase';

export default function App() {
  const [view, setView] = useState<'landing' | 'dashboard'>('landing');

  // placeholder data - replace with real data or fetch from API
  const admin = { id: 'admin-1', name: 'Admin' };
  const bookings: Booking[] = [];
  const riders: Rider[] = [];
  const passengers: Passenger[] = [];

  const navigateToRiderProfile = (riderId: string) => {
    console.log('Navigate to rider', riderId);
    // implement navigation or setView when you add rider screen
  };

  const navigateToBooking = (bookingId: string) => {
    console.log('Navigate to booking', bookingId);
    // implement navigation or setView when you add booking screen
  };

  if (view === 'landing') {
    return <Landing onLogin={() => setView('dashboard')} />;
  }

  return (
    <Dashboard
      admin={admin}
      bookings={bookings}
      riders={riders}
      passengers={passengers}
      setView={(v) => {
        // Dashboard may request to switch views; for now, we only support returning to landing
        if (v === 'dashboard') setView('dashboard');
        if (v === 'riders' || v === 'passengers' || v === 'bookings') console.log('Requested view:', v);
      }}
      navigateToRiderProfile={navigateToRiderProfile}
      navigateToBooking={navigateToBooking}
    />
  );
}