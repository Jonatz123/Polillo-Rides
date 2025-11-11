import { Admin, Rider, Passenger, Booking, BookingStatus } from './types';
import { v4 as uuidv4 } from 'uuid';

// --- MOCK DATA ---

export const mockAdmin: Admin = {
  id: 'admin01',
  name: 'Juan Dela Cruz',
  email: 'admin@polillorides.com',
  avatarUrl: 'https://i.pravatar.cc/150?u=admin',
  role: 'Super Admin',
  memberSince: '2023-01-15',
};

const barangays = [
  "Anawan", "Atulayan", "Bañadero", "Binibitinan", "Bislian", "Bucao",
  "Canicanian", "Kalubakis", "Languyin", "Libjo", "Pamatdan", "Pilion",
  "Pinaglubayan", "Poblacion", "Sabang", "Salipsip", "Sibulan",
  "Tamulaya", "Taluong"
];

const firstNames = ['John', 'Mark', 'Peter', 'James', 'Paul', 'Chris', 'Kevin', 'Michael', 'Robert', 'David'];
const lastNames = ['Santos', 'Reyes', 'Cruz', 'Garcia', 'Mendoza', 'Torres', 'Lim', 'Tan', 'Ramos', 'Sy'];
const vehicleModels = ['Honda Click 125i', 'Yamaha NMAX', 'Suzuki Raider 150', 'Kawasaki Rouser NS200', 'Honda Wave 110', 'Yamaha Mio Aerox', 'Suzuki Skydrive', 'Honda Beat', 'Yamaha Gravis', 'Honda PCX160'];

const generatePhoneNumber = () => `09${Math.floor(100 + Math.random() * 900)}${Math.floor(1000 + Math.random() * 9000)}`;

export const mockRiders: Rider[] = Array.from({ length: 10 }, (_, i) => {
    const name = `${firstNames[i]} ${lastNames[i]}`;
    return {
        id: `rider-${i + 1}`,
        name,
        phone: generatePhoneNumber(),
        vehicleModel: vehicleModels[i],
        licensePlate: `${String.fromCharCode(65 + i)}${String.fromCharCode(66 + i)} ${Math.floor(1000 + Math.random() * 9000)}`,
        rating: parseFloat((4.5 + Math.random() * 0.5).toFixed(1)),
        status: i % 3 === 0 ? 'Inactive' : 'Active',
        avatarUrl: `https://i.pravatar.cc/150?u=rider${i}`,
        attachments: [],
        homeBarangay: barangays[i % barangays.length],
        currentLocation: barangays[(i + 3) % barangays.length],
        commissionOwed: parseFloat((Math.random() * 500).toFixed(2)),
    };
});

const passengerFirstNames = ['Maria', 'Anna', 'Christine', 'Angel', 'Joyce', 'Kathryn', 'Liza', 'Nadine', 'Bea', 'Julia'];
const passengerLastNames = ['Gonzales', 'Rodriguez', 'Fernandez', 'Perez', 'Aquino', 'Delgado', 'Mercado', 'Castillo', 'Villanueva', 'Sison'];

export const mockPassengers: Passenger[] = Array.from({ length: 10 }, (_, i) => {
    const name = `${passengerFirstNames[i]} ${passengerLastNames[i]}`;
    return {
        id: `passenger-${i + 1}`,
        name,
        phone: generatePhoneNumber(),
        avatarUrl: `https://i.pravatar.cc/150?u=passenger${i}`,
        notes: i % 4 === 0 ? `Frequent customer. Usually goes to ${barangays[(i + 5) % barangays.length]}.` : '',
    };
});

// --- MOCK BOOKINGS - REWRITTEN FOR CLARITY AND INTEGRITY ---

const generatedBookings: Booking[] = [];
const assignedRiders = new Set<string>(); // Keep track of riders with active bookings

// 1. Create a base of "safe" (Completed/Cancelled) bookings
for (let i = 0; i < 20; i++) {
    const rider = mockRiders[i % mockRiders.length];
    const passenger = mockPassengers[i % mockPassengers.length];
    const isCompleted = Math.random() > 0.4; // 60% chance of being completed

    generatedBookings.push({
        id: uuidv4(),
        passengerId: passenger.id,
        riderId: rider.id, // Safe to assign to anyone, status is not active
        pickupLocation: barangays[i % barangays.length],
        dropoffLocation: barangays[(i + 5) % barangays.length],
        fare: parseFloat((50 + Math.random() * 150).toFixed(2)),
        status: isCompleted ? BookingStatus.COMPLETED : BookingStatus.CANCELLED,
        createdAt: new Date(Date.now() - Math.random() * 1000 * 60 * 60 * 24 * 7), // within last week
        notes: i % 6 === 0 ? 'Passenger has an extra bag.' : '',
    });
}

// 2. Create specific "IN_PROGRESS" bookings for active riders, ensuring no duplicates.
const activeRiders = mockRiders.filter(r => r.status === 'Active');

// Assign Mark Reyes (rider-2) an IN_PROGRESS ride
const markReyes = activeRiders.find(r => r.id === 'rider-2');
if (markReyes && !assignedRiders.has(markReyes.id)) {
    generatedBookings.push({
        id: uuidv4(),
        passengerId: mockPassengers[1].id, // Anna Rodriguez
        riderId: markReyes.id,
        pickupLocation: 'Atulayan',
        dropoffLocation: 'Canicanian',
        fare: 162.88,
        status: BookingStatus.IN_PROGRESS,
        createdAt: new Date(Date.now() - Math.random() * 1000 * 60 * 15), // within last 15 mins
        notes: 'Passenger is waiting near the elementary school.',
    });
    assignedRiders.add(markReyes.id);
}

// Assign Michael Tan (rider-8) an IN_PROGRESS ride
const michaelTan = activeRiders.find(r => r.id === 'rider-8');
if (michaelTan && !assignedRiders.has(michaelTan.id)) {
    generatedBookings.push({
        id: uuidv4(),
        passengerId: mockPassengers[7].id, // Nadine Castillo
        riderId: michaelTan.id,
        pickupLocation: 'Tamulaya',
        dropoffLocation: 'Binibitinan',
        fare: 163.86,
        status: BookingStatus.IN_PROGRESS,
        createdAt: new Date(Date.now() - Math.random() * 1000 * 60 * 25),
        notes: '',
    });
    assignedRiders.add(michaelTan.id);
}


// 3. Create specific "FOR_CONFIRMATION" bookings for other available active riders.
// Assign Peter Cruz (rider-3) a FOR_CONFIRMATION ride
const peterCruz = activeRiders.find(r => r.id === 'rider-3');
if (peterCruz && !assignedRiders.has(peterCruz.id)) {
    generatedBookings.push({
        id: uuidv4(),
        passengerId: mockPassengers[2].id, // Christine Fernandez
        riderId: peterCruz.id,
        pickupLocation: 'Bañadero',
        dropoffLocation: 'Kalubakis',
        fare: 61.96,
        status: BookingStatus.FOR_CONFIRMATION,
        createdAt: new Date(Date.now() - Math.random() * 1000 * 60 * 5), // within last 5 mins
        notes: '',
    });
    assignedRiders.add(peterCruz.id);
}

// Assign Paul Mendoza (rider-5) a FOR_CONFIRMATION ride
const paulMendoza = activeRiders.find(r => r.id === 'rider-5');
if (paulMendoza && !assignedRiders.has(paulMendoza.id)) {
    generatedBookings.push({
        id: uuidv4(),
        passengerId: mockPassengers[4].id, // Joyce Aquino
        riderId: paulMendoza.id,
        pickupLocation: 'Sabang',
        dropoffLocation: 'Anawan',
        fare: 155.56,
        status: BookingStatus.FOR_CONFIRMATION,
        createdAt: new Date(Date.now() - Math.random() * 1000 * 60 * 10),
        notes: 'Please bring a helmet for the passenger.',
    });
    assignedRiders.add(paulMendoza.id);
}

// 4. Update rider locations based on their active bookings
generatedBookings.forEach(booking => {
    if ((booking.status === BookingStatus.IN_PROGRESS || booking.status === BookingStatus.FOR_CONFIRMATION) && booking.riderId) {
        const rider = mockRiders.find(r => r.id === booking.riderId);
        if (rider) {
            rider.currentLocation = booking.pickupLocation;
        }
    }
});

// 5. Final export
export const mockBookings = generatedBookings;
