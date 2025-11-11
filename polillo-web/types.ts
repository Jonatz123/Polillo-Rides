export enum BookingStatus {
  FOR_CONFIRMATION = 'For Confirmation',
  IN_PROGRESS = 'In Progress',
  COMPLETED = 'Completed',
  CANCELLED = 'Cancelled',
}

export interface Attachment {
  name: string;
  type: string;
  url: string; 
}

export interface Rider {
  id: string;
  name: string;
  phone: string;
  vehicleModel: string;
  licensePlate: string;
  rating: number;
  status: 'Active' | 'Inactive';
  avatarUrl: string;
  attachments?: Attachment[];
  homeBarangay?: string;
  currentLocation?: string;
  commissionOwed?: number;
}

export interface Passenger {
  id: string;
  name: string;
  phone: string;
  avatarUrl: string;
  notes?: string;
}

export interface Booking {
  id: string;
  passengerId: string;
  riderId: string | null;
  pickupLocation: string;
  dropoffLocation: string;
  fare: number;
  status: BookingStatus;
  createdAt: Date;
  notes?: string;
}

export interface Admin {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
  role: string;
  memberSince: string;
}

export type View = 'dashboard' | 'bookings' | 'passengers' | 'riders' | 'reports';

export interface AppState {
  admin: Admin;
  riders: Rider[];
  passengers: Passenger[];
  bookings: Booking[];
}

export type NewRider = Omit<Rider, 'id'>;
export type NewPassenger = Omit<Passenger, 'id'>;
export type NewBooking = Omit<Booking, 'id' | 'createdAt'>;
